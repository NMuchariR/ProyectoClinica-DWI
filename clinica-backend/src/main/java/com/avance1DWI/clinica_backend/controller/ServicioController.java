package com.avance1DWI.clinica_backend.controller;

import com.avance1DWI.clinica_backend.dto.ServicioResponse;
import com.avance1DWI.clinica_backend.exception.ReglaNegocioException;
import com.avance1DWI.clinica_backend.service.ServicioService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/servicios")
public class ServicioController {

    private final ServicioService servicioService;

    public ServicioController(ServicioService servicioService) {
        this.servicioService = servicioService;
    }

    @GetMapping
    public ResponseEntity<List<ServicioResponse>> listar() {
        return ResponseEntity.ok(servicioService.listar());
    }

    @GetMapping("/buscar")
    public ResponseEntity<List<ServicioResponse>> buscarPorNombre(@RequestParam String nombre) {
        if (nombre.isBlank()) {
            throw new ReglaNegocioException("El nombre de búsqueda es obligatorio");
        }
        return ResponseEntity.ok(servicioService.buscarPorNombre(nombre));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ServicioResponse> buscarPorId(@PathVariable Long id) {
        return ResponseEntity.ok(servicioService.buscarPorId(id));
    }
}