package com.airesume.analyzer.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * Request payload to run Gemini AI analysis on extracted resume text.
 */
public record AnalyzeRequest(
        @NotBlank(message = "Filename is required.")
        @Size(max = 255, message = "Filename must not exceed 255 characters.")
        String filename,

        @NotBlank(message = "Extracted resume text is required.")
        @Size(min = 30, max = 60000, message = "Resume text must be between 30 and 60,000 characters.")
        String extractedText,

        @Size(max = 150, message = "Target role must not exceed 150 characters.")
        String targetRole,

        @Size(max = 200, message = "Job title must not exceed 200 characters.")
        String jobTitle,

        @Size(max = 25000, message = "Job description must not exceed 25,000 characters.")
        String jobDescription
) {
}
