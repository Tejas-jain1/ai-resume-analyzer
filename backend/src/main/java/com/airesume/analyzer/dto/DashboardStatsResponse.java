package com.airesume.analyzer.dto;

import java.util.List;

/**
 * Aggregated dashboard KPIs and recent analysis records.
 */
public record DashboardStatsResponse(
        long totalResumesAnalyzed,
        double averageResumeScore,
        Double averageMatchPercentage,
        List<ResumeHistoryItemResponse> recentAnalyses,
        List<SkillFrequencyItem> topTechnicalSkills,
        String indicativeDisclaimer
) {
}
