package com.pumaintelligence.commerce.assistant;

import java.time.Instant;
import java.util.Map;
import java.util.UUID;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "assistant_approvals")
public class AssistantApproval {
    @Id private UUID id;
    @Column(name = "user_id", nullable = false) private UUID userId;
    @Column(name = "action_type", nullable = false, length = 40) private String actionType;
    @JdbcTypeCode(SqlTypes.JSON)
    @Column(nullable = false, columnDefinition = "jsonb") private Map<String, Object> payload;
    @Column(nullable = false, length = 20) private String status;
    @Column(name = "expires_at", nullable = false) private Instant expiresAt;
    @Column(name = "created_at", nullable = false) private Instant createdAt;

    protected AssistantApproval() {}
    public AssistantApproval(UUID userId, String actionType, Map<String, Object> payload, Instant expiresAt) {
        this.id = UUID.randomUUID(); this.userId = userId; this.actionType = actionType;
        this.payload = Map.copyOf(payload); this.status = "PENDING";
        this.expiresAt = expiresAt; this.createdAt = Instant.now();
    }
    public UUID getId() { return id; }
    public UUID getUserId() { return userId; }
    public String getActionType() { return actionType; }
    public Map<String, Object> getPayload() { return payload; }
    public String getStatus() { return status; }
    public Instant getExpiresAt() { return expiresAt; }
    public Instant getCreatedAt() { return createdAt; }
    public void setStatus(String status) { this.status = status; }
}
