package com.avance1DWI.clinica_backend.dto;

import java.time.LocalDateTime;

public record NotificacionResponse(
        Long id,
        String titulo,
        String mensaje,
        boolean leida,
        LocalDateTime fechaCreacion
) {
}