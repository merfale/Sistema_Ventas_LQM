package com.panaderia.migueltio.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * DTO que recibe la estructura completa de la venta desde el frontend (PM-29)
 * Contiene la cabecera (fecha, cliente) y el array de detalles.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class VentaRequestDTO {

    private String fecha;

    private String cliente;

    @NotEmpty(message = "La venta debe contener al menos un detalle de producto")
    @Valid
    private List<VentaDetalleRequestDTO> detalles;
}
