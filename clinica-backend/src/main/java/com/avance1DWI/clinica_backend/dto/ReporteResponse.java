package com.avance1DWI.clinica_backend.dto;

import java.math.BigDecimal;
import java.util.List;

public record ReporteResponse(
        long totalReservas,
        List<ConteoResponse> porServicio,
        List<ConteoResponse> porEstado,
        long citasHoy,
        long pendientesPorAtender,
        long atencionesRegistradas,
        BigDecimal recaudado,
        BigDecimal porCobrar
) {
}