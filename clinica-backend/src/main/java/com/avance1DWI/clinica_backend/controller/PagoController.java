package com.avance1DWI.clinica_backend.controller;

import com.avance1DWI.clinica_backend.dto.PagoRequest;
import com.avance1DWI.clinica_backend.dto.PagoResponse;
import com.avance1DWI.clinica_backend.service.PagoService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/pagos")
public class PagoController {

    private final PagoService pagoService;

    public PagoController(PagoService pagoService) {
        this.pagoService = pagoService;
    }

    @GetMapping("/mios")
    public ResponseEntity<List<PagoResponse>> listarMios(Authentication authentication) {
        return ResponseEntity.ok(pagoService.listarMios(authentication.getName()));
    }

    @PostMapping("/{id}/pagar")
    public ResponseEntity<PagoResponse> pagar(Authentication authentication,
                                              @PathVariable Long id,
                                              @Valid @RequestBody PagoRequest request) {
        return ResponseEntity.ok(
                pagoService.registrarPago(id, request.getMetodo(), authentication.getName()));
    }
}