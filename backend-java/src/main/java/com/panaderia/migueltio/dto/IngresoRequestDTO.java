package com.panaderia.migueltio.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Request para registrar el ingreso (reabastecimiento) de un producto al almacén.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class IngresoRequestDTO {

    @NotNull(message = "El id del producto es obligatorio")
    private Long productoId;

    @NotNull(message = "La cantidad ingresada es obligatoria")
    @Min(value = 1, message = "La cantidad ingresada debe ser mayor a 0")
    private Integer cantidadIngresada;

    @NotNull(message = "El precio de compra es obligatorio")
    @DecimalMin(value = "0.00", message = "El precio de compra no puede ser negativo")
    @Digits(integer = 8, fraction = 4, message = "El precio de compra admite hasta 4 decimales")
    private BigDecimal precioCompra;
}