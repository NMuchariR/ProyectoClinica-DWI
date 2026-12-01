package com.avance1DWI.clinica_backend.repository;

import com.avance1DWI.clinica_backend.entity.AtencionHistorial;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AtencionHistorialRepository extends JpaRepository<AtencionHistorial, Long> {
}