package com.pumaintelligence.commerce.search;
import java.util.Map;
import com.pumaintelligence.commerce.catalog.ProductEntity;
import com.pumaintelligence.commerce.catalog.ProductRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestClient;
@RestController @RequestMapping("/api/v1/admin/search-index")
public class ProductIndexController {
 private final ProductRepository products;private final String url;private final RestClient client;
 public ProductIndexController(ProductRepository products,@Value("${OPENSEARCH_URL:}") String url,@Value("${OPENSEARCH_USERNAME:}") String user,@Value("${OPENSEARCH_PASSWORD:}") String pass){
  this.products=products;this.url=url;RestClient.Builder b=RestClient.builder();if(!url.isBlank()){b.baseUrl(url);if(!user.isBlank())b.defaultHeaders(h->h.setBasicAuth(user,pass));}client=b.build();
 }
 @PostMapping("/rebuild") @PreAuthorize("hasRole('ADMIN')")
 public Map<String,Object> rebuild(){if(url.isBlank())return Map.of("indexed",0,"engine","postgresql-full-text","message","OpenSearch is not configured.");
  try { client.delete().uri("/products").retrieve().toBodilessEntity(); } catch (Exception ignored) { /* Index may not exist yet. */ }
  client.put().uri("/products").contentType(MediaType.APPLICATION_JSON).body(Map.of("mappings",Map.of("properties",Map.of("name",Map.of("type","text"),"category",Map.of("type","keyword"),"price",Map.of("type","scaled_float","scaling_factor",100))))).retrieve().toBodilessEntity();
  int count=0;for(ProductEntity p:products.findAll()){client.put().uri("/products/_doc/{id}",p.getId()).contentType(MediaType.APPLICATION_JSON).body(Map.of("name",p.getName(),"category",p.getCategory(),"price",p.getPrice())).retrieve().toBodilessEntity();count++;}
  return Map.of("indexed",count,"engine","opensearch");
 }
}
