package com.pumaintelligence.commerce;

import static org.assertj.core.api.Assertions.assertThat;

import com.pumaintelligence.commerce.catalog.ProductRepository;
import com.pumaintelligence.commerce.cart.CartService;
import java.util.UUID;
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
    @Autowired CartService carts;

    @Test
    void flywayCreatesSchemaAndSeedsTwelveDemoProducts() {
        assertThat(products.count()).isEqualTo(12);
        assertThat(products.findTop50ByActiveTrueAndCategoryIgnoreCaseOrderByNameAsc("Running")).isNotEmpty();
    }

    @Test
    void cartCanBeApprovedIntoAnIdempotentDemoOrder() {
        UUID userId = UUID.randomUUID();
        org.springframework.jdbc.core.JdbcTemplate jdbc = new org.springframework.jdbc.core.JdbcTemplate(
            new org.springframework.jdbc.datasource.DriverManagerDataSource(
                System.getenv().getOrDefault("DATABASE_URL", "jdbc:postgresql://localhost:5432/puma_intelligence"),
                System.getenv().getOrDefault("DATABASE_USERNAME", "puma"),
                System.getenv().getOrDefault("DATABASE_PASSWORD", "puma")));
        jdbc.update("INSERT INTO app_users(id,email,password_hash,role,enabled) VALUES (?,?,?,'CUSTOMER',TRUE)",
            userId, "cart-test-" + userId + "@example.com", "test-password-hash");
        var cart = carts.addItem(userId, "speedform-racer", "7", 1);
        assertThat(cart.get("itemCount")).isEqualTo(1);
        var order = carts.placeDemoOrder(userId, "integration-test-" + userId);
        assertThat(order.get("payment")).isEqualTo("not_processed");
        assertThat(order.get("idempotentReplay")).isEqualTo(false);
        var replay = carts.placeDemoOrder(userId, "integration-test-" + userId);
        assertThat(replay.get("idempotentReplay")).isEqualTo(true);
    }
}
