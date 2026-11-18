package com.avance1DWI.clinica_backend.repository;

import com.avance1DWI.clinica_backend.entity.Atencion;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AtencionRepository extends JpaRepository<Atencion, Long> {

    Optional<Atencion> findByReservaId(Long reservaId);

    List<Atencion> findByReservaUsuarioIdOrderByReservaFechaHoraDesc(Long usuarioId);

    List<Atencion> findAllByOrderByReservaFechaHoraDesc();
}