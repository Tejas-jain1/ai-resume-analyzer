package com.airesume.analyzer.dto;

/**
 * Represents frequency count of a detected technical skill across analyzed resumes.
 */
public record SkillFrequencyItem(
        String skill,
        long count
) {
}
