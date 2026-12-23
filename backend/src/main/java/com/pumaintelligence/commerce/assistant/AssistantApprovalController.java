package com.pumaintelligence.commerce.assistant;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.transaction.annotation.Transactional;

@RestController
@RequestMapping("/api/v1/assistant/approvals")
public class AssistantApprovalController {
    private static final Set<String> ALLOWED_ACTIONS = Set.of("ADD_TO_CART", "UPDATE_CART", "PLACE_ORDER");
    private final AssistantApprovalRepository approvals;
    private final ObjectMapper objectMapper;
    private final com.pumaintelligence.commerce.cart.CartService carts;

    public AssistantApprovalController(AssistantApprovalRepository approvals, ObjectMapper objectMapper, com.pumaintelligence.commerce.cart.CartService carts) {
        this.approvals = approvals; this.objectMapper = objectMapper; this.carts = carts;
    }

    public record CreateRequest(@NotBlank String actionType, @NotEmpty Map<String, Object> payload) {}
    public record DecisionRequest(@NotNull Boolean approved) {}

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> create(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody CreateRequest request) {
        if (!ALLOWED_ACTIONS.contains(request.actionType())) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unsupported approval action.");
        try {
            if (objectMapper.writeValueAsBytes(request.payload()).length > 4096) {
                throw new ResponseStatusException(HttpStatus.PAYLOAD_TOO_LARGE, "Approval payload is too large.");
            }
        } catch (java.io.IOException exception) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Approval payload is invalid.");
        }
        UUID userId = UUID.fromString(jwt.getSubject());
        AssistantApproval approval = approvals.save(new AssistantApproval(
            userId, request.actionType(), request.payload(), Instant.now().plus(10, ChronoUnit.MINUTES)));
        return toResponse(approval);
    }

    @GetMapping
    public Map<String, Object> list(@AuthenticationPrincipal Jwt jwt) {
        UUID userId = UUID.fromString(jwt.getSubject());
        return Map.of("data", approvals.findTop20ByUserIdOrderByCreatedAtDesc(userId).stream().map(this::toResponse).toList());
    }

    @PostMapping("/{id}/decision")
    @Transactional
    public Map<String, Object> decide(@AuthenticationPrincipal Jwt jwt, @PathVariable UUID id,
            @Valid @RequestBody DecisionRequest request) {
        UUID userId = UUID.fromString(jwt.getSubject());
        AssistantApproval approval = approvals.findByIdAndUserId(id, userId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Approval request not found."));
        if (!approval.getStatus().equals("PENDING")) throw new ResponseStatusException(HttpStatus.CONFLICT, "Approval is no longer pending.");
        if (approval.getExpiresAt().isBefore(Instant.now())) {
            approval.setStatus("EXPIRED");
            approvals.save(approval);
            throw new ResponseStatusException(HttpStatus.GONE, "Approval request has expired.");
        }
        approval.setStatus(Boolean.TRUE.equals(request.approved()) ? "APPROVED" : "REJECTED");
        AssistantApproval saved = approvals.save(approval);
        if (Boolean.TRUE.equals(request.approved()) && approval.getActionType().equals("ADD_TO_CART")) {
            Object slug = approval.getPayload().get("slug");
            Object size = approval.getPayload().get("size");
            Object quantity = approval.getPayload().get("quantity");
            if (!(slug instanceof String productSlug) || !(size instanceof String productSize)
                    || !(quantity instanceof Number count)) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Approval payload is incomplete.");
            }
            carts.addItem(userId, productSlug, productSize, count.intValue());
        }
        if (Boolean.TRUE.equals(request.approved()) && approval.getActionType().equals("PLACE_ORDER")) {
            Object key = approval.getPayload().get("idempotencyKey");
            if (!(key instanceof String idempotencyKey)) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Order approval requires an idempotency key.");
            }
            carts.placeDemoOrder(userId, idempotencyKey);
        }
        return toResponse(saved);
    }

    private Map<String, Object> toResponse(AssistantApproval approval) {
        return Map.of("id", approval.getId(), "actionType", approval.getActionType(),
            "payload", approval.getPayload(), "status", approval.getStatus(),
            "expiresAt", approval.getExpiresAt().toString(), "createdAt", approval.getCreatedAt().toString());
    }
}
