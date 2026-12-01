package com.avance1DWI.clinica_backend.controller;

import com.avance1DWI.clinica_backend.dto.AnulacionRequest;
import com.avance1DWI.clinica_backend.dto.PagoRequest;
import com.avance1DWI.clinica_backend.dto.PagoResponse;
import com.avance1DWI.clinica_backend.service.PagoService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/pagos")
public class AdminPagoController {

    private final PagoService pagoService;

    public AdminPagoController(PagoService pagoService) {
        this.pagoService = pagoService;
    }

    @GetMapping
    public ResponseEntity<List<PagoResponse>> listar() {
        return ResponseEntity.ok(pagoService.listarTodos());
    }

    @PostMapping("/{id}/registrar")
    public ResponseEntity<PagoResponse> registrar(@PathVariable Long id,
                                                  @Valid @RequestBody PagoRequest request) {
        return ResponseEntity.ok(pagoService.registrarPago(id, request.getMetodo(), null));
    }

    @PutMapping("/{id}/anular")
    public ResponseEntity<PagoResponse> anular(Authentication authentication,
                                               @PathVariable Long id,
                                               @Valid @RequestBody AnulacionRequest request) {
        return ResponseEntity.ok(pagoService.anular(id, request.motivo(), authentication.getName()));
    }
}