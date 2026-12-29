package com.airesume.analyzer.dto;

import jakarta.validation.constraints.NotBlank;

/**
 * Request payload to update safe runtime AI preferences on the Settings page.
 */
public record SettingsUpdateRequest(
        @NotBlank(message = "Gemini model selection is required.")
        String activeModel,

        @NotBlank(message = "Evaluation strictness is required.")
        String evaluationStrictness
) {
}
