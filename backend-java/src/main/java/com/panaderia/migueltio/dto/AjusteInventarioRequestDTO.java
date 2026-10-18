package com.panaderia.migueltio.dto;

import com.panaderia.migueltio.entity.MotivoAjuste;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Request para un ajuste manual de inventario. La cantidad siempre es positiva; el motivo
 * decide si suma (SOBRANTE) o resta (ROBO, MERMA) al stock.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AjusteInventarioRequestDTO {

    @NotNull(message = "El id del producto es obligatorio")
    private Long productoId;

    @NotNull(message = "La cantidad es obligatoria")
    @Min(value = 1, message = "La cantidad del ajuste debe ser mayor a 0")
    private Integer cantidad;

    @NotNull(message = "El motivo es obligatorio (SOBRANTE, ROBO o MERMA)")
    private MotivoAjuste motivo;
}
