package com.airesume.analyzer.exception;

/**
 * Thrown when a requested resume analysis record does not exist.
 */
public class ResourceNotFoundException extends RuntimeException {
    public ResourceNotFoundException(String message) {
        super(message);
    }
}
