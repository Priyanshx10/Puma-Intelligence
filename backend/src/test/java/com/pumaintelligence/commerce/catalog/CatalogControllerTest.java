package com.pumaintelligence.commerce.catalog;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.math.BigDecimal;
import java.util.List;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.test.web.servlet.MockMvc;

import com.pumaintelligence.commerce.config.SecurityConfig;

@WebMvcTest(CatalogController.class)
@Import(SecurityConfig.class)
class CatalogControllerTest {
    @Autowired MockMvc mvc;
    @MockBean ProductRepository products;

    @Test
    void publicCatalogReturnsProducts() throws Exception {
        ProductEntity product = org.mockito.Mockito.mock(ProductEntity.class);
        when(product.getId()).thenReturn(java.util.UUID.randomUUID());
        when(product.getSlug()).thenReturn("velocity-form-4");
        when(product.getName()).thenReturn("Velocity Form 4");
        when(product.getCategory()).thenReturn("Running");
        when(product.getPrice()).thenReturn(new BigDecimal("8999.00"));
        when(product.getCurrency()).thenReturn("INR");
        when(product.getImageUrl()).thenReturn("");
        when(product.getImageSourceUrl()).thenReturn("");
        when(products.findTop50ByActiveTrueOrderByNameAsc()).thenReturn(List.of(product));

        mvc.perform(get("/api/v1/catalog"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data[0].name").value("Velocity Form 4"))
            .andExpect(jsonPath("$.meta.source").value("postgresql"));
    }
}
