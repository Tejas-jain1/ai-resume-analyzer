package com.airesume.analyzer.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * Request payload to compare a resume against a pasted job description.
 */
public record MatchRequest(
        Long analysisId,

        @Size(max = 255, message = "Filename must not exceed 255 characters.")
        String filename,

        @Size(max = 60000, message = "Resume text must not exceed 60,000 characters.")
        String resumeText,

        @Size(max = 200, message = "Job title must not exceed 200 characters.")
        String jobTitle,

        @NotBlank(message = "Job description is required.")
        @Size(min = 20, max = 25000, message = "Job description must be between 20 and 25,000 characters.")
        String jobDescription
) {
}
