package com.pumaintelligence.commerce.knowledge;
import java.util.*;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
@RestController
public class KnowledgeController {
 private final JdbcTemplate jdbc; private final GeminiEmbeddingService embeddings; private final ObjectMapper mapper;
 public KnowledgeController(JdbcTemplate jdbc,GeminiEmbeddingService embeddings,ObjectMapper mapper){this.jdbc=jdbc;this.embeddings=embeddings;this.mapper=mapper;}
 public record IngestRequest(@NotBlank @Size(max=200) String sourceKey,@NotBlank @Size(max=12000) String content){}
 public record SearchRequest(@NotBlank @Size(max=500) String query,@Min(1) @Max(8) int topK){}
 @PostMapping("/api/v1/admin/knowledge") @ResponseStatus(HttpStatus.CREATED)
 public Map<String,Object> ingest(@Valid @RequestBody IngestRequest request){
  List<String> chunks=split(request.content());if(chunks.size()>12)throw new ResponseStatusException(HttpStatus.PAYLOAD_TOO_LARGE,"Submit at most 12 chunks.");
  int inserted=0;for(int i=0;i<chunks.size();i++){String chunk=chunks.get(i);String vector=embeddings.toPgVector(embeddings.embed(chunk));
   try{String metadata=mapper.writeValueAsString(Map.of("sourceKey",request.sourceKey(),"chunkIndex",i));
    jdbc.update("INSERT INTO knowledge_chunks (id,source_key,chunk_text,metadata,embedding) VALUES (?, ?, ?, CAST(? AS jsonb), CAST(? AS vector))",UUID.randomUUID(),request.sourceKey(),chunk,metadata,vector);inserted++;
   }catch(java.io.IOException e){throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR,"Could not encode metadata.");}
  }return Map.of("sourceKey",request.sourceKey(),"chunksInserted",inserted);
 }
 @PostMapping("/api/v1/knowledge/search")
 public Map<String,Object> search(@Valid @RequestBody SearchRequest request){
  String vector=embeddings.toPgVector(embeddings.embed(request.query()));
  List<Map<String,Object>> results=jdbc.queryForList("SELECT source_key,chunk_text,metadata::text AS metadata,1-(embedding <=> CAST(? AS vector)) AS similarity FROM knowledge_chunks WHERE embedding IS NOT NULL ORDER BY embedding <=> CAST(? AS vector) LIMIT ?",vector,vector,request.topK());
  return Map.of("query",request.query(),"results",results,"retrieval","pgvector-cosine");
 }
 private List<String> split(String content){String value=content.trim().replaceAll("\\s+"," ");List<String> chunks=new ArrayList<>();for(int i=0;i<value.length();i+=900)chunks.add(value.substring(i,Math.min(i+900,value.length())));return chunks;}
}
