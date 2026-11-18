package com.avance1DWI.clinica_backend.controller;

import com.avance1DWI.clinica_backend.dto.ReservaRequest;
import com.avance1DWI.clinica_backend.dto.ReservaResponse;
import com.avance1DWI.clinica_backend.service.ReservaService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reservas")
public class ReservaController {

    private final ReservaService reservaService;

    public ReservaController(ReservaService reservaService) {
        this.reservaService = reservaService;
    }

    @PostMapping
    public ResponseEntity<ReservaResponse> crear(Authentication authentication,
                                                 @Valid @RequestBody ReservaRequest request) {
        return ResponseEntity.status(201).body(reservaService.crear(authentication.getName(), request));
    }

    @GetMapping("/mis-reservas")
    public ResponseEntity<List<ReservaResponse>> listarMisReservas(Authentication authentication) {
        return ResponseEntity.ok(reservaService.listarMisReservas(authentication.getName()));
    }

    @PutMapping("/{id}/cancelar")
    public ResponseEntity<ReservaResponse> cancelar(Authentication authentication, @PathVariable Long id) {
        return ResponseEntity.ok(reservaService.cancelar(id, authentication.getName(), false));
    }
}