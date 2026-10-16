package com.panaderia.migueltio.controller;

import com.panaderia.migueltio.dto.IngresoRequestDTO;
import com.panaderia.migueltio.dto.IngresoResponseDTO;
import com.panaderia.migueltio.entity.Producto;
import com.panaderia.migueltio.service.KardexService;
import jakarta.validation.Valid;
import java.time.LocalDateTime;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Controlador REST para el ingreso de compras al almacén.
 */
@RestController
@RequestMapping("/api/ingresos")
@CrossOrigin(origins = "*")
public class IngresoController {

    private final KardexService kardexService;

    public IngresoController(KardexService kardexService) {
        this.kardexService = kardexService;
    }

    /**
     * Endpoint POST /api/ingresos
     * Suma la cantidad comprada al stock_actual del producto, recalcula su costo
     * promedio ponderado y deja el movimiento de ENTRADA en el Kardex.
     */
    @PostMapping
    public ResponseEntity<IngresoResponseDTO> registrarIngreso(@Valid @RequestBody IngresoRequestDTO request) {
        Producto producto = kardexService.registrarIngreso(
                request.getProductoId(),
                request.getCantidadIngresada(),
                request.getPrecioCompra());

        IngresoResponseDTO respuesta = IngresoResponseDTO.builder()
                .productoId(producto.getId())
                .productoNombre(producto.getNombre())
                .cantidadIngresada(request.getCantidadIngresada())
                .precioCompra(request.getPrecioCompra())
                .stockAnterior(producto.getStockActual() - request.getCantidadIngresada())
                .stockActual(producto.getStockActual())
                .costoPromedio(producto.getCostoPromedio())
                .fecha(LocalDateTime.now())
                .build();

        return ResponseEntity.status(HttpStatus.CREATED).body(respuesta);
    }
}