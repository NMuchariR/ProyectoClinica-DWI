package com.avance1DWI.clinica_backend.service;

import com.avance1DWI.clinica_backend.dto.ReporteResponse;
import com.avance1DWI.clinica_backend.enums.EstadoPago;
import com.avance1DWI.clinica_backend.enums.EstadoReserva;
import com.avance1DWI.clinica_backend.repository.AtencionRepository;
import com.avance1DWI.clinica_backend.repository.PagoRepository;
import com.avance1DWI.clinica_backend.repository.ReservaRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class ReporteService {

    private final ReservaRepository reservaRepository;
    private final AtencionRepository atencionRepository;
    private final PagoRepository pagoRepository;

    public ReporteService(ReservaRepository reservaRepository,
                          AtencionRepository atencionRepository,
                          PagoRepository pagoRepository) {
        this.reservaRepository = reservaRepository;
        this.atencionRepository = atencionRepository;
        this.pagoRepository = pagoRepository;
    }

    @Transactional(readOnly = true)
    public ReporteResponse generarReporte() {
        LocalDateTime ahora = LocalDateTime.now();
        LocalDateTime inicioHoy = LocalDate.now().atStartOfDay();

        return new ReporteResponse(
                reservaRepository.count(),
                reservaRepository.contarPorServicio(),
                reservaRepository.contarPorEstado(),
                reservaRepository.countByEstadoNotAndFechaHoraGreaterThanEqualAndFechaHoraLessThan(
                        EstadoReserva.CANCELADA, inicioHoy, inicioHoy.plusDays(1)),
                reservaRepository.countByEstadoAndFechaHoraBefore(EstadoReserva.PENDIENTE, ahora),
                atencionRepository.count(),
                valor(pagoRepository.sumarMontoPorEstado(EstadoPago.PAGADO)),
                valor(pagoRepository.sumarPorCobrar(EstadoPago.PAGADO,
                        List.of(EstadoReserva.CANCELADA, EstadoReserva.NO_ASISTIO)))
        );
    }

    private BigDecimal valor(BigDecimal monto) {
        return monto == null ? BigDecimal.ZERO : monto;
    }
}