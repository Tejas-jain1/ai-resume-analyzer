package com.airesume.analyzer.service;

import com.airesume.analyzer.dto.AnalyzeRequest;
import com.airesume.analyzer.dto.DashboardStatsResponse;
import com.airesume.analyzer.dto.GeminiAnalysisResult;
import com.airesume.analyzer.dto.GeminiMatchResult;
import com.airesume.analyzer.dto.ImprovedProjectSuggestion;
import com.airesume.analyzer.dto.JobMatchResponse;
import com.airesume.analyzer.dto.MatchRequest;
import com.airesume.analyzer.dto.ResumeAnalysisResponse;
import com.airesume.analyzer.dto.ResumeHistoryItemResponse;
import com.airesume.analyzer.dto.SkillFrequencyItem;
import com.airesume.analyzer.entity.ResumeAnalysis;
import com.airesume.analyzer.exception.BadRequestException;
import com.airesume.analyzer.exception.ResourceNotFoundException;
import com.airesume.analyzer.repository.ResumeAnalysisRepository;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collections;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Coordinates resume AI analysis, job matching, dashboard statistics, and MySQL persistence.
 */
@Service
public class ResumeService {

    private static final TypeReference<List<String>> STRING_LIST_TYPE = new TypeReference<>() {};
    private static final TypeReference<List<ImprovedProjectSuggestion>> PROJECT_LIST_TYPE = new TypeReference<>() {};

    private final ResumeAnalysisRepository repository;
    private final GeminiService geminiService;
    private final SettingsService settingsService;
    private final ObjectMapper objectMapper;

    public ResumeService(
            ResumeAnalysisRepository repository,
            GeminiService geminiService,
            SettingsService settingsService,
            ObjectMapper objectMapper
    ) {
        this.repository = repository;
        this.geminiService = geminiService;
        this.settingsService = settingsService;
        this.objectMapper = objectMapper;
    }

    /**
     * Analyzes extracted resume text using Gemini AI and saves the report to MySQL.
     * If a job description is also included, runs job matching in the same workflow.
     */
    @Transactional
    public ResumeAnalysisResponse analyzeAndSave(AnalyzeRequest request) {
        String cleanedText = request.extractedText().trim();
        String targetRole = trimToNull(request.targetRole());

        GeminiAnalysisResult analysis = geminiService.analyzeResume(cleanedText, targetRole);

        ResumeAnalysis entity = new ResumeAnalysis();
        entity.setFilename(request.filename().trim());
        entity.setExtractedText(cleanedText);
        entity.setResumeScore(analysis.resumeScore());
        entity.setProfessionalSummary(analysis.professionalSummary());
        entity.setTechnicalSkills(toJson(analysis.technicalSkills()));
        entity.setSoftSkills(toJson(analysis.softSkills()));
        entity.setEducationDetails(toJson(analysis.educationDetails()));
        entity.setExperienceAnalysis(analysis.experienceAnalysis());
        entity.setStrengths(toJson(analysis.strengths()));
        entity.setWeaknesses(toJson(analysis.weaknesses()));
        entity.setMissingInformation(toJson(analysis.missingInformation()));
        entity.setSuggestions(toJson(analysis.suggestions()));
        entity.setImprovedSummary(analysis.improvedSummary());
        entity.setImprovedProjects(toJson(analysis.improvedProjects()));
        entity.setWritingTips(toJson(analysis.writingTips()));
        entity.setSkillHighlightTips(toJson(analysis.skillHighlightTips()));
        entity.setTargetRole(targetRole);
        entity.setAiModelUsed(settingsService.getActiveModel());

        String jobDescription = trimToNull(request.jobDescription());
        if (jobDescription != null) {
            if (jobDescription.length() < 20) {
                throw new BadRequestException("Job description must be at least 20 characters when provided.");
            }
            String jobTitle = trimToNull(request.jobTitle());
            GeminiMatchResult match = geminiService.matchJobDescription(cleanedText, jobDescription, jobTitle);
            applyMatchToEntity(entity, jobTitle, jobDescription, match);
        }

        ResumeAnalysis saved = repository.save(entity);
        return toDetailedResponse(saved);
    }

    /**
     * Compares an existing analyzed resume (or fresh resume text) against a job description.
     * Updates the MySQL record when analysisId is provided.
     */
    @Transactional
    public JobMatchResponse matchJobDescription(MatchRequest request) {
        ResumeAnalysis entity = null;
        String effectiveResumeText = trimToNull(request.resumeText());
        String filename = trimToNull(request.filename());

        if (request.analysisId() != null) {
            entity = repository.findById(request.analysisId())
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Resume analysis with ID " + request.analysisId() + " was not found."
                    ));
            if (effectiveResumeText == null) {
                effectiveResumeText = entity.getExtractedText();
            }
            filename = entity.getFilename();
        }

        if (effectiveResumeText == null || effectiveResumeText.length() < 30) {
            throw new BadRequestException(
                    "Provide either a valid existing analysisId or at least 30 characters of extracted resume text."
            );
        }

        String jobTitle = trimToNull(request.jobTitle());
        String jobDescription = request.jobDescription().trim();
        GeminiMatchResult match = geminiService.matchJobDescription(effectiveResumeText, jobDescription, jobTitle);
        String activeModel = settingsService.getActiveModel();

        if (entity != null) {
            applyMatchToEntity(entity, jobTitle, jobDescription, match);
            entity.setAiModelUsed(activeModel);
            entity = repository.save(entity);
        }

        return new JobMatchResponse(
                entity != null ? entity.getId() : null,
                filename != null ? filename : "Uploaded Resume",
                jobTitle != null ? jobTitle : (entity != null ? entity.getJobTitle() : null),
                match.matchPercentage(),
                SettingsService.INDICATIVE_DISCLAIMER,
                match.matchSummary(),
                match.matchingSkills(),
                match.missingSkills(),
                match.relevanceSuggestions(),
                activeModel,
                entity != null ? entity.getUpdatedAt() : java.time.LocalDateTime.now()
        );
    }

    @Transactional(readOnly = true)
    public List<ResumeHistoryItemResponse> getHistory() {
        return repository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::toHistoryItem)
                .toList();
    }

    @Transactional(readOnly = true)
    public DashboardStatsResponse getDashboardStats() {
        long total = repository.count();
        Double avgScoreRaw = repository.findAverageResumeScore();
        Double avgMatchRaw = repository.findAverageMatchPercentage();

        double avgScore = avgScoreRaw == null ? 0.0 : roundOneDecimal(avgScoreRaw);
        Double avgMatch = avgMatchRaw == null ? null : roundOneDecimal(avgMatchRaw);

        List<ResumeHistoryItemResponse> recent = repository.findTop5ByOrderByCreatedAtDesc()
                .stream()
                .map(this::toHistoryItem)
                .toList();

        List<SkillFrequencyItem> topSkills = computeTopTechnicalSkills(repository.findAll());

        return new DashboardStatsResponse(
                total,
                avgScore,
                avgMatch,
                recent,
                topSkills,
                SettingsService.INDICATIVE_DISCLAIMER
        );
    }

    @Transactional(readOnly = true)
    public ResumeAnalysisResponse getAnalysisById(Long id) {
        ResumeAnalysis entity = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Resume analysis with ID " + id + " was not found."));
        return toDetailedResponse(entity);
    }

    @Transactional
    public void deleteAnalysis(Long id) {
        if (!repository.existsById(id)) {
            throw new ResourceNotFoundException("Resume analysis with ID " + id + " was not found.");
        }
        repository.deleteById(id);
    }

    private void applyMatchToEntity(
            ResumeAnalysis entity,
            String jobTitle,
            String jobDescription,
            GeminiMatchResult match
    ) {
        entity.setMatchPercentage(match.matchPercentage());
        entity.setJobTitle(jobTitle);
        entity.setJobDescription(jobDescription);
        entity.setMatchingSkills(toJson(match.matchingSkills()));
        entity.setMissingSkills(toJson(match.missingSkills()));
        entity.setMatchSuggestions(toJson(match.relevanceSuggestions()));
        entity.setMatchSummary(match.matchSummary());
    }

    private ResumeAnalysisResponse toDetailedResponse(ResumeAnalysis entity) {
        return new ResumeAnalysisResponse(
                entity.getId(),
                entity.getFilename(),
                entity.getResumeScore(),
                SettingsService.INDICATIVE_DISCLAIMER,
                entity.getProfessionalSummary(),
                fromJson(entity.getTechnicalSkills(), STRING_LIST_TYPE),
                fromJson(entity.getSoftSkills(), STRING_LIST_TYPE),
                fromJson(entity.getEducationDetails(), STRING_LIST_TYPE),
                entity.getExperienceAnalysis(),
                fromJson(entity.getStrengths(), STRING_LIST_TYPE),
                fromJson(entity.getWeaknesses(), STRING_LIST_TYPE),
                fromJson(entity.getMissingInformation(), STRING_LIST_TYPE),
                fromJson(entity.getSuggestions(), STRING_LIST_TYPE),
                entity.getImprovedSummary(),
                fromJson(entity.getImprovedProjects(), PROJECT_LIST_TYPE),
                fromJson(entity.getWritingTips(), STRING_LIST_TYPE),
                fromJson(entity.getSkillHighlightTips(), STRING_LIST_TYPE),
                entity.getTargetRole(),
                entity.getMatchPercentage(),
                entity.getJobTitle(),
                fromJson(entity.getMatchingSkills(), STRING_LIST_TYPE),
                fromJson(entity.getMissingSkills(), STRING_LIST_TYPE),
                fromJson(entity.getMatchSuggestions(), STRING_LIST_TYPE),
                entity.getMatchSummary(),
                entity.getAiModelUsed(),
                entity.getExtractedText() != null ? entity.getExtractedText().length() : 0,
                entity.getCreatedAt(),
                entity.getUpdatedAt()
        );
    }

    private ResumeHistoryItemResponse toHistoryItem(ResumeAnalysis entity) {
        return new ResumeHistoryItemResponse(
                entity.getId(),
                entity.getFilename(),
                entity.getResumeScore(),
                entity.getMatchPercentage(),
                entity.getJobTitle(),
                entity.getTargetRole(),
                fromJson(entity.getTechnicalSkills(), STRING_LIST_TYPE),
                entity.getProfessionalSummary(),
                entity.getCreatedAt()
        );
    }

    private List<SkillFrequencyItem> computeTopTechnicalSkills(List<ResumeAnalysis> analyses) {
        Map<String, Long> counts = new LinkedHashMap<>();
        Map<String, String> displayNames = new LinkedHashMap<>();

        for (ResumeAnalysis item : analyses) {
            for (String skill : fromJson(item.getTechnicalSkills(), STRING_LIST_TYPE)) {
                String key = skill.trim().toLowerCase();
                if (!key.isEmpty()) {
                    displayNames.putIfAbsent(key, skill.trim());
                    counts.merge(key, 1L, Long::sum);
                }
            }
        }

        return counts.entrySet().stream()
                .sorted(Map.Entry.<String, Long>comparingByValue(Comparator.reverseOrder())
                        .thenComparing(Map.Entry.comparingByKey()))
                .limit(8)
                .map(entry -> new SkillFrequencyItem(displayNames.get(entry.getKey()), entry.getValue()))
                .toList();
    }

    private String toJson(Object value) {
        try {
            return objectMapper.writeValueAsString(value == null ? Collections.emptyList() : value);
        } catch (JsonProcessingException ex) {
            throw new IllegalStateException("Failed to serialize analysis field to JSON.", ex);
        }
    }

    private <T> List<T> fromJson(String json, TypeReference<List<T>> typeRef) {
        if (json == null || json.isBlank()) {
            return Collections.emptyList();
        }
        try {
            return objectMapper.readValue(json, typeRef);
        } catch (JsonProcessingException ex) {
            return Collections.emptyList();
        }
    }

    private double roundOneDecimal(double value) {
        return Math.round(value * 10.0) / 10.0;
    }

    private String trimToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
