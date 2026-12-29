package com.airesume.analyzer.dto;

/**
 * Response returned after validating a PDF file and extracting text via Apache PDFBox.
 */
public record UploadResponse(
        String filename,
        long fileSizeBytes,
        int pageCount,
        int wordCount,
        int characterCount,
        String extractedText,
        String previewText
) {
}
