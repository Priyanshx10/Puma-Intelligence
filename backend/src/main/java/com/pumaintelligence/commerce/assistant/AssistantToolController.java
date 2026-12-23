package com.pumaintelligence.commerce.assistant;

import java.util.List;
import java.util.Map;
import java.util.UUID;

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
    public AssistantToolController(ProductRepository products) { this.products = products; }

    public record ToolRequest(@NotBlank String name, @NotNull Map<String, Object> arguments) {}

    @PostMapping("/execute")
    public Map<String, Object> execute(@Valid @RequestBody ToolRequest request) {
        return switch (request.name()) {
            case "search_products" -> search(request.arguments());
            case "get_product_details" -> details(request.arguments());
            case "compare_products" -> compare(request.arguments());
            default -> throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Tool is not allow-listed.");
        };
    }

    private Map<String, Object> search(Map<String, Object> args) {
        String query = stringArg(args, "query", 100);
        String category = stringArg(args, "category", 40);
        List<ProductEntity> matches = products.findTop50ByActiveTrueOrderByNameAsc().stream()
            .filter(p -> query.isBlank() || p.getName().toLowerCase().contains(query.toLowerCase())
                || p.getCategory().toLowerCase().contains(query.toLowerCase()))
            .filter(p -> category.isBlank() || category.equalsIgnoreCase("All") || p.getCategory().equalsIgnoreCase(category))
            .limit(10).toList();
        return Map.of("products", matches.stream().map(this::toProduct).toList(), "count", matches.size());
    }

    private Map<String, Object> details(Map<String, Object> args) {
        String slug = stringArg(args, "slug", 80);
        ProductEntity product = products.findAll().stream().filter(p -> p.getSlug().equals(slug)).findFirst()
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
