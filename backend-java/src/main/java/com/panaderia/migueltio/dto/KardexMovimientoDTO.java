package com.panaderia.migueltio.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Una fila del reporte del Kardex, ya aplanada en las columnas que pinta el frontend:
 * ENTRADAS | SALIDAS | SALDO. Las columnas de entrada son null en una salida y viceversa;
 * las de saldo siempre vienen llenas (existencias y valor DESPUÉS del movimiento).
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class KardexMovimientoDTO {

    private Long id;
    private LocalDateTime fecha;

    /**
     * "ENTRADA", "SALIDA", "AJUSTE_ENTRADA" o "AJUSTE_SALIDA". Los ajustes se muestran en las columnas
     * de entradas (AJUSTE_ENTRADA) o salidas (AJUSTE_SALIDA); el concepto trae el motivo (MERMA, ROBO...).
     */
    private String tipo;

    /** Texto listo para la columna "Concepto", por ejemplo "VENTA #12" o "INGRESO". */
    private String concepto;
    private String referenciaTipo;
    private Long referenciaId;

    // Columnas de ENTRADAS (null si el movimiento es una salida)
    private Integer entradaCantidad;
    private BigDecimal entradaCostoUnitario;
    private BigDecimal entradaCostoTotal;

    // Columnas de SALIDAS (null si el movimiento es una entrada)
    private Integer salidaCantidad;
    private BigDecimal salidaCostoUnitario;
    private BigDecimal salidaCostoTotal;

    // Columnas de SALDO (después del movimiento)
    private Integer saldoCantidad;
    /** Costo promedio ponderado vigente tras el movimiento. */
    private BigDecimal saldoCostoUnitario;
    /** saldoCantidad * saldoCostoUnitario. */
    private BigDecimal saldoCostoTotal;
}
