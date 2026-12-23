package com.pumaintelligence.commerce.search;
import java.util.*;
import com.fasterxml.jackson.databind.JsonNode;
import com.pumaintelligence.commerce.catalog.ProductRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestClient;
@RestController @RequestMapping("/api/v1/search")
public class SearchController {
 private final ProductRepository products;private final RestClient client;private final String url;
 public SearchController(ProductRepository products,@Value("${OPENSEARCH_URL:}") String url,@Value("${OPENSEARCH_USERNAME:}") String user,@Value("${OPENSEARCH_PASSWORD:}") String pass){
  this.products=products;this.url=url;RestClient.Builder b=RestClient.builder();if(!url.isBlank()){b.baseUrl(url);if(!user.isBlank())b.defaultHeaders(h->h.setBasicAuth(user,pass));}client=b.build();
 }
 @GetMapping public Map<String,Object> search(@RequestParam String q){
  if(q.isBlank()||q.length()>120)throw new IllegalArgumentException("q must contain 1–120 characters.");
  if(!url.isBlank())try{JsonNode response=client.post().uri("/products/_search").contentType(MediaType.APPLICATION_JSON).body(Map.of("size",12,"query",Map.of("multi_match",Map.of("query",q,"fields",List.of("name^3","category"))))).retrieve().body(JsonNode.class);
   List<Map<String,Object>> hits=new ArrayList<>();JsonNode nodes=response==null?null:response.path("hits").path("hits");if(nodes!=null&&nodes.isArray())nodes.forEach(h->hits.add(Map.of("id",h.path("_id").asText(),"name",h.path("_source").path("name").asText(),"category",h.path("_source").path("category").asText(),"price",h.path("_source").path("price").decimalValue())));
   return Map.of("data",hits,"engine","opensearch");
  }catch(Exception ignored){/* PostgreSQL fallback below. */}
  return Map.of("data",products.searchFullText(q).stream().map(p->Map.<String,Object>of("id",p.getId(),"name",p.getName(),"category",p.getCategory(),"price",p.getPrice(),"currency",p.getCurrency())).toList(),"engine","postgresql-full-text");
 }
}
