package com.avance1DWI.clinica_backend.repository;

import com.avance1DWI.clinica_backend.entity.Pago;
import com.avance1DWI.clinica_backend.enums.EstadoPago;
import com.avance1DWI.clinica_backend.enums.EstadoReserva;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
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

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT p FROM Pago p WHERE p.id = :id")
    Optional<Pago> buscarPorIdConBloqueo(@Param("id") Long id);

    @Query("SELECT SUM(p.monto) FROM Pago p WHERE p.estado = :estado")
    BigDecimal sumarMontoPorEstado(@Param("estado") EstadoPago estado);

    @Query("SELECT SUM(p.monto) FROM Pago p WHERE p.estado <> :pagado AND p.reserva.estado NOT IN :excluidas")
    BigDecimal sumarPorCobrar(@Param("pagado") EstadoPago pagado,
                              @Param("excluidas") List<EstadoReserva> excluidas);
}