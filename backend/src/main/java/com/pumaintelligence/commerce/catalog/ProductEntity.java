package com.pumaintelligence.commerce.catalog;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "products")
public class ProductEntity {
    @Id private UUID id;
    @Column(nullable = false, unique = true, length = 80) private String slug;
    @Column(nullable = false, length = 160) private String name;
    @Column(nullable = false, length = 40) private String category;
    @Column(nullable = false, precision = 12, scale = 2) private BigDecimal price;
    @Column(nullable = false, length = 3) private String currency;
    @Column(nullable = false) private boolean active;
    @Column(name = "image_url", columnDefinition = "text") private String imageUrl;
    @Column(name = "image_source_url", columnDefinition = "text") private String imageSourceUrl;
    @Column(name = "created_at", nullable = false) private Instant createdAt;

    protected ProductEntity() {}

    public UUID getId() { return id; }
    public String getSlug() { return slug; }
    public String getName() { return name; }
    public String getCategory() { return category; }
    public BigDecimal getPrice() { return price; }
    public String getCurrency() { return currency; }
    public boolean isActive() { return active; }
    public String getImageUrl() { return imageUrl; }
    public String getImageSourceUrl() { return imageSourceUrl; }
    public Instant getCreatedAt() { return createdAt; }
}
