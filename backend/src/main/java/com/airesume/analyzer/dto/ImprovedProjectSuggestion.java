package com.airesume.analyzer.dto;

/**
 * Structured AI suggestion for improving an existing resume project description without inventing facts.
 */
public record ImprovedProjectSuggestion(
        String projectTitle,
        String currentFocus,
        String improvedDescription,
        String rationale
) {
}
