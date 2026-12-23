package com.pumaintelligence.commerce.catalog;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

public interface ProductRepository extends JpaRepository<ProductEntity, UUID> {
    List<ProductEntity> findTop50ByActiveTrueAndCategoryIgnoreCaseAndPriceLessThanEqualOrderByPriceAsc(
        String category, BigDecimal maxPrice);
    List<ProductEntity> findTop50ByActiveTrueAndCategoryIgnoreCaseOrderByNameAsc(String category);
    List<ProductEntity> findTop50ByActiveTrueOrderByNameAsc();
}
