package com.avance1DWI.clinica_backend.controller;

import com.avance1DWI.clinica_backend.dto.AtencionRequest;
import com.avance1DWI.clinica_backend.dto.AtencionResponse;
import com.avance1DWI.clinica_backend.service.AtencionService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/atenciones")
public class AdminAtencionController {

    private final AtencionService atencionService;

    public AdminAtencionController(AtencionService atencionService) {
        this.atencionService = atencionService;
    }

    @GetMapping
    public ResponseEntity<List<AtencionResponse>> listar() {
        return ResponseEntity.ok(atencionService.listarTodas());
    }

    @PostMapping("/reserva/{reservaId}")
    public ResponseEntity<AtencionResponse> registrar(@PathVariable Long reservaId,
                                                      @Valid @RequestBody AtencionRequest request) {
        return ResponseEntity.status(201).body(atencionService.registrar(reservaId, request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<AtencionResponse> actualizar(Authentication authentication,
                                                       @PathVariable Long id,
                                                       @Valid @RequestBody AtencionRequest request) {
        return ResponseEntity.ok(atencionService.actualizar(id, request, authentication.getName()));
    }
}