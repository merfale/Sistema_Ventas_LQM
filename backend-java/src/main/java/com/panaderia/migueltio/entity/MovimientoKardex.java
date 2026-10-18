package com.panaderia.migueltio.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Movimiento del Kardex: una fila por cada entrada o salida de inventario.
 */
@Entity
@Table(name = "movimientos_kardex",
        indexes = @Index(name = "idx_kardex_producto_fecha", columnList = "producto_id, fecha"))
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MovimientoKardex {

    /**
     * ENTRADA / SALIDA: compras y ventas. AJUSTE_ENTRADA / AJUSTE_SALIDA: ajustes manuales
     * de inventario (sobrantes, robos, mermas).
     */
    public enum TipoMovimiento {
        ENTRADA, SALIDA, AJUSTE_ENTRADA, AJUSTE_SALIDA;

        /** true si el movimiento suma existencias (ENTRADA o AJUSTE_ENTRADA). */
        public boolean esEntrada() {
            return this == ENTRADA || this == AJUSTE_ENTRADA;
        }
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "producto_id", nullable = false)
    private Producto producto;

    @Column(nullable = false)
    private LocalDateTime fecha;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private TipoMovimiento tipo;

    @Column(nullable = false)
    private Integer cantidad;

    /** Entrada: costo de compra. Salida: costo promedio vigente al momento de salir. */
    @Column(name = "costo_unitario", nullable = false, precision = 12, scale = 4)
    private BigDecimal costoUnitario;

    /** cantidad * costoUnitario */
    @Column(name = "costo_total", nullable = false, precision = 14, scale = 4)
    private BigDecimal costoTotal;

    @Column(name = "stock_anterior", nullable = false)
    private Integer stockAnterior;

    /** Saldo de unidades después del movimiento. */
    @Column(name = "stock_resultante", nullable = false)
    private Integer stockResultante;

    /** Costo promedio ponderado después del movimiento. */
    @Column(name = "costo_promedio_resultante", nullable = false, precision = 12, scale = 4)
    private BigDecimal costoPromedioResultante;

    /** Origen del movimiento: "VENTA", "INGRESO", etc. */
    @Column(name = "referencia_tipo", length = 30)
    private String referenciaTipo;

    /** ID del documento de origen (por ejemplo, el id de la venta). */
    @Column(name = "referencia_id")
    private Long referenciaId;
}