package com.airesume.analyzer.service;

import com.airesume.analyzer.config.AppProperties;
import com.airesume.analyzer.dto.SettingsStatusResponse;
import com.airesume.analyzer.dto.SettingsUpdateRequest;
import com.airesume.analyzer.exception.BadRequestException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Locale;
import java.util.Set;

/**
 * Manages safe runtime AI preferences and checks backend service health without exposing secrets.
 */
@Service
public class SettingsService {

    public static final String INDICATIVE_DISCLAIMER =
            "All scores and match percentages are indicative AI assessments for resume improvement only, not objective hiring predictions.";

    private static final List<String> AVAILABLE_MODELS = List.of(
            "gemini-3.5-flash-lite",
            "gemini-3.5-flash",
            "gemini-flash-latest",
            "gemini-pro-latest"
    );

    private static final Set<String> VALID_STRICTNESS = Set.of(
            "BALANCED",
            "STRICT",
            "CONSTRUCTIVE"
    );

    private final AppProperties appProperties;
    private final JdbcTemplate jdbcTemplate;

    private volatile String activeModel;
    private volatile String evaluationStrictness = "BALANCED";

    public SettingsService(AppProperties appProperties, JdbcTemplate jdbcTemplate) {
        this.appProperties = appProperties;
        this.jdbcTemplate = jdbcTemplate;
        String configuredModel = appProperties.getGemini().getModel();
        this.activeModel = (configuredModel != null && !configuredModel.isBlank())
                ? configuredModel.trim()
                : "gemini-3.5-flash-lite";
    }

    public boolean isGeminiConfigured() {
        String key = appProperties.getGemini().getApiKey();
        if (key == null || key.isBlank()) {
            return false;
        }
        String normalized = key.trim().toLowerCase(Locale.ROOT);
        return !normalized.startsWith("your_") && !normalized.contains("placeholder");
    }

    public String getActiveModel() {
        return activeModel;
    }

    public String getEvaluationStrictness() {
        return evaluationStrictness;
    }

    public SettingsStatusResponse getStatus() {
        String dbStatus = checkDatabaseHealth();
        return new SettingsStatusResponse(
                isGeminiConfigured(),
                activeModel,
                AVAILABLE_MODELS,
                evaluationStrictness,
                dbStatus,
                "ai_resume_analyzer",
                appProperties.getUpload().getMaxSizeMb(),
                INDICATIVE_DISCLAIMER
        );
    }

    public SettingsStatusResponse updatePreferences(SettingsUpdateRequest request) {
        String requestedModel = request.activeModel().trim();
        if (!AVAILABLE_MODELS.contains(requestedModel)) {
            throw new BadRequestException(
                    "Unsupported Gemini model '" + requestedModel + "'. Allowed models: " + String.join(", ", AVAILABLE_MODELS)
            );
        }

        String requestedStrictness = request.evaluationStrictness().trim().toUpperCase(Locale.ROOT);
        if (!VALID_STRICTNESS.contains(requestedStrictness)) {
            throw new BadRequestException(
                    "Unsupported evaluation strictness '" + requestedStrictness + "'. Allowed values: BALANCED, STRICT, CONSTRUCTIVE."
            );
        }

        this.activeModel = requestedModel;
        this.evaluationStrictness = requestedStrictness;
        return getStatus();
    }

    private String checkDatabaseHealth() {
        try {
            Integer result = jdbcTemplate.queryForObject("SELECT 1", Integer.class);
            return (result != null && result == 1) ? "CONNECTED" : "DEGRADED";
        } catch (Exception ex) {
            return "DISCONNECTED";
        }
    }
}
