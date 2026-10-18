package com.panaderia.migueltio.dto;

import java.math.BigDecimal;
import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Respuesta de GET /api/kardex/{idProducto}: encabezado del producto, totales
 * y la lista de movimientos en orden cronológico (más antiguo primero).
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class KardexReporteDTO {

    private Long productoId;
    private String productoNombre;

    /** Existencias actuales del producto. */
    private Integer stockActual;
    /** Costo promedio ponderado vigente. */
    private BigDecimal costoPromedioActual;
    /** stockActual * costoPromedioActual. */
    private BigDecimal valorInventario;

    /** Suma de unidades de todas las entradas del reporte. */
    private Integer totalEntradas;
    /** Suma de unidades de todas las salidas del reporte. */
    private Integer totalSalidas;

    private List<KardexMovimientoDTO> movimientos;
}
