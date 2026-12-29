package com.airesume.analyzer.controller;

import com.airesume.analyzer.dto.SettingsStatusResponse;
import com.airesume.analyzer.dto.SettingsUpdateRequest;
import com.airesume.analyzer.service.SettingsService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * REST Controller for reading non-sensitive runtime status and updating safe AI preferences.
 */
@RestController
@RequestMapping("/api/settings")
public class SettingsController {

    private final SettingsService settingsService;

    public SettingsController(SettingsService settingsService) {
        this.settingsService = settingsService;
    }

    @GetMapping
    public ResponseEntity<SettingsStatusResponse> getSettings() {
        return ResponseEntity.ok(settingsService.getStatus());
    }

    @PutMapping
    public ResponseEntity<SettingsStatusResponse> updateSettings(@Valid @RequestBody SettingsUpdateRequest request) {
        return ResponseEntity.ok(settingsService.updatePreferences(request));
    }
}
