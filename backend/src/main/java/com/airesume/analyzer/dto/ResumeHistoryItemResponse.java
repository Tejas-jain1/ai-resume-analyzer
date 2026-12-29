package com.airesume.analyzer.dto;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Summary item used for dashboard recent history and the analysis history table.
 */
public record ResumeHistoryItemResponse(
        Long id,
        String filename,
        Integer resumeScore,
        Integer matchPercentage,
        String jobTitle,
        String targetRole,
        List<String> technicalSkills,
        String professionalSummary,
        LocalDateTime createdAt
) {
}
