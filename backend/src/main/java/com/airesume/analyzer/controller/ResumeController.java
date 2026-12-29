package com.airesume.analyzer.controller;

import com.airesume.analyzer.dto.AnalyzeRequest;
import com.airesume.analyzer.dto.DashboardStatsResponse;
import com.airesume.analyzer.dto.JobMatchResponse;
import com.airesume.analyzer.dto.MatchRequest;
import com.airesume.analyzer.dto.ResumeAnalysisResponse;
import com.airesume.analyzer.dto.ResumeHistoryItemResponse;
import com.airesume.analyzer.dto.UploadResponse;
import com.airesume.analyzer.service.PdfExtractorService;
import com.airesume.analyzer.service.ResumeService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

/**
 * REST Controller exposing PDF upload/extraction, AI resume analysis, job matching, and history endpoints.
 */
@RestController
@RequestMapping("/api/resume")
public class ResumeController {

    private final PdfExtractorService pdfExtractorService;
    private final ResumeService resumeService;

    public ResumeController(PdfExtractorService pdfExtractorService, ResumeService resumeService) {
        this.pdfExtractorService = pdfExtractorService;
        this.resumeService = resumeService;
    }

    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<UploadResponse> uploadPdf(@RequestParam("file") MultipartFile file) {
        UploadResponse response = pdfExtractorService.extractTextFromPdf(file);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/analyze")
    public ResponseEntity<ResumeAnalysisResponse> analyzeResume(@Valid @RequestBody AnalyzeRequest request) {
        ResumeAnalysisResponse response = resumeService.analyzeAndSave(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping("/match")
    public ResponseEntity<JobMatchResponse> matchJobDescription(@Valid @RequestBody MatchRequest request) {
        JobMatchResponse response = resumeService.matchJobDescription(request);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/history")
    public ResponseEntity<List<ResumeHistoryItemResponse>> getHistory() {
        return ResponseEntity.ok(resumeService.getHistory());
    }

    @GetMapping("/dashboard")
    public ResponseEntity<DashboardStatsResponse> getDashboardStats() {
        return ResponseEntity.ok(resumeService.getDashboardStats());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ResumeAnalysisResponse> getAnalysisById(@PathVariable Long id) {
        return ResponseEntity.ok(resumeService.getAnalysisById(id));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deleteAnalysis(@PathVariable Long id) {
        resumeService.deleteAnalysis(id);
        return ResponseEntity.ok(Map.of("message", "Analysis record deleted successfully."));
    }
}
