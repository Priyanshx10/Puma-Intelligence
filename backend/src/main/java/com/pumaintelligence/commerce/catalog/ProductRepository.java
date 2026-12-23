package com.pumaintelligence.commerce.catalog;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ProductRepository extends JpaRepository<ProductEntity, UUID> {
    java.util.Optional<ProductEntity> findBySlug(String slug);
    List<ProductEntity> findTop50ByActiveTrueAndCategoryIgnoreCaseAndPriceLessThanEqualOrderByPriceAsc(
        String category, BigDecimal maxPrice);
    List<ProductEntity> findTop50ByActiveTrueAndCategoryIgnoreCaseOrderByNameAsc(String category);
    List<ProductEntity> findTop50ByActiveTrueOrderByNameAsc();

    @Query(value = "SELECT * FROM products WHERE active = TRUE AND search_vector @@ websearch_to_tsquery('english', :query) ORDER BY ts_rank(search_vector, websearch_to_tsquery('english', :query)) DESC LIMIT 20", nativeQuery = true)
    List<ProductEntity> searchFullText(@Param("query") String query);
}
