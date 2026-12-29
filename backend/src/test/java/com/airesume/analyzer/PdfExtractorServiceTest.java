package com.airesume.analyzer;

import com.airesume.analyzer.config.AppProperties;
import com.airesume.analyzer.dto.UploadResponse;
import com.airesume.analyzer.exception.BadRequestException;
import com.airesume.analyzer.exception.PdfProcessingException;
import com.airesume.analyzer.service.PdfExtractorService;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.apache.pdfbox.pdmodel.font.Standard14Fonts;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockMultipartFile;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class PdfExtractorServiceTest {

    private PdfExtractorService pdfExtractorService;

    @BeforeEach
    void setUp() {
        AppProperties props = new AppProperties();
        props.getUpload().setMaxSizeMb(5);
        pdfExtractorService = new PdfExtractorService(props);
    }

    @Test
    void extractsTextFromValidResumePdf() throws IOException {
        byte[] pdfBytes = createPdfWithLines(
                "Aarav Sharma - Java Full Stack Developer",
                "Skills: Java 21, Spring Boot, React, MySQL, REST APIs, Docker",
                "Education: B.Tech Computer Science, 2026"
        );
        MockMultipartFile file = new MockMultipartFile(
                "file",
                "aarav-resume.pdf",
                "application/pdf",
                pdfBytes
        );

        UploadResponse response = pdfExtractorService.extractTextFromPdf(file);

        assertThat(response.filename()).isEqualTo("aarav-resume.pdf");
        assertThat(response.pageCount()).isEqualTo(1);
        assertThat(response.wordCount()).isGreaterThan(10);
        assertThat(response.extractedText()).contains("Spring Boot", "MySQL", "Java 21");
    }

    @Test
    void rejectsNonPdfExtension() {
        MockMultipartFile file = new MockMultipartFile(
                "file",
                "resume.txt",
                "text/plain",
                "Java Developer Resume".getBytes(StandardCharsets.UTF_8)
        );

        assertThatThrownBy(() -> pdfExtractorService.extractTextFromPdf(file))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("Only PDF (.pdf) files are supported");
    }

    @Test
    void rejectsSpoofedPdfWithoutMagicSignature() {
        MockMultipartFile file = new MockMultipartFile(
                "file",
                "fake.pdf",
                "application/pdf",
                "This is plain text pretending to be a PDF".getBytes(StandardCharsets.UTF_8)
        );

        assertThatThrownBy(() -> pdfExtractorService.extractTextFromPdf(file))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("valid PDF signature");
    }

    @Test
    void rejectsBlankPdfWithNoExtractableText() throws IOException {
        byte[] blankPdfBytes;
        try (PDDocument doc = new PDDocument(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            doc.addPage(new PDPage());
            doc.save(out);
            blankPdfBytes = out.toByteArray();
        }

        MockMultipartFile file = new MockMultipartFile(
                "file",
                "blank.pdf",
                "application/pdf",
                blankPdfBytes
        );

        assertThatThrownBy(() -> pdfExtractorService.extractTextFromPdf(file))
                .isInstanceOf(PdfProcessingException.class)
                .hasMessageContaining("No readable text was found");
    }

    private byte[] createPdfWithLines(String... lines) throws IOException {
        try (PDDocument doc = new PDDocument(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            PDPage page = new PDPage();
            doc.addPage(page);
            try (PDPageContentStream content = new PDPageContentStream(doc, page)) {
                content.beginText();
                content.setFont(new PDType1Font(Standard14Fonts.FontName.HELVETICA), 11);
                content.newLineAtOffset(50, 740);
                for (String line : lines) {
                    content.showText(line);
                    content.newLineAtOffset(0, -18);
                }
                content.endText();
            }
            doc.save(out);
            return out.toByteArray();
        }
    }
}
