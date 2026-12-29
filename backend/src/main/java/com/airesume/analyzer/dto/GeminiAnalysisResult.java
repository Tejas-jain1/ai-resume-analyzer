package com.airesume.analyzer.dto;

import java.util.List;

/**
 * Structured JSON response expected from GeminiService for resume analysis.
 */
public record GeminiAnalysisResult(
        Integer resumeScore,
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
        List<String> skillHighlightTips
) {
}
