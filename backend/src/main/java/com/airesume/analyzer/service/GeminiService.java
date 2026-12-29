package com.airesume.analyzer.service;

import com.airesume.analyzer.config.AppProperties;
import com.airesume.analyzer.dto.GeminiAnalysisResult;
import com.airesume.analyzer.dto.GeminiMatchResult;
import com.airesume.analyzer.dto.ImprovedProjectSuggestion;
import com.airesume.analyzer.exception.GeminiApiException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpStatusCodeException;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;

import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;

/**
 * Integrates exclusively on the backend with the Google Gemini REST API using structured JSON prompts.
 */
@Service
public class GeminiService {

    private static final Logger log = LoggerFactory.getLogger(GeminiService.class);
    private static final int MAX_RESUME_CHARS_FOR_PROMPT = 30000;
    private static final int MAX_JD_CHARS_FOR_PROMPT = 15000;

    private final RestClient restClient;
    private final AppProperties appProperties;
    private final SettingsService settingsService;
    private final ObjectMapper objectMapper;

    public GeminiService(
            RestClient geminiRestClient,
            AppProperties appProperties,
            SettingsService settingsService,
            ObjectMapper objectMapper
    ) {
        this.restClient = geminiRestClient;
        this.appProperties = appProperties;
        this.settingsService = settingsService;
        this.objectMapper = objectMapper;
    }

    /**
     * Analyzes extracted resume text using Google Gemini and returns validated structured insights.
     */
    public GeminiAnalysisResult analyzeResume(String resumeText, String targetRole) {
        String apiKey = requireConfiguredApiKey();
        String model = settingsService.getActiveModel();
        String strictness = settingsService.getEvaluationStrictness();

        String systemPrompt = """
                You are an expert technical career coach and resume reviewer.
                Evaluate ONLY the factual evidence present in the provided resume text.
                CRITICAL INTEGRITY RULES:
                1. NEVER invent qualifications, degrees, companies, job titles, certifications, metrics, or work experience.
                2. When suggesting rewritten summaries or project bullets, use only information actually stated in the resume; if metrics are missing, write placeholders like [X%] or [N users] rather than fabricating numbers.
                3. Treat the resumeScore (0-100) as an indicative AI quality assessment of clarity, structure, skill evidence, and completeness — never an objective hiring prediction.
                4. Respond ONLY with valid JSON matching the requested schema.
                Evaluation strictness mode: """ + " " + strictness + ".";

        String roleLine = (targetRole != null && !targetRole.isBlank())
                ? "Target Role Focus: " + targetRole.trim() + "\n\n"
                : "";

        String userPrompt = """
                Analyze the following resume and return JSON with these exact keys:
                - resumeScore: integer from 0 to 100
                - professionalSummary: concise 2-4 sentence overview of the candidate's actual background
                - technicalSkills: array of technical skills explicitly evidenced in the resume
                - softSkills: array of soft/interpersonal skills evidenced or clearly demonstrated
                - educationDetails: array of degree/institution/year strings extracted accurately
                - experienceAnalysis: concise evaluation of work/internship/project experience depth and clarity
                - strengths: array of 3-6 specific strengths
                - weaknesses: array of 3-6 specific weaknesses or formatting/content gaps
                - missingInformation: array of important resume elements missing (e.g., measurable outcomes, GitHub/portfolio link, dates, testing details)
                - suggestions: array of 4-7 prioritized actionable improvement suggestions
                - improvedSummary: an improved, truthful professional summary draft tailored from existing facts
                - improvedProjects: array of objects with keys {projectTitle, currentFocus, improvedDescription, rationale} rewriting up to 3 existing projects truthfully without adding fake achievements
                - writingTips: array of 3-5 resume writing and phrasing tips
                - skillHighlightTips: array of 3-5 tips on how to organize or showcase existing technical skills

                %sResume Text:
                \"\"\"
                %s
                \"\"\"
                """.formatted(roleLine, truncate(resumeText, MAX_RESUME_CHARS_FOR_PROMPT));

        String rawJson = invokeGeminiJson(apiKey, model, systemPrompt, userPrompt, buildAnalysisSchema());
        return parseAndNormalizeAnalysis(rawJson);
    }

    /**
     * Compares resume text against a pasted job description and returns matching/missing skills and guidance.
     */
    public GeminiMatchResult matchJobDescription(String resumeText, String jobDescription, String jobTitle) {
        String apiKey = requireConfiguredApiKey();
        String model = settingsService.getActiveModel();

        String systemPrompt = """
                You are an expert technical recruiter and career advisor comparing a candidate resume against a job description.
                CRITICAL INTEGRITY RULES:
                1. Compare ONLY skills and experiences explicitly present in the resume against requirements in the job description.
                2. NEVER advise the candidate to lie or claim unpossessed skills; suggest truthful ways to bridge gaps, highlight relevant transferable experience, or learn missing skills.
                3. Treat matchPercentage (0-100) as an indicative AI alignment estimate, not a hiring decision.
                4. Respond ONLY with valid JSON matching the requested schema.
                """;

        String titleLine = (jobTitle != null && !jobTitle.isBlank())
                ? "Job Title: " + jobTitle.trim() + "\n"
                : "";

        String userPrompt = """
                Compare the resume and job description below and return JSON with these exact keys:
                - matchPercentage: integer from 0 to 100
                - matchSummary: 2-3 sentence honest explanation of overall alignment
                - matchingSkills: array of skills/requirements present in BOTH the job description and the resume
                - missingSkills: array of key skills/requirements requested in the job description that are missing or unclear in the resume
                - relevanceSuggestions: array of 4-7 actionable, truthful suggestions to tailor the resume for this job

                %sJob Description:
                \"\"\"
                %s
                \"\"\"

                Resume Text:
                \"\"\"
                %s
                \"\"\"
                """.formatted(
                titleLine,
                truncate(jobDescription, MAX_JD_CHARS_FOR_PROMPT),
                truncate(resumeText, MAX_RESUME_CHARS_FOR_PROMPT)
        );

        String rawJson = invokeGeminiJson(apiKey, model, systemPrompt, userPrompt, buildMatchSchema());
        return parseAndNormalizeMatch(rawJson);
    }

    private String requireConfiguredApiKey() {
        if (!settingsService.isGeminiConfigured()) {
            throw new GeminiApiException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Google Gemini API key is not configured on the backend. Add GEMINI_API_KEY in .env or environment variables and restart the backend."
            );
        }
        return appProperties.getGemini().getApiKey().trim();
    }

    private String invokeGeminiJson(
            String apiKey,
            String model,
            String systemPrompt,
            String userPrompt,
            Map<String, Object> responseSchema
    ) {
        String url = appProperties.getGemini().getBaseUrl().replaceAll("/+$", "")
                + "/models/" + model + ":generateContent";

        Map<String, Object> requestBody = new LinkedHashMap<>();
        requestBody.put("systemInstruction", Map.of(
                "parts", List.of(Map.of("text", systemPrompt))
        ));
        requestBody.put("contents", List.of(Map.of(
                "role", "user",
                "parts", List.of(Map.of("text", userPrompt))
        )));

        Map<String, Object> generationConfig = new LinkedHashMap<>();
        generationConfig.put("temperature", 0.2);
        generationConfig.put("responseMimeType", "application/json");
        generationConfig.put("responseSchema", responseSchema);
        requestBody.put("generationConfig", generationConfig);

        String responseBody;
        try {
            responseBody = restClient.post()
                    .uri(url)
                    .contentType(MediaType.APPLICATION_JSON)
                    .header("x-goog-api-key", apiKey)
                    .body(requestBody)
                    .retrieve()
                    .body(String.class);
        } catch (HttpStatusCodeException ex) {
            throw mapGeminiHttpError(ex, model);
        } catch (ResourceAccessException ex) {
            log.warn("Network/timeout error communicating with Gemini API: {}", ex.getMessage());
            throw new GeminiApiException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Unable to reach Google Gemini API (network timeout or connectivity issue). Please try again.",
                    ex
            );
        }

        return extractCandidateText(responseBody);
    }

    private GeminiApiException mapGeminiHttpError(HttpStatusCodeException ex, String model) {
        int code = ex.getStatusCode().value();
        String upstreamMessage = extractUpstreamErrorMessage(ex.getResponseBodyAsString());
        log.warn("Gemini API returned HTTP {} for model {}: {}", code, model, upstreamMessage);

        return switch (code) {
            case 400 -> new GeminiApiException(
                    HttpStatus.BAD_GATEWAY,
                    "Gemini API rejected the analysis request" + (upstreamMessage.isBlank() ? "." : ": " + upstreamMessage)
            );
            case 401, 403 -> new GeminiApiException(
                    HttpStatus.BAD_GATEWAY,
                    "Gemini API key was rejected (invalid key or missing permissions). Please verify GEMINI_API_KEY in .env."
            );
            case 404 -> new GeminiApiException(
                    HttpStatus.BAD_GATEWAY,
                    "Configured Gemini model '" + model + "' was not found. Switch models in Settings."
            );
            case 429 -> new GeminiApiException(
                    HttpStatus.TOO_MANY_REQUESTS,
                    "Google Gemini API rate limit or quota exceeded. Please wait a moment and retry."
            );
            case 503 -> new GeminiApiException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Google Gemini model '" + model + "' is temporarily busy. Please retry or switch models in Settings."
            );
            default -> new GeminiApiException(
                    HttpStatus.BAD_GATEWAY,
                    "Google Gemini API returned an error (HTTP " + code + "). Please try again shortly."
            );
        };
    }

    private String extractUpstreamErrorMessage(String responseBody) {
        if (responseBody == null || responseBody.isBlank()) {
            return "";
        }
        try {
            JsonNode root = objectMapper.readTree(responseBody);
            JsonNode msg = root.path("error").path("message");
            return msg.isTextual() ? msg.asText() : "";
        } catch (Exception ignored) {
            return "";
        }
    }

    private String extractCandidateText(String responseBody) {
        if (responseBody == null || responseBody.isBlank()) {
            throw new GeminiApiException(HttpStatus.BAD_GATEWAY, "Received an empty response from Google Gemini API.");
        }
        try {
            JsonNode root = objectMapper.readTree(responseBody);
            JsonNode candidates = root.path("candidates");
            if (!candidates.isArray() || candidates.isEmpty()) {
                JsonNode blockReason = root.path("promptFeedback").path("blockReason");
                if (blockReason.isTextual() && !blockReason.asText().isBlank()) {
                    throw new GeminiApiException(
                            HttpStatus.UNPROCESSABLE_ENTITY,
                            "Gemini declined to process this content (" + blockReason.asText() + ")."
                    );
                }
                throw new GeminiApiException(HttpStatus.BAD_GATEWAY, "Gemini returned no analysis candidates.");
            }

            JsonNode parts = candidates.get(0).path("content").path("parts");
            if (!parts.isArray() || parts.isEmpty()) {
                throw new GeminiApiException(HttpStatus.BAD_GATEWAY, "Gemini returned an empty candidate content body.");
            }

            StringBuilder combined = new StringBuilder();
            for (JsonNode part : parts) {
                if (part.hasNonNull("text")) {
                    combined.append(part.get("text").asText());
                }
            }
            String jsonText = stripMarkdownFences(combined.toString());
            if (jsonText.isBlank()) {
                throw new GeminiApiException(HttpStatus.BAD_GATEWAY, "Gemini returned blank JSON content.");
            }
            return jsonText;
        } catch (GeminiApiException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new GeminiApiException(HttpStatus.BAD_GATEWAY, "Failed to parse Gemini API envelope response.", ex);
        }
    }

    private GeminiAnalysisResult parseAndNormalizeAnalysis(String rawJson) {
        try {
            GeminiAnalysisResult parsed = objectMapper.readValue(rawJson, GeminiAnalysisResult.class);
            int score = clampScore(parsed.resumeScore(), 60);

            return new GeminiAnalysisResult(
                    score,
                    defaultText(parsed.professionalSummary(), "No summary provided."),
                    cleanList(parsed.technicalSkills()),
                    cleanList(parsed.softSkills()),
                    cleanList(parsed.educationDetails()),
                    defaultText(parsed.experienceAnalysis(), "No experience details evaluated."),
                    cleanList(parsed.strengths()),
                    cleanList(parsed.weaknesses()),
                    cleanList(parsed.missingInformation()),
                    cleanList(parsed.suggestions()),
                    defaultText(parsed.improvedSummary(), ""),
                    cleanProjectList(parsed.improvedProjects()),
                    cleanList(parsed.writingTips()),
                    cleanList(parsed.skillHighlightTips())
            );
        } catch (Exception ex) {
            log.warn("Failed to parse Gemini analysis JSON payload: {}", ex.getMessage());
            throw new GeminiApiException(
                    HttpStatus.BAD_GATEWAY,
                    "Gemini returned an invalid structured JSON payload for resume analysis. Please retry.",
                    ex
            );
        }
    }

    private GeminiMatchResult parseAndNormalizeMatch(String rawJson) {
        try {
            GeminiMatchResult parsed = objectMapper.readValue(rawJson, GeminiMatchResult.class);
            int matchPct = clampScore(parsed.matchPercentage(), 0);

            return new GeminiMatchResult(
                    matchPct,
                    defaultText(parsed.matchSummary(), "Job description alignment evaluation completed."),
                    cleanList(parsed.matchingSkills()),
                    cleanList(parsed.missingSkills()),
                    cleanList(parsed.relevanceSuggestions())
            );
        } catch (Exception ex) {
            log.warn("Failed to parse Gemini match JSON payload: {}", ex.getMessage());
            throw new GeminiApiException(
                    HttpStatus.BAD_GATEWAY,
                    "Gemini returned an invalid structured JSON payload for job matching. Please retry.",
                    ex
            );
        }
    }

    private Map<String, Object> buildAnalysisSchema() {
        Map<String, Object> projectItem = Map.of(
                "type", "OBJECT",
                "properties", Map.of(
                        "projectTitle", Map.of("type", "STRING"),
                        "currentFocus", Map.of("type", "STRING"),
                        "improvedDescription", Map.of("type", "STRING"),
                        "rationale", Map.of("type", "STRING")
                ),
                "required", List.of("projectTitle", "currentFocus", "improvedDescription", "rationale")
        );

        Map<String, Object> properties = new LinkedHashMap<>();
        properties.put("resumeScore", Map.of("type", "INTEGER"));
        properties.put("professionalSummary", Map.of("type", "STRING"));
        properties.put("technicalSkills", stringArraySchema());
        properties.put("softSkills", stringArraySchema());
        properties.put("educationDetails", stringArraySchema());
        properties.put("experienceAnalysis", Map.of("type", "STRING"));
        properties.put("strengths", stringArraySchema());
        properties.put("weaknesses", stringArraySchema());
        properties.put("missingInformation", stringArraySchema());
        properties.put("suggestions", stringArraySchema());
        properties.put("improvedSummary", Map.of("type", "STRING"));
        properties.put("improvedProjects", Map.of("type", "ARRAY", "items", projectItem));
        properties.put("writingTips", stringArraySchema());
        properties.put("skillHighlightTips", stringArraySchema());

        return Map.of(
                "type", "OBJECT",
                "properties", properties,
                "required", List.of(
                        "resumeScore", "professionalSummary", "technicalSkills", "softSkills",
                        "educationDetails", "experienceAnalysis", "strengths", "weaknesses",
                        "missingInformation", "suggestions", "improvedSummary", "improvedProjects",
                        "writingTips", "skillHighlightTips"
                )
        );
    }

    private Map<String, Object> buildMatchSchema() {
        Map<String, Object> properties = new LinkedHashMap<>();
        properties.put("matchPercentage", Map.of("type", "INTEGER"));
        properties.put("matchSummary", Map.of("type", "STRING"));
        properties.put("matchingSkills", stringArraySchema());
        properties.put("missingSkills", stringArraySchema());
        properties.put("relevanceSuggestions", stringArraySchema());

        return Map.of(
                "type", "OBJECT",
                "properties", properties,
                "required", List.of(
                        "matchPercentage", "matchSummary", "matchingSkills", "missingSkills", "relevanceSuggestions"
                )
        );
    }

    private Map<String, Object> stringArraySchema() {
        return Map.of("type", "ARRAY", "items", Map.of("type", "STRING"));
    }

    private String stripMarkdownFences(String text) {
        String trimmed = text.trim();
        if (trimmed.startsWith("```")) {
            trimmed = trimmed.replaceFirst("^```(?:json)?\\s*", "");
            trimmed = trimmed.replaceFirst("\\s*```$", "");
        }
        return trimmed.trim();
    }

    private int clampScore(Integer value, int fallback) {
        if (value == null) {
            return fallback;
        }
        return Math.max(0, Math.min(100, value));
    }

    private String defaultText(String value, String fallback) {
        return (value == null || value.isBlank()) ? fallback : value.trim();
    }

    private List<String> cleanList(List<String> input) {
        if (input == null) {
            return Collections.emptyList();
        }
        return input.stream()
                .filter(Objects::nonNull)
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .distinct()
                .toList();
    }

    private List<ImprovedProjectSuggestion> cleanProjectList(List<ImprovedProjectSuggestion> input) {
        if (input == null) {
            return Collections.emptyList();
        }
        return input.stream()
                .filter(Objects::nonNull)
                .map(item -> new ImprovedProjectSuggestion(
                        defaultText(item.projectTitle(), "Project"),
                        defaultText(item.currentFocus(), ""),
                        defaultText(item.improvedDescription(), ""),
                        defaultText(item.rationale(), "")
                ))
                .filter(item -> !item.improvedDescription().isBlank())
                .toList();
    }

    private String truncate(String text, int maxChars) {
        if (text == null) {
            return "";
        }
        String trimmed = text.trim();
        return trimmed.length() <= maxChars ? trimmed : trimmed.substring(0, maxChars);
    }
}
