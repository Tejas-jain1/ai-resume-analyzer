package com.airesume.analyzer.exception;

/**
 * Thrown when an uploaded PDF cannot be parsed, is encrypted, or contains no readable text.
 */
public class PdfProcessingException extends RuntimeException {
    public PdfProcessingException(String message) {
        super(message);
    }

    public PdfProcessingException(String message, Throwable cause) {
        super(message, cause);
    }
}
