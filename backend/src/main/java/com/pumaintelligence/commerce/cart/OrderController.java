package com.pumaintelligence.commerce.cart;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
@RestController @RequestMapping("/api/v1/orders")
public class OrderController {
 private final JdbcTemplate jdbc;
 public OrderController(JdbcTemplate jdbc){this.jdbc=jdbc;}
 @GetMapping public Map<String,Object> list(@AuthenticationPrincipal Jwt jwt){
  List<Map<String,Object>> orders=jdbc.queryForList("SELECT id,status,total_amount,currency,created_at FROM orders WHERE user_id=? ORDER BY created_at DESC LIMIT 20",UUID.fromString(jwt.getSubject()));
  return Map.of("data",orders,"payment","not_processed");
 }
}
