package com.pumaintelligence.commerce.identity;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.pumaintelligence.commerce.catalog.ProductRepository;
import com.pumaintelligence.commerce.config.SecurityConfig;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(com.pumaintelligence.commerce.search.ProductIndexController.class)
@Import(SecurityConfig.class)
class AdminRoleAccessTest {
    @Autowired MockMvc mvc;
    @MockBean ProductRepository products;

    @Test
    void anonymousUserCannotRebuildAdminSearchIndex() throws Exception {
        mvc.perform(post("/api/v1/admin/search-index/rebuild")).andExpect(status().isUnauthorized());
    }

    @Test
    void customerCannotRebuildAdminSearchIndex() throws Exception {
        mvc.perform(post("/api/v1/admin/search-index/rebuild")
            .with(jwt().authorities(new SimpleGrantedAuthority("ROLE_CUSTOMER"))))
            .andExpect(status().isForbidden());
    }

    @Test
    void adminCanAccessAdminSearchIndex() throws Exception {
        mvc.perform(post("/api/v1/admin/search-index/rebuild")
            .with(jwt().authorities(new SimpleGrantedAuthority("ROLE_ADMIN"))))
            .andExpect(status().isOk());
    }
}
