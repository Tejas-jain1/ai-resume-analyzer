package com.airesume.analyzer.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Lob;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;

import java.time.LocalDateTime;

/**
 * JPA Entity mapped to the ResumeAnalysis table in MySQL.
 */
@Entity
@Table(name = "ResumeAnalysis")
public class ResumeAnalysis {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;

    @Column(name = "filename", nullable = false, length = 255)
    private String filename;

    @Lob
    @Column(name = "extractedText", nullable = false, columnDefinition = "LONGTEXT")
    private String extractedText;

    @Column(name = "resumeScore", nullable = false)
    private Integer resumeScore;

    @Column(name = "professionalSummary", columnDefinition = "TEXT")
    private String professionalSummary;

    @Column(name = "technicalSkills", columnDefinition = "TEXT")
    private String technicalSkills;

    @Column(name = "softSkills", columnDefinition = "TEXT")
    private String softSkills;

    @Column(name = "educationDetails", columnDefinition = "TEXT")
    private String educationDetails;

    @Column(name = "experienceAnalysis", columnDefinition = "TEXT")
    private String experienceAnalysis;

    @Column(name = "strengths", columnDefinition = "TEXT")
    private String strengths;

    @Column(name = "weaknesses", columnDefinition = "TEXT")
    private String weaknesses;

    @Column(name = "missingInformation", columnDefinition = "TEXT")
    private String missingInformation;

    @Column(name = "suggestions", columnDefinition = "TEXT")
    private String suggestions;

    @Column(name = "improvedSummary", columnDefinition = "TEXT")
    private String improvedSummary;

    @Column(name = "improvedProjects", columnDefinition = "LONGTEXT")
    private String improvedProjects;

    @Column(name = "writingTips", columnDefinition = "TEXT")
    private String writingTips;

    @Column(name = "skillHighlightTips", columnDefinition = "TEXT")
    private String skillHighlightTips;

    @Column(name = "targetRole", length = 150)
    private String targetRole;

    @Column(name = "matchPercentage")
    private Integer matchPercentage;

    @Column(name = "jobTitle", length = 200)
    private String jobTitle;

    @Lob
    @Column(name = "jobDescription", columnDefinition = "LONGTEXT")
    private String jobDescription;

    @Column(name = "matchingSkills", columnDefinition = "TEXT")
    private String matchingSkills;

    @Column(name = "missingSkills", columnDefinition = "TEXT")
    private String missingSkills;

    @Column(name = "matchSuggestions", columnDefinition = "TEXT")
    private String matchSuggestions;

    @Column(name = "matchSummary", columnDefinition = "TEXT")
    private String matchSummary;

    @Column(name = "aiModelUsed", length = 80)
    private String aiModelUsed;

    @Column(name = "createdAt", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updatedAt", nullable = false)
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        LocalDateTime now = LocalDateTime.now();
        this.createdAt = now;
        this.updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getFilename() {
        return filename;
    }

    public void setFilename(String filename) {
        this.filename = filename;
    }

    public String getExtractedText() {
        return extractedText;
    }

    public void setExtractedText(String extractedText) {
        this.extractedText = extractedText;
    }

    public Integer getResumeScore() {
        return resumeScore;
    }

    public void setResumeScore(Integer resumeScore) {
        this.resumeScore = resumeScore;
    }

    public String getProfessionalSummary() {
        return professionalSummary;
    }

    public void setProfessionalSummary(String professionalSummary) {
        this.professionalSummary = professionalSummary;
    }

    public String getTechnicalSkills() {
        return technicalSkills;
    }

    public void setTechnicalSkills(String technicalSkills) {
        this.technicalSkills = technicalSkills;
    }

    public String getSoftSkills() {
        return softSkills;
    }

    public void setSoftSkills(String softSkills) {
        this.softSkills = softSkills;
    }

    public String getEducationDetails() {
        return educationDetails;
    }

    public void setEducationDetails(String educationDetails) {
        this.educationDetails = educationDetails;
    }

    public String getExperienceAnalysis() {
        return experienceAnalysis;
    }

    public void setExperienceAnalysis(String experienceAnalysis) {
        this.experienceAnalysis = experienceAnalysis;
    }

    public String getStrengths() {
        return strengths;
    }

    public void setStrengths(String strengths) {
        this.strengths = strengths;
    }

    public String getWeaknesses() {
        return weaknesses;
    }

    public void setWeaknesses(String weaknesses) {
        this.weaknesses = weaknesses;
    }

    public String getMissingInformation() {
        return missingInformation;
    }

    public void setMissingInformation(String missingInformation) {
        this.missingInformation = missingInformation;
    }

    public String getSuggestions() {
        return suggestions;
    }

    public void setSuggestions(String suggestions) {
        this.suggestions = suggestions;
    }

    public String getImprovedSummary() {
        return improvedSummary;
    }

    public void setImprovedSummary(String improvedSummary) {
        this.improvedSummary = improvedSummary;
    }

    public String getImprovedProjects() {
        return improvedProjects;
    }

    public void setImprovedProjects(String improvedProjects) {
        this.improvedProjects = improvedProjects;
    }

    public String getWritingTips() {
        return writingTips;
    }

    public void setWritingTips(String writingTips) {
        this.writingTips = writingTips;
    }

    public String getSkillHighlightTips() {
        return skillHighlightTips;
    }

    public void setSkillHighlightTips(String skillHighlightTips) {
        this.skillHighlightTips = skillHighlightTips;
    }

    public String getTargetRole() {
        return targetRole;
    }

    public void setTargetRole(String targetRole) {
        this.targetRole = targetRole;
    }

    public Integer getMatchPercentage() {
        return matchPercentage;
    }

    public void setMatchPercentage(Integer matchPercentage) {
        this.matchPercentage = matchPercentage;
    }

    public String getJobTitle() {
        return jobTitle;
    }

    public void setJobTitle(String jobTitle) {
        this.jobTitle = jobTitle;
    }

    public String getJobDescription() {
        return jobDescription;
    }

    public void setJobDescription(String jobDescription) {
        this.jobDescription = jobDescription;
    }

    public String getMatchingSkills() {
        return matchingSkills;
    }

    public void setMatchingSkills(String matchingSkills) {
        this.matchingSkills = matchingSkills;
    }

    public String getMissingSkills() {
        return missingSkills;
    }

    public void setMissingSkills(String missingSkills) {
        this.missingSkills = missingSkills;
    }

    public String getMatchSuggestions() {
        return matchSuggestions;
    }

    public void setMatchSuggestions(String matchSuggestions) {
        this.matchSuggestions = matchSuggestions;
    }

    public String getMatchSummary() {
        return matchSummary;
    }

    public void setMatchSummary(String matchSummary) {
        this.matchSummary = matchSummary;
    }

    public String getAiModelUsed() {
        return aiModelUsed;
    }

    public void setAiModelUsed(String aiModelUsed) {
        this.aiModelUsed = aiModelUsed;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
}
