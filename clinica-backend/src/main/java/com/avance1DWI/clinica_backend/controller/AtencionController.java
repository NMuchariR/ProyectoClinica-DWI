package com.avance1DWI.clinica_backend.controller;

import com.avance1DWI.clinica_backend.dto.AtencionResponse;
import com.avance1DWI.clinica_backend.service.AtencionService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/atenciones")
public class AtencionController {

    private final AtencionService atencionService;

    public AtencionController(AtencionService atencionService) {
        this.atencionService = atencionService;
    }

    @GetMapping("/mias")
    public ResponseEntity<List<AtencionResponse>> listarMias(Authentication authentication) {
        return ResponseEntity.ok(atencionService.listarMias(authentication.getName()));
    }
}