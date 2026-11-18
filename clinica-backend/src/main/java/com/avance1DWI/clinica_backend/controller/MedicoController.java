package com.avance1DWI.clinica_backend.controller;

import com.avance1DWI.clinica_backend.dto.MedicoResponse;
import com.avance1DWI.clinica_backend.service.MedicoService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

@RestController
@RequestMapping("/api/medicos")
public class MedicoController {

    private final MedicoService medicoService;

    public MedicoController(MedicoService medicoService) {
        this.medicoService = medicoService;
    }

    @GetMapping
    public ResponseEntity<List<MedicoResponse>> listar() {
        return ResponseEntity.ok(medicoService.listarDisponibles());
    }

    @GetMapping("/disponibles")
    public ResponseEntity<List<MedicoResponse>> disponibles(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fecha,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.TIME) LocalTime hora,
            @RequestParam Long servicioId,
            @RequestParam String sede,
            @RequestParam(required = false) Long excluirReservaId) {
        return ResponseEntity.ok(medicoService.disponiblesParaServicio(
                servicioId, sede, LocalDateTime.of(fecha, hora), excluirReservaId));
    }

    @GetMapping("/horarios-disponibles")
    public ResponseEntity<List<LocalTime>> horariosDisponibles(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fecha,
            @RequestParam Long servicioId,
            @RequestParam String sede,
            @RequestParam(required = false) Long excluirReservaId) {
        return ResponseEntity.ok(medicoService.horariosParaServicio(
                servicioId, sede, fecha, excluirReservaId));
    }
}