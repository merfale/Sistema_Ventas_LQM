package com.panaderia.migueltio.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Resultado de un ajuste de inventario: el movimiento de Kardex generado y el stock resultante.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AjusteInventarioResponseDTO {

    private Long movimientoId;
    private Long productoId;
    private String productoNombre;

    /** "AJUSTE_ENTRADA" o "AJUSTE_SALIDA". */
    private String tipo;
    /** "SOBRANTE", "ROBO" o "MERMA". */
    private String motivo;

    private Integer cantidad;
    private Integer stockAnterior;
    private Integer stockActual;

    /** Costo promedio vigente con el que se valorizó el ajuste (no cambia con el ajuste). */
    private BigDecimal costoUnitario;
    private BigDecimal costoTotal;
    private LocalDateTime fecha;
}
