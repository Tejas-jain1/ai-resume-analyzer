package com.airesume.analyzer;

import com.airesume.analyzer.dto.AnalyzeRequest;
import com.airesume.analyzer.dto.GeminiAnalysisResult;
import com.airesume.analyzer.dto.GeminiMatchResult;
import com.airesume.analyzer.dto.ImprovedProjectSuggestion;
import com.airesume.analyzer.dto.MatchRequest;
import com.airesume.analyzer.service.GeminiService;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.apache.pdfbox.pdmodel.font.Standard14Fonts;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.nullable;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class ResumeControllerIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private GeminiService geminiService;

    @Test
    void fullEndToEndUploadAnalyzeMatchHistoryAndDeleteFlow() throws Exception {
        byte[] pdfBytes;
        try (PDDocument doc = new PDDocument(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            PDPage page = new PDPage();
            doc.addPage(page);
            try (PDPageContentStream cs = new PDPageContentStream(doc, page)) {
                cs.beginText();
                cs.setFont(new PDType1Font(Standard14Fonts.FontName.HELVETICA), 11);
                cs.newLineAtOffset(50, 720);
                cs.showText("Priya Verma - Computer Science Student");
                cs.newLineAtOffset(0, -18);
                cs.showText("Skills: Java, Spring Boot, React, MySQL, Git");
                cs.newLineAtOffset(0, -18);
                cs.showText("Projects: Built REST API with Spring Boot and MySQL");
                cs.endText();
            }
            doc.save(out);
            pdfBytes = out.toByteArray();
        }

        // 1. Valid PDF upload
        MockMultipartFile pdfFile = new MockMultipartFile("file", "priya.pdf", "application/pdf", pdfBytes);
        MvcResult uploadResult = mockMvc.perform(multipart("/api/resume/upload").file(pdfFile))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.filename").value("priya.pdf"))
                .andExpect(jsonPath("$.pageCount").value(1))
                .andReturn();

        JsonNode uploadJson = objectMapper.readTree(uploadResult.getResponse().getContentAsString());
        String extractedText = uploadJson.get("extractedText").asText();
        assertThat(extractedText).contains("Spring Boot", "MySQL");

        // 2. Invalid file rejection
        MockMultipartFile invalidFile = new MockMultipartFile(
                "file", "bad.docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                "bad".getBytes(StandardCharsets.UTF_8)
        );
        mockMvc.perform(multipart("/api/resume/upload").file(invalidFile))
                .andExpect(status().isBadRequest());

        // 3. Analyze & persist
        when(geminiService.analyzeResume(anyString(), nullable(String.class)))
                .thenReturn(new GeminiAnalysisResult(
                        82,
                        "Final-year CS candidate focused on Java and Spring Boot.",
                        List.of("Java", "Spring Boot", "React", "MySQL"),
                        List.of("Problem Solving", "Teamwork"),
                        List.of("B.Tech Computer Science"),
                        "Academic full-stack project experience.",
                        List.of("Clear Java backend stack"),
                        List.of("No unit test metrics listed"),
                        List.of("GitHub portfolio link"),
                        List.of("Add quantifiable latency or accuracy metrics where known"),
                        "Computer Science student experienced in building Java, Spring Boot, and MySQL web applications.",
                        List.of(new ImprovedProjectSuggestion(
                                "REST API Project",
                                "CRUD backend",
                                "Developed a Spring Boot REST service backed by MySQL with structured validation.",
                                "Clarifies architecture and database integration."
                        )),
                        List.of("Start bullets with strong action verbs"),
                        List.of("Group skills into Backend, Frontend, and Databases")
                ));

        AnalyzeRequest analyzeRequest = new AnalyzeRequest("priya.pdf", extractedText, "Java Developer", null, null);
        MvcResult analyzeResult = mockMvc.perform(post("/api/resume/analyze")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(analyzeRequest)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.resumeScore").value(82))
                .andExpect(jsonPath("$.technicalSkills[0]").value("Java"))
                .andReturn();

        long createdId = objectMapper.readTree(analyzeResult.getResponse().getContentAsString()).get("id").asLong();

        // 4. Job Description Matching & DB update
        when(geminiService.matchJobDescription(anyString(), anyString(), nullable(String.class)))
                .thenReturn(new GeminiMatchResult(
                        76,
                        "Strong core Java & SQL alignment; Docker is missing.",
                        List.of("Java", "Spring Boot", "MySQL"),
                        List.of("Docker", "Kubernetes"),
                        List.of("Highlight REST validation and database schema design in your top project.")
                ));

        MatchRequest matchRequest = new MatchRequest(
                createdId,
                null,
                null,
                "Junior Java Engineer",
                "Looking for Java, Spring Boot, MySQL, and Docker experience for backend services."
        );
        mockMvc.perform(post("/api/resume/match")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(matchRequest)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.analysisId").value(createdId))
                .andExpect(jsonPath("$.matchPercentage").value(76));

        // 5. History, Dashboard, and Get by ID
        mockMvc.perform(get("/api/resume/history"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(createdId))
                .andExpect(jsonPath("$[0].matchPercentage").value(76));

        mockMvc.perform(get("/api/resume/dashboard"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalResumesAnalyzed").value(1))
                .andExpect(jsonPath("$.averageResumeScore").value(82.0));

        mockMvc.perform(get("/api/resume/" + createdId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.filename").value("priya.pdf"))
                .andExpect(jsonPath("$.extractedText").doesNotExist());

        // 6. Settings endpoint & secret protection
        mockMvc.perform(get("/api/settings"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.geminiConfigured").value(false))
                .andExpect(jsonPath("$.databaseStatus").value("CONNECTED"));

        mockMvc.perform(put("/api/settings")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"activeModel\":\"gemini-3.5-flash\",\"evaluationStrictness\":\"STRICT\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.activeModel").value("gemini-3.5-flash"))
                .andExpect(jsonPath("$.evaluationStrictness").value("STRICT"));

        // 7. Delete & verify 404
        mockMvc.perform(delete("/api/resume/" + createdId))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/resume/" + createdId))
                .andExpect(status().isNotFound());
    }
}
