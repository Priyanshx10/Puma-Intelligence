package com.pumaintelligence.commerce.cart;

import java.math.BigDecimal;
import java.util.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.dao.EmptyResultDataAccessException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class CartService {
 private final JdbcTemplate jdbc;
 public CartService(JdbcTemplate jdbc){this.jdbc=jdbc;}

 @Transactional
 public Map<String,Object> addItem(UUID userId,String slug,String size,int quantity){
  if(slug==null||slug.isBlank()||slug.length()>80||size==null||size.isBlank()||size.length()>20||quantity<1||quantity>20)
   throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Invalid cart item.");
  UUID variant;
  try{variant=jdbc.queryForObject("SELECT v.id FROM product_variants v JOIN products p ON p.id=v.product_id JOIN inventory i ON i.variant_id=v.id WHERE p.slug=? AND v.size=? AND p.active=TRUE AND i.available_quantity>0",UUID.class,slug,size);}
  catch(EmptyResultDataAccessException e){throw new ResponseStatusException(HttpStatus.NOT_FOUND,"Product variant is unavailable.");}
  UUID cartId=jdbc.query("SELECT id FROM carts WHERE user_id=? AND status='ACTIVE' LIMIT 1",rs->rs.next()?rs.getObject(1,UUID.class):null,userId);
  if(cartId==null){jdbc.update("INSERT INTO carts(id,user_id,status) VALUES (?,?,'ACTIVE') ON CONFLICT (user_id) WHERE status='ACTIVE' DO NOTHING",UUID.randomUUID(),userId);cartId=jdbc.query("SELECT id FROM carts WHERE user_id=? AND status='ACTIVE' LIMIT 1",rs->rs.next()?rs.getObject(1,UUID.class):null,userId);}
  jdbc.update("INSERT INTO cart_items(id,cart_id,variant_id,quantity) VALUES (?,?,?,?) ON CONFLICT(cart_id,variant_id) DO UPDATE SET quantity=LEAST(cart_items.quantity+EXCLUDED.quantity,20)",UUID.randomUUID(),cartId,variant,quantity);
  return getCart(userId);
 }

 @Transactional(readOnly=true)
 public Map<String,Object> getCart(UUID userId){
  List<Map<String,Object>> items=jdbc.queryForList("""
   SELECT p.slug,p.name,v.size,ci.quantity,p.price,p.currency
   FROM carts c JOIN cart_items ci ON ci.cart_id=c.id
   JOIN product_variants v ON v.id=ci.variant_id JOIN products p ON p.id=v.product_id
   WHERE c.user_id=? AND c.status='ACTIVE' ORDER BY p.name
   """,userId);
  BigDecimal total=items.stream().map(i->((BigDecimal)i.get("price")).multiply(BigDecimal.valueOf(((Number)i.get("quantity")).longValue()))).reduce(BigDecimal.ZERO,BigDecimal::add);
  return Map.of("items",items,"itemCount",items.stream().mapToInt(i->((Number)i.get("quantity")).intValue()).sum(),"total",total,"currency","INR");
 }

 @Transactional
 public Map<String,Object> placeDemoOrder(UUID userId,String idempotencyKey){
  if(idempotencyKey==null||!idempotencyKey.matches("[A-Za-z0-9._:-]{8,100}"))throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"A valid idempotency key is required.");
  List<Map<String,Object>> prior=jdbc.queryForList("SELECT id,status,total_amount,currency FROM orders WHERE user_id=? AND idempotency_key=?",userId,idempotencyKey);
  if(!prior.isEmpty())return Map.of("order",prior.getFirst(),"idempotentReplay",true,"payment","not_processed");
  UUID cartId=jdbc.query("SELECT id FROM carts WHERE user_id=? AND status='ACTIVE' FOR UPDATE",rs->rs.next()?rs.getObject(1,UUID.class):null,userId);
  if(cartId==null)throw new ResponseStatusException(HttpStatus.CONFLICT,"Your cart is empty.");
  List<Map<String,Object>> items=jdbc.queryForList("""
   SELECT ci.variant_id,ci.quantity,p.name AS product_name,p.price,v.sku,i.available_quantity
   FROM cart_items ci JOIN product_variants v ON v.id=ci.variant_id
   JOIN products p ON p.id=v.product_id JOIN inventory i ON i.variant_id=v.id WHERE ci.cart_id=? FOR UPDATE OF ci, i
   """,cartId);
  if(items.isEmpty())throw new ResponseStatusException(HttpStatus.CONFLICT,"Your cart is empty.");
  if(items.stream().anyMatch(item -> ((Number)item.get("available_quantity")).intValue() < ((Number)item.get("quantity")).intValue())) throw new ResponseStatusException(HttpStatus.CONFLICT,"One or more cart items are no longer available in the demo inventory.");
  BigDecimal total=items.stream().map(i->((BigDecimal)i.get("price")).multiply(BigDecimal.valueOf(((Number)i.get("quantity")).longValue()))).reduce(BigDecimal.ZERO,BigDecimal::add);
  UUID orderId=UUID.randomUUID();
  jdbc.update("INSERT INTO orders(id,user_id,status,idempotency_key,total_amount,currency) VALUES (?,?,'PENDING_CONFIRMATION',?,?,'INR')",orderId,userId,idempotencyKey,total);
  for(Map<String,Object> item:items)jdbc.update("INSERT INTO order_items(id,order_id,variant_id,product_name_snapshot,sku_snapshot,unit_price_snapshot,quantity) VALUES (?,?,?,?,?,?,?)",
   UUID.randomUUID(),orderId,item.get("variant_id"),item.get("product_name"),item.get("sku"),item.get("price"),item.get("quantity"));
  jdbc.update("UPDATE carts SET status='CHECKED_OUT',updated_at=NOW() WHERE id=?",cartId);
  return Map.of("order",Map.of("id",orderId,"status","PENDING_CONFIRMATION","total",total,"currency","INR"),
   "payment","not_processed","message","Demo order recorded; no payment or shipment was created.","idempotentReplay",false);
 }
}
