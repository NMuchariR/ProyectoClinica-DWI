package com.avance1DWI.clinica_backend.repository;

import com.avance1DWI.clinica_backend.entity.Pago;
import com.avance1DWI.clinica_backend.enums.EstadoPago;
import com.avance1DWI.clinica_backend.enums.EstadoReserva;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

public interface PagoRepository extends JpaRepository<Pago, Long> {

    Optional<Pago> findByReservaId(Long reservaId);

    boolean existsByReservaId(Long reservaId);

    List<Pago> findAllByOrderByReservaFechaHoraDesc();

    List<Pago> findByReservaUsuarioIdOrderByReservaFechaHoraDesc(Long usuarioId);

    @Query("SELECT SUM(p.monto) FROM Pago p WHERE p.estado = :estado")
    BigDecimal sumarMontoPorEstado(@Param("estado") EstadoPago estado);

    @Query("SELECT SUM(p.monto) FROM Pago p WHERE p.estado <> :pagado AND p.reserva.estado <> :cancelada")
    BigDecimal sumarPorCobrar(@Param("pagado") EstadoPago pagado,
                              @Param("cancelada") EstadoReserva cancelada);
}