package com.pumaintelligence.commerce.knowledge;
import java.util.*;
import com.fasterxml.jackson.databind.JsonNode;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
@Service
public class GeminiEmbeddingService {
 private final RestClient client=RestClient.builder().baseUrl("https://generativelanguage.googleapis.com/v1beta").build();
 private final String apiKey;
 public GeminiEmbeddingService(@Value("${GEMINI_API_KEY:}") String apiKey){this.apiKey=apiKey;}
 public List<Double> embed(String text){
  if(apiKey.isBlank()) throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,"Set GEMINI_API_KEY to enable semantic retrieval.");
  JsonNode response=client.post().uri("/models/gemini-embedding-001:embedContent").header("x-goog-api-key",apiKey)
   .contentType(MediaType.APPLICATION_JSON).body(Map.of("model","models/gemini-embedding-001","content",Map.of("parts",List.of(Map.of("text",text))),"outputDimensionality",768)).retrieve().body(JsonNode.class);
  JsonNode values=response==null?null:response.path("embedding").path("values");
  if(values==null||!values.isArray()||values.size()!=768) throw new ResponseStatusException(HttpStatus.BAD_GATEWAY,"Embedding provider returned an invalid vector.");
  List<Double> vector=new ArrayList<>(768); values.forEach(v->{double n=v.asDouble(Double.NaN);if(!Double.isFinite(n))throw new ResponseStatusException(HttpStatus.BAD_GATEWAY,"Invalid embedding value.");vector.add(n);});
  return List.copyOf(vector);
 }
 public String toPgVector(List<Double> v){if(v.size()!=768)throw new IllegalArgumentException("Embedding must contain 768 dimensions.");return "["+String.join(",",v.stream().map(String::valueOf).toList())+"]";}
}
