package com.panaderia.migueltio.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class VentaResponseDTO {

    private Long id;
    private LocalDateTime fecha;
    private String cliente;
    private BigDecimal total;
    private List<VentaDetalleResponseDTO> detalles;
}
