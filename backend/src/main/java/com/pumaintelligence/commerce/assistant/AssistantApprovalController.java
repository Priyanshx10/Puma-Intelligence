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

@RestController
@RequestMapping("/api/v1/assistant/approvals")
public class AssistantApprovalController {
    private static final Set<String> ALLOWED_ACTIONS = Set.of("ADD_TO_CART", "UPDATE_CART", "PLACE_ORDER");
    private final AssistantApprovalRepository approvals;
    private final ObjectMapper objectMapper;

    public AssistantApprovalController(AssistantApprovalRepository approvals, ObjectMapper objectMapper) {
        this.approvals = approvals; this.objectMapper = objectMapper;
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
        return toResponse(approvals.save(approval));
    }

    private Map<String, Object> toResponse(AssistantApproval approval) {
        return Map.of("id", approval.getId(), "actionType", approval.getActionType(),
            "payload", approval.getPayload(), "status", approval.getStatus(),
            "expiresAt", approval.getExpiresAt().toString(), "createdAt", approval.getCreatedAt().toString());
    }
}
