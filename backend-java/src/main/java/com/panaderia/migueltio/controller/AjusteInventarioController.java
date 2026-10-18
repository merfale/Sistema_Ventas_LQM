package com.panaderia.migueltio.controller;

import com.panaderia.migueltio.dto.AjusteInventarioRequestDTO;
import com.panaderia.migueltio.dto.AjusteInventarioResponseDTO;
import com.panaderia.migueltio.entity.MovimientoKardex;
import com.panaderia.migueltio.service.KardexService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Controlador REST para los ajustes manuales de inventario (sobrantes, robos, mermas).
 */
@RestController
@RequestMapping("/api/ajustes-inventario")
@CrossOrigin(origins = "*")
public class AjusteInventarioController {

    private final KardexService kardexService;

    public AjusteInventarioController(KardexService kardexService) {
        this.kardexService = kardexService;
    }

    /**
     * Endpoint POST /api/ajustes-inventario
     * Body: { "productoId": 1, "cantidad": 3, "motivo": "MERMA" }
     * SOBRANTE suma stock (AJUSTE_ENTRADA); ROBO y MERMA restan stock (AJUSTE_SALIDA).
     * Responde 201 con el movimiento de Kardex generado, 404 si el producto no existe
     * y 400 si los datos son inválidos o la salida supera el stock disponible.
     */
    @PostMapping
    public ResponseEntity<AjusteInventarioResponseDTO> registrarAjuste(
            @Valid @RequestBody AjusteInventarioRequestDTO request) {
        MovimientoKardex movimiento = kardexService.registrarAjuste(
                request.getProductoId(), request.getCantidad(), request.getMotivo());

        AjusteInventarioResponseDTO respuesta = AjusteInventarioResponseDTO.builder()
                .movimientoId(movimiento.getId())
                .productoId(movimiento.getProducto().getId())
                .productoNombre(movimiento.getProducto().getNombre())
                .tipo(movimiento.getTipo().name())
                .motivo(movimiento.getReferenciaTipo())
                .cantidad(movimiento.getCantidad())
                .stockAnterior(movimiento.getStockAnterior())
                .stockActual(movimiento.getStockResultante())
                .costoUnitario(movimiento.getCostoUnitario())
                .costoTotal(movimiento.getCostoTotal())
                .fecha(movimiento.getFecha())
                .build();

        return ResponseEntity.status(HttpStatus.CREATED).body(respuesta);
    }
}
