package com.airesume.analyzer.dto;

import java.time.LocalDateTime;
import java.util.Map;

/**
 * Standard error response returned by GlobalExceptionHandler.
 */
public record ApiErrorResponse(
        LocalDateTime timestamp,
        int status,
        String error,
        String message,
        String path,
        Map<String, String> fieldErrors
) {
}
