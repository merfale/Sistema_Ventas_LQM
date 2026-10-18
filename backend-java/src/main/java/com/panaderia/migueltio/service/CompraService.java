package com.panaderia.migueltio.service;

import com.panaderia.migueltio.dto.IngresoRequestDTO;
import com.panaderia.migueltio.dto.IngresoResponseDTO;
import com.panaderia.migueltio.entity.Producto;
import java.time.LocalDateTime;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Servicio de compras: registra el ingreso de mercancía al almacén.
 *
 * Cada compra dispara el Kardex (KardexService.registrarIngreso), que en una sola transacción:
 *  1) recalcula el costo promedio ponderado:
 *       ((stock_anterior * costo_anterior) + (cantidad_nueva * costo_nuevo)) / stock_total_nuevo
 *  2) suma la cantidad al stock_actual del producto, y
 *  3) guarda el MovimientoKardex de tipo ENTRADA.
 * Si cualquier paso falla, no se guarda nada.
 */
@Service
public class CompraService {

    private final KardexService kardexService;

    public CompraService(KardexService kardexService) {
        this.kardexService = kardexService;
    }

    @Transactional
    public IngresoResponseDTO registrarCompra(IngresoRequestDTO request) {
        Producto producto = kardexService.registrarIngreso(
                request.getProductoId(),
                request.getCantidadIngresada(),
                request.getPrecioCompra());

        return IngresoResponseDTO.builder()
                .productoId(producto.getId())
                .productoNombre(producto.getNombre())
                .cantidadIngresada(request.getCantidadIngresada())
                .precioCompra(request.getPrecioCompra())
                .stockAnterior(producto.getStockActual() - request.getCantidadIngresada())
                .stockActual(producto.getStockActual())
                .costoPromedio(producto.getCostoPromedio())
                .fecha(LocalDateTime.now())
                .build();
    }
}
