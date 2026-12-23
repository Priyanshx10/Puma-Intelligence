package com.pumaintelligence.commerce;

import static org.assertj.core.api.Assertions.assertThat;

import com.pumaintelligence.commerce.catalog.ProductRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;

@SpringBootTest
class CommerceDatabaseIntegrationTest {
    @DynamicPropertySource
    static void databaseProperties(DynamicPropertyRegistry registry) {
        registry.add("spring.datasource.url", () -> System.getenv().getOrDefault("DATABASE_URL", "jdbc:postgresql://localhost:5432/puma_intelligence"));
        registry.add("spring.datasource.username", () -> System.getenv().getOrDefault("DATABASE_USERNAME", "puma"));
        registry.add("spring.datasource.password", () -> System.getenv().getOrDefault("DATABASE_PASSWORD", "puma"));
    }

    @Autowired ProductRepository products;

    @Test
    void flywayCreatesSchemaAndSeedsTwelveDemoProducts() {
        assertThat(products.count()).isEqualTo(12);
        assertThat(products.findTop50ByActiveTrueAndCategoryIgnoreCaseOrderByNameAsc("Running")).isNotEmpty();
    }
}
