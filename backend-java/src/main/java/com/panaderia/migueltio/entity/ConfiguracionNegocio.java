package com.panaderia.migueltio.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Configuración general del negocio y comprobantes (registro único con id = 1).
 */
@Entity
@Table(name = "configuracion_negocio")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ConfiguracionNegocio {

    public static final Long SINGLETON_ID = 1L;

    @Id
    private Long id;

    @NotBlank(message = "El nombre del negocio es obligatorio")
    @Size(max = 120, message = "El nombre del negocio no puede exceder los 120 caracteres")
    @Column(name = "nombre_negocio", nullable = false, length = 120)
    private String nombreNegocio;

    @Size(max = 20, message = "El RUC no puede exceder los 20 caracteres")
    @Column(length = 20)
    private String ruc;

    @Size(max = 200, message = "La dirección no puede exceder los 200 caracteres")
    @Column(length = 200)
    private String direccion;

    @Size(max = 30, message = "El teléfono no puede exceder los 30 caracteres")
    @Column(length = 30)
    private String telefono;

    @NotBlank(message = "La serie de comprobante es obligatoria")
    @Size(max = 10, message = "La serie no puede exceder los 10 caracteres")
    @Column(name = "serie_comprobante", nullable = false, length = 10)
    private String serieComprobante;

    @Size(max = 200, message = "El mensaje del ticket no puede exceder los 200 caracteres")
    @Column(name = "mensaje_ticket", length = 200)
    private String mensajeTicket;

    @NotNull(message = "El umbral de stock bajo es obligatorio")
    @Min(value = 0, message = "El umbral de stock bajo no puede ser negativo")
    @Column(name = "umbral_stock_bajo", nullable = false)
    private Integer umbralStockBajo;

    public static ConfiguracionNegocio porDefecto() {
        return ConfiguracionNegocio.builder()
                .id(SINGLETON_ID)
                .nombreNegocio("Panadería Miguelito")
                .ruc("")
                .direccion("")
                .telefono("")
                .serieComprobante("B001")
                .mensajeTicket("¡Gracias por su preferencia!")
                .umbralStockBajo(5)
                .build();
    }
}
