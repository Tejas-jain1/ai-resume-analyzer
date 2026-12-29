package com.airesume.analyzer.dto;

import java.util.List;

/**
 * Safe backend configuration and live health status exposed to the Settings page.
 * Never exposes secret values such as GEMINI_API_KEY or database passwords.
 */
public record SettingsStatusResponse(
        boolean geminiConfigured,
        String activeModel,
        List<String> availableModels,
        String evaluationStrictness,
        String databaseStatus,
        String databaseName,
        int maxUploadSizeMb,
        String indicativeDisclaimer
) {
}
