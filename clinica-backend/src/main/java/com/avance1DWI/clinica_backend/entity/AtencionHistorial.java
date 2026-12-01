package com.avance1DWI.clinica_backend.entity;

import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "atenciones_historial")
public class AtencionHistorial {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "atencion_id", nullable = false)
    private Atencion atencion;

    @Column(nullable = false, length = 500)
    private String diagnostico;

    @Column(nullable = false, length = 1000)
    private String tratamiento;

    @Column(length = 1000)
    private String receta;

    @Column(length = 500)
    private String observaciones;

    @Column(name = "modificado_por", length = 150)
    private String modificadoPor;

    @Column(name = "fecha_cambio", nullable = false)
    private LocalDateTime fechaCambio;

    protected AtencionHistorial() {
    }

    public AtencionHistorial(Atencion actual, String quien) {
        this.atencion = actual;
        this.diagnostico = actual.getDiagnostico();
        this.tratamiento = actual.getTratamiento();
        this.receta = actual.getReceta();
        this.observaciones = actual.getObservaciones();
        this.modificadoPor = quien;
        this.fechaCambio = LocalDateTime.now();
    }
}