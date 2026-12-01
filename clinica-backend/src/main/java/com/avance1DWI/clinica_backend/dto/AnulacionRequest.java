package com.avance1DWI.clinica_backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record AnulacionRequest(
        @NotBlank(message = "Escribe el motivo de la anulación")
        @Size(max = 255, message = "El motivo no puede pasar de 255 caracteres")
        String motivo
) {
}