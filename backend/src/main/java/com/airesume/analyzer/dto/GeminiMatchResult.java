package com.airesume.analyzer.dto;

import java.util.List;

/**
 * Structured JSON response expected from GeminiService for job description matching.
 */
public record GeminiMatchResult(
        Integer matchPercentage,
        String matchSummary,
        List<String> matchingSkills,
        List<String> missingSkills,
        List<String> relevanceSuggestions
) {
}
