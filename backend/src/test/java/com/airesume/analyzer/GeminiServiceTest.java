package com.airesume.analyzer;

import com.airesume.analyzer.config.AppProperties;
import com.airesume.analyzer.dto.GeminiAnalysisResult;
import com.airesume.analyzer.dto.GeminiMatchResult;
import com.airesume.analyzer.exception.GeminiApiException;
import com.airesume.analyzer.service.GeminiService;
import com.airesume.analyzer.service.SettingsService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.mock;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.header;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.method;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withStatus;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

class GeminiServiceTest {

    @Test
    void parsesStructuredGeminiAnalysisResponse() {
        AppProperties props = new AppProperties();
        props.getGemini().setApiKey("test-key-12345");
        props.getGemini().setModel("gemini-3.5-flash-lite");

        SettingsService settingsService = new SettingsService(props, mock(JdbcTemplate.class));
        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();

        String geminiEnvelope = """
                {
                  "candidates": [
                    {
                      "content": {
                        "parts": [
                          {
                            "text": "{\\"resumeScore\\": 84, \\"professionalSummary\\": \\"Java backend candidate.\\", \\"technicalSkills\\": [\\"Java\\", \\"Spring Boot\\"], \\"softSkills\\": [\\"Communication\\"], \\"educationDetails\\": [\\"B.Tech CSE\\"], \\"experienceAnalysis\\": \\"Solid academic projects.\\", \\"strengths\\": [\\"Clean tech stack\\"], \\"weaknesses\\": [\\"Missing metrics\\"], \\"missingInformation\\": [\\"GitHub URL\\"], \\"suggestions\\": [\\"Add project impact\\"], \\"improvedSummary\\": \\"Entry-level Java developer.\\", \\"improvedProjects\\": [], \\"writingTips\\": [\\"Use action verbs\\"], \\"skillHighlightTips\\": [\\"Group skills by category\\"]}"
                          }
                        ]
                      }
                    }
                  ]
                }
                """;

        server.expect(requestTo("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent"))
                .andExpect(method(HttpMethod.POST))
                .andExpect(header("x-goog-api-key", "test-key-12345"))
                .andRespond(withSuccess(geminiEnvelope, MediaType.APPLICATION_JSON));

        GeminiService service = new GeminiService(builder.build(), props, settingsService, new ObjectMapper());
        GeminiAnalysisResult result = service.analyzeResume("Java Spring Boot developer resume content", "Backend Developer");

        assertThat(result.resumeScore()).isEqualTo(84);
        assertThat(result.technicalSkills()).containsExactly("Java", "Spring Boot");
        server.verify();
    }

    @Test
    void throws503WhenApiKeyMissing() {
        AppProperties props = new AppProperties();
        props.getGemini().setApiKey("");
        SettingsService settingsService = new SettingsService(props, mock(JdbcTemplate.class));
        GeminiService service = new GeminiService(RestClient.builder().build(), props, settingsService, new ObjectMapper());

        assertThatThrownBy(() -> service.analyzeResume("Java Spring Boot developer resume", null))
                .isInstanceOf(GeminiApiException.class)
                .extracting(ex -> ((GeminiApiException) ex).getStatus())
                .isEqualTo(HttpStatus.SERVICE_UNAVAILABLE);
    }

    @Test
    void mapsRateLimit429Cleanly() {
        AppProperties props = new AppProperties();
        props.getGemini().setApiKey("test-key-12345");
        SettingsService settingsService = new SettingsService(props, mock(JdbcTemplate.class));

        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        server.expect(requestTo("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent"))
                .andRespond(withStatus(HttpStatus.TOO_MANY_REQUESTS));

        GeminiService service = new GeminiService(builder.build(), props, settingsService, new ObjectMapper());

        assertThatThrownBy(() -> service.analyzeResume("Java Spring Boot developer resume", null))
                .isInstanceOf(GeminiApiException.class)
                .extracting(ex -> ((GeminiApiException) ex).getStatus())
                .isEqualTo(HttpStatus.TOO_MANY_REQUESTS);
    }

    @Test
    void parsesStructuredMatchResponseWithMarkdownFenceCleanup() {
        AppProperties props = new AppProperties();
        props.getGemini().setApiKey("test-key-12345");
        props.getGemini().setModel("gemini-3.5-flash-lite");

        SettingsService settingsService = new SettingsService(props, mock(JdbcTemplate.class));
        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();

        String geminiEnvelope = """
                {
                  "candidates": [
                    {
                      "content": {
                        "parts": [
                          {
                            "text": "```json\\n{\\"matchPercentage\\": 105, \\"matchSummary\\": \\"Strong backend fit.\\", \\"matchingSkills\\": [\\"Java\\", \\"MySQL\\"], \\"missingSkills\\": [\\"Kubernetes\\"], \\"relevanceSuggestions\\": [\\"Highlight REST endpoints.\\"]}\\n```"
                          }
                        ]
                      }
                    }
                  ]
                }
                """;

        server.expect(requestTo("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent"))
                .andExpect(method(HttpMethod.POST))
                .andRespond(withSuccess(geminiEnvelope, MediaType.APPLICATION_JSON));

        GeminiService service = new GeminiService(builder.build(), props, settingsService, new ObjectMapper());
        GeminiMatchResult result = service.matchJobDescription(
                "Java and MySQL projects",
                "Need Java, MySQL, and Kubernetes",
                "Backend Engineer"
        );

        assertThat(result.matchPercentage()).isEqualTo(100);
        assertThat(result.matchingSkills()).containsExactly("Java", "MySQL");
        assertThat(result.missingSkills()).containsExactly("Kubernetes");
        server.verify();
    }
}
