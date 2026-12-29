package com.airesume.analyzer.dto;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Response returned when matching a resume against a job description.
 */
public record JobMatchResponse(
        Long analysisId,
        String filename,
        String jobTitle,
        Integer matchPercentage,
        String indicativeDisclaimer,
        String matchSummary,
        List<String> matchingSkills,
        List<String> missingSkills,
        List<String> matchSuggestions,
        String aiModelUsed,
        LocalDateTime updatedAt
) {
}
