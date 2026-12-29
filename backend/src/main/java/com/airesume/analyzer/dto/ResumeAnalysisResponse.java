package com.airesume.analyzer.dto;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Full detailed resume analysis and optional job match report returned by the REST API.
 * Raw resume extracted text is intentionally omitted from public read responses to avoid exposing private content.
 */
public record ResumeAnalysisResponse(
        Long id,
        String filename,
        Integer resumeScore,
        String indicativeDisclaimer,
        String professionalSummary,
        List<String> technicalSkills,
        List<String> softSkills,
        List<String> educationDetails,
        String experienceAnalysis,
        List<String> strengths,
        List<String> weaknesses,
        List<String> missingInformation,
        List<String> suggestions,
        String improvedSummary,
        List<ImprovedProjectSuggestion> improvedProjects,
        List<String> writingTips,
        List<String> skillHighlightTips,
        String targetRole,
        Integer matchPercentage,
        String jobTitle,
        List<String> matchingSkills,
        List<String> missingSkills,
        List<String> matchSuggestions,
        String matchSummary,
        String aiModelUsed,
        int characterCount,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
}
