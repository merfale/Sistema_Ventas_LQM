package com.panaderia.migueltio.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.ColumnDefault;

/**
 * Entidad Producto (PM-17, PM-18)
 * Representa un producto en la panadería con su precio, stock disponible
 * y la categoría asociada mediante una relación @ManyToOne.
 */
@Entity
@Table(name = "productos")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Producto {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "El nombre del producto es obligatorio")
    @Size(max = 150, message = "El nombre no puede exceder los 150 caracteres")
    @Column(nullable = false, length = 150)
    private String nombre;

    @NotNull(message = "El precio es obligatorio")
    @DecimalMin(value = "0.00", message = "El precio no puede ser negativo")
    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal precio;

    @NotNull(message = "El stock actual es obligatorio")
    @Min(value = 0, message = "El stock actual no puede ser negativo")
    @Column(name = "stock_actual", nullable = false)
    private Integer stockActual;

    /**
     * Costo promedio ponderado por unidad (Kardex).
     * Se recalcula en KardexService cada vez que ingresa mercancía; las salidas no lo modifican.
     * El DEFAULT 0 permite que ddl-auto=update agregue la columna a tablas con filas existentes.
     */
    @Builder.Default
    @DecimalMin(value = "0.00", message = "El costo promedio no puede ser negativo")
    @Column(name = "costo_promedio", nullable = false, precision = 12, scale = 4)
    @ColumnDefault("0")
    private BigDecimal costoPromedio = BigDecimal.ZERO;

    /**
     * Eliminación lógica: false oculta el producto del catálogo/POS sin romper ventas ni Kardex históricos.
     */
    @Builder.Default
    @Column(nullable = false)
    @ColumnDefault("true")
    private Boolean activo = true;

    /**
     * Relación @ManyToOne con Categoria (PM-18)
     */
    @NotNull(message = "La categoría es obligatoria")
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "categoria_id", nullable = false)
    private Categoria categoria;
}
