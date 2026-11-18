package com.avance1DWI.clinica_backend.controller;

import com.avance1DWI.clinica_backend.dto.NotificacionResponse;
import com.avance1DWI.clinica_backend.service.NotificacionService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/notificaciones")
public class NotificacionController {

    private final NotificacionService notificacionService;

    public NotificacionController(NotificacionService notificacionService) {
        this.notificacionService = notificacionService;
    }

    @GetMapping
    public ResponseEntity<List<NotificacionResponse>> listar(Authentication authentication) {
        return ResponseEntity.ok(notificacionService.listarMias(authentication.getName()));
    }

    @GetMapping("/no-leidas")
    public ResponseEntity<Long> contarNoLeidas(Authentication authentication) {
        return ResponseEntity.ok(notificacionService.contarNoLeidas(authentication.getName()));
    }

    @PutMapping("/{id}/leida")
    public ResponseEntity<NotificacionResponse> marcarLeida(Authentication authentication,
                                                            @PathVariable Long id) {
        return ResponseEntity.ok(notificacionService.marcarLeida(id, authentication.getName()));
    }

    @PutMapping("/leer-todas")
    public ResponseEntity<Integer> marcarTodasLeidas(Authentication authentication) {
        return ResponseEntity.ok(notificacionService.marcarTodasLeidas(authentication.getName()));
    }
}