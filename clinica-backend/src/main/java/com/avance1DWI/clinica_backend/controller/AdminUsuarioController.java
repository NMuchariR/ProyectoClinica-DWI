package com.avance1DWI.clinica_backend.controller;

import com.avance1DWI.clinica_backend.dto.UsuarioRequest;
import com.avance1DWI.clinica_backend.dto.UsuarioResponse;
import com.avance1DWI.clinica_backend.service.UsuarioService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/usuarios")
public class AdminUsuarioController {

    private final UsuarioService usuarioService;

    public AdminUsuarioController(UsuarioService usuarioService) {
        this.usuarioService = usuarioService;
    }

    @GetMapping
    public ResponseEntity<List<UsuarioResponse>> listar() {
        return ResponseEntity.ok(usuarioService.listarUsuarios());
    }

    @PutMapping("/{id}")
    public ResponseEntity<UsuarioResponse> actualizar(Authentication authentication,
                                                      @PathVariable Long id,
                                                      @Valid @RequestBody UsuarioRequest request) {
        return ResponseEntity.ok(usuarioService.actualizarUsuario(id, request, authentication.getName()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> eliminar(Authentication authentication, @PathVariable Long id) {
        usuarioService.eliminarUsuario(id, authentication.getName());
        return ResponseEntity.ok("Usuario eliminado correctamente");
    }
}