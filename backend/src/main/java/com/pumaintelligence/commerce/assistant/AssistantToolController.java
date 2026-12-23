package com.pumaintelligence.commerce.assistant;

import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.math.BigDecimal;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;

import com.pumaintelligence.commerce.catalog.ProductEntity;
import com.pumaintelligence.commerce.catalog.ProductRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/v1/assistant/tools")
public class AssistantToolController {
    private final ProductRepository products;
    private final JdbcTemplate jdbc;
    private final ObjectMapper mapper;
    public AssistantToolController(ProductRepository products, JdbcTemplate jdbc, ObjectMapper mapper) { this.products = products; this.jdbc = jdbc; this.mapper = mapper; }

    public record ToolRequest(@NotBlank String name, @NotNull Map<String, Object> arguments) {}

    @PostMapping("/execute")
    public Map<String, Object> execute(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody ToolRequest request) {
        Map<String, Object> result = switch (request.name()) {
            case "search_products" -> search(request.arguments());
            case "get_product_details" -> details(request.arguments());
            case "compare_products" -> compare(request.arguments());
            default -> throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Tool is not allow-listed.");
        };
        try {
            String arguments = mapper.writeValueAsString(request.arguments());
            String summary = mapper.writeValueAsString(result);
            UUID userId = jwt == null ? null : UUID.fromString(jwt.getSubject());
            jdbc.update("INSERT INTO assistant_tool_runs (id,user_id,tool_name,arguments,result_summary,success) VALUES (?,?,?,CAST(? AS jsonb),CAST(? AS jsonb),TRUE)",
                UUID.randomUUID(), userId, request.name(), arguments, summary);
        } catch (java.io.IOException exception) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Could not audit tool execution.");
        }
        return result;
    }

    private Map<String, Object> search(Map<String, Object> args) {
        String query = stringArg(args, "query", 100);
        String category = stringArg(args, "category", 40);
        BigDecimal maxPrice = args.get("maxPrice") instanceof Number value ? new BigDecimal(value.toString()) : null;
        String size = stringArg(args, "size", 12);
        List<ProductEntity> matches = products.findTop50ByActiveTrueOrderByNameAsc().stream()
            .filter(p -> query.isBlank() || p.getName().toLowerCase().contains(query.toLowerCase())
                || p.getCategory().toLowerCase().contains(query.toLowerCase()))
            .filter(p -> category.isBlank() || category.equalsIgnoreCase("All") || p.getCategory().equalsIgnoreCase(category))
            .filter(p -> maxPrice == null || p.getPrice().compareTo(maxPrice) <= 0)
            .filter(p -> size.isBlank() || Boolean.TRUE.equals(jdbc.queryForObject(
                "SELECT EXISTS (SELECT 1 FROM product_variants WHERE product_id=? AND size=?)",
                Boolean.class, p.getId(), size)))
            .limit(10).toList();
        return Map.of("products", matches.stream().map(this::toProduct).toList(), "count", matches.size());
    }

    private Map<String, Object> details(Map<String, Object> args) {
        String slug = stringArg(args, "slug", 80);
        ProductEntity product = products.findBySlug(slug)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found."));
        return Map.of("product", toProduct(product));
    }

    private Map<String, Object> compare(Map<String, Object> args) {
        Object raw = args.get("slugs");
        if (!(raw instanceof List<?> slugs) || slugs.size() < 2 || slugs.size() > 4
                || slugs.stream().anyMatch(value -> !(value instanceof String))) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Provide between two and four product slugs.");
        }
        List<String> requested = slugs.stream().map(String.class::cast).toList();
        List<Map<String, Object>> result = products.findAll().stream().filter(p -> requested.contains(p.getSlug()))
            .map(this::toProduct).toList();
        if (result.size() != requested.size()) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "One or more products were not found.");
        return Map.of("products", result);
    }

    private String stringArg(Map<String, Object> args, String key, int maxLength) {
        Object value = args.get(key);
        if (value == null) return "";
        if (!(value instanceof String text) || text.length() > maxLength) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid " + key + " argument.");
        }
        return text.trim();
    }

    private Map<String, Object> toProduct(ProductEntity p) {
        return Map.of("slug", p.getSlug(), "name", p.getName(), "category", p.getCategory(),
            "price", p.getPrice(), "currency", p.getCurrency(),
            "image", p.getImageUrl() == null ? "" : p.getImageUrl());
    }
}
