package com.avance1DWI.clinica_backend.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record PagoResponse(
        Long id,
        Long reservaId,
        String codigoComprobante,
        String pacienteNombre,
        String pacienteCorreo,
        String servicioNombre,
        String medicoNombre,
        String sede,
        LocalDateTime fechaHoraCita,
        String estadoCita,
        BigDecimal monto,
        String metodo,
        String estado,
        LocalDateTime fechaPago,
        String motivoAnulacion,
        LocalDateTime fechaAnulacion,
        String anuladoPor
) {
}