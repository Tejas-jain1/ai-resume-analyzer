package com.airesume.analyzer.service;

import com.airesume.analyzer.config.AppProperties;
import com.airesume.analyzer.dto.UploadResponse;
import com.airesume.analyzer.exception.BadRequestException;
import com.airesume.analyzer.exception.PdfProcessingException;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.encryption.InvalidPasswordException;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Paths;
import java.util.Locale;
import java.util.Set;

/**
 * Validates uploaded PDF resumes in memory and extracts text using Apache PDFBox.
 * Does not persist uploaded PDF files to disk.
 */
@Service
public class PdfExtractorService {

    private static final int MIN_EXTRACTED_CHARS = 30;
    private static final int PREVIEW_MAX_CHARS = 800;
    private static final Set<String> ALLOWED_CONTENT_TYPES = Set.of(
            "application/pdf",
            "application/x-pdf",
            "application/octet-stream"
    );

    private final AppProperties appProperties;

    public PdfExtractorService(AppProperties appProperties) {
        this.appProperties = appProperties;
    }

    /**
     * Validates the uploaded MultipartFile as a non-empty PDF within size limits and extracts its text.
     */
    public UploadResponse extractTextFromPdf(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Please select a non-empty PDF file to upload.");
        }

        long maxBytes = appProperties.getUpload().getMaxSizeBytes();
        if (file.getSize() > maxBytes) {
            throw new BadRequestException(
                    "File size exceeds the maximum limit of " + appProperties.getUpload().getMaxSizeMb() + " MB."
            );
        }

        String sanitizedFilename = sanitizeFilename(file.getOriginalFilename());
        if (!sanitizedFilename.toLowerCase(Locale.ROOT).endsWith(".pdf")) {
            throw new BadRequestException("Only PDF (.pdf) files are supported.");
        }

        String contentType = file.getContentType();
        if (contentType != null && !contentType.isBlank()) {
            String normalizedType = contentType.split(";")[0].trim().toLowerCase(Locale.ROOT);
            if (!ALLOWED_CONTENT_TYPES.contains(normalizedType)) {
                throw new BadRequestException("Invalid file content type '" + normalizedType + "'. Please upload a valid PDF.");
            }
        }

        byte[] pdfBytes;
        try {
            pdfBytes = file.getBytes();
        } catch (IOException ex) {
            throw new PdfProcessingException("Failed to read uploaded PDF bytes.", ex);
        }

        if (!hasPdfMagicSignature(pdfBytes)) {
            throw new BadRequestException("The uploaded file does not have a valid PDF signature (%PDF-).");
        }

        try (PDDocument document = Loader.loadPDF(pdfBytes)) {
            if (document.isEncrypted()) {
                throw new PdfProcessingException(
                        "This PDF is encrypted or password-protected. Please upload an unlocked PDF."
                );
            }

            int pageCount = document.getNumberOfPages();
            if (pageCount <= 0) {
                throw new PdfProcessingException("The uploaded PDF contains zero pages.");
            }

            PDFTextStripper stripper = new PDFTextStripper();
            stripper.setSortByPosition(true);
            String rawText = stripper.getText(document);
            String normalizedText = normalizeText(rawText);

            if (normalizedText.replaceAll("\\s+", "").length() < MIN_EXTRACTED_CHARS) {
                throw new PdfProcessingException(
                        "No readable text was found in this PDF. It may be blank or a scanned image-only PDF without embedded text."
                );
            }

            int wordCount = normalizedText.trim().split("\\s+").length;
            int charCount = normalizedText.length();
            String preview = normalizedText.length() > PREVIEW_MAX_CHARS
                    ? normalizedText.substring(0, PREVIEW_MAX_CHARS) + "..."
                    : normalizedText;

            return new UploadResponse(
                    sanitizedFilename,
                    file.getSize(),
                    pageCount,
                    wordCount,
                    charCount,
                    normalizedText,
                    preview
            );
        } catch (InvalidPasswordException ex) {
            throw new PdfProcessingException(
                    "This PDF requires a password to open. Please upload an unprotected PDF.", ex
            );
        } catch (PdfProcessingException ex) {
            throw ex;
        } catch (IOException ex) {
            throw new PdfProcessingException(
                    "Could not parse the PDF document. The file may be corrupted or malformed.", ex
            );
        }
    }

    private String sanitizeFilename(String originalFilename) {
        if (originalFilename == null || originalFilename.isBlank()) {
            throw new BadRequestException("Uploaded filename is missing.");
        }
        String baseName = Paths.get(originalFilename).getFileName().toString().trim();
        return baseName.isEmpty() ? "resume.pdf" : baseName;
    }

    private boolean hasPdfMagicSignature(byte[] bytes) {
        if (bytes == null || bytes.length < 5) {
            return false;
        }
        String header = new String(bytes, 0, Math.min(bytes.length, 16), StandardCharsets.US_ASCII);
        return header.startsWith("%PDF-");
    }

    private String normalizeText(String rawText) {
        if (rawText == null) {
            return "";
        }
        return rawText
                .replace("\r\n", "\n")
                .replace("\r", "\n")
                .replaceAll("[ \\t\\x0B\\f]+", " ")
                .replaceAll(" *\\n *", "\n")
                .replaceAll("\\n{3,}", "\n\n")
                .trim();
    }
}
