package com.pumaintelligence.commerce.assistant;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AssistantApprovalRepository extends JpaRepository<AssistantApproval, UUID> {
    List<AssistantApproval> findTop20ByUserIdOrderByCreatedAtDesc(UUID userId);
    Optional<AssistantApproval> findByIdAndUserId(UUID id, UUID userId);
}
