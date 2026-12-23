package com.pumaintelligence.commerce.catalog;

import java.math.BigDecimal;
import java.util.List;
import java.util.Locale;
import java.util.Map;

import jakarta.validation.constraints.DecimalMin;
import org.springframework.http.CacheControl;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/catalog")
@Validated
public class CatalogController {
    private final ProductRepository products;

    public CatalogController(ProductRepository products) {
        this.products = products;
    }

    @GetMapping
    public Map<String, Object> search(
            @RequestParam(defaultValue = "") String q,
            @RequestParam(defaultValue = "All") String category,
            @RequestParam(required = false) @DecimalMin("0.00") BigDecimal maxPrice) {
        if (q.length() > 120 || category.length() > 40) {
            throw new IllegalArgumentException("Search query or category is too long.");
        }
        String normalizedCategory = category.trim();
        String query = q.trim();
        List<ProductEntity> matches;
        if (!query.isBlank()) {
            matches = products.searchFullText(query);
        } else if (maxPrice != null && !normalizedCategory.equalsIgnoreCase("All")) {
            matches = products.findTop50ByActiveTrueAndCategoryIgnoreCaseAndPriceLessThanEqualOrderByPriceAsc(normalizedCategory, maxPrice);
        } else if (!normalizedCategory.equalsIgnoreCase("All")) {
            matches = products.findTop50ByActiveTrueAndCategoryIgnoreCaseOrderByNameAsc(normalizedCategory);
        } else {
            matches = products.findTop50ByActiveTrueOrderByNameAsc();
        }
        matches = matches.stream()
            .filter(p -> normalizedCategory.equalsIgnoreCase("All") || p.getCategory().equalsIgnoreCase(normalizedCategory))
            .filter(p -> maxPrice == null || p.getPrice().compareTo(maxPrice) <= 0)
            .toList();
        List<Map<String, Object>> data = matches.stream()
            .filter(p -> query.isBlank() || p.getName().toLowerCase(Locale.ROOT).contains(query)
                || p.getCategory().toLowerCase(Locale.ROOT).contains(query))
            .map(p -> Map.<String, Object>of(
                "id", p.getId(), "slug", p.getSlug(), "name", p.getName(),
                "category", p.getCategory(), "price", p.getPrice(), "currency", p.getCurrency(),
                "image", p.getImageUrl() == null ? "" : p.getImageUrl(),
                "imageSource", p.getImageSourceUrl() == null ? "" : p.getImageSourceUrl()))
            .toList();
        return Map.of("data", data, "meta", Map.of("total", data.size(), "currency", "INR", "source", "postgresql"));
    }
}
