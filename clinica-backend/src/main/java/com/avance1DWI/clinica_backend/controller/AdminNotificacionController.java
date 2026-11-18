package com.avance1DWI.clinica_backend.controller;

import com.avance1DWI.clinica_backend.dto.AvisoRequest;
import com.avance1DWI.clinica_backend.service.NotificacionService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/admin/notificaciones")
public class AdminNotificacionController {

    private final NotificacionService notificacionService;

    public AdminNotificacionController(NotificacionService notificacionService) {
        this.notificacionService = notificacionService;
    }

    @PostMapping
    public ResponseEntity<Map<String, Integer>> enviarAviso(@Valid @RequestBody AvisoRequest request) {
        return ResponseEntity.status(201).body(Map.of("enviados", notificacionService.enviarAviso(request)));
    }
}