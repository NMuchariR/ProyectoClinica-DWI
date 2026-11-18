package com.avance1DWI.clinica_backend.dto;

import java.time.LocalDateTime;

public record AtencionResponse(
        Long id,
        Long reservaId,
        String pacienteNombre,
        String pacienteCorreo,
        String servicioNombre,
        String medicoNombre,
        String medicoEspecialidad,
        String sede,
        LocalDateTime fechaHoraCita,
        String diagnostico,
        String tratamiento,
        String receta,
        String observaciones,
        LocalDateTime fechaRegistro
) {
}