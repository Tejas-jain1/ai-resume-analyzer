package com.airesume.analyzer;

import com.airesume.analyzer.config.AppProperties;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.security.servlet.UserDetailsServiceAutoConfiguration;
import org.springframework.boot.context.properties.EnableConfigurationProperties;

/**
 * Entry point for the AI Resume Analyzer Spring Boot application.
 */
@SpringBootApplication(exclude = UserDetailsServiceAutoConfiguration.class)
@EnableConfigurationProperties(AppProperties.class)
public class AiResumeAnalyzerApplication {

    public static void main(String[] args) {
        SpringApplication.run(AiResumeAnalyzerApplication.class, args);
    }
}
