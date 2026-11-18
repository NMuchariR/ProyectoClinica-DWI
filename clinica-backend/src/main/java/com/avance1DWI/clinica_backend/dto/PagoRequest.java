package com.avance1DWI.clinica_backend.dto;

import com.avance1DWI.clinica_backend.enums.MetodoPago;
import jakarta.validation.constraints.NotNull;

public class PagoRequest {

    @NotNull(message = "Selecciona un método de pago")
    private MetodoPago metodo;

    public MetodoPago getMetodo() {
        return metodo;
    }

    public void setMetodo(MetodoPago metodo) {
        this.metodo = metodo;
    }
}