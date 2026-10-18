package com.panaderia.migueltio.controller;

import com.panaderia.migueltio.dto.KardexReporteDTO;
import com.panaderia.migueltio.service.KardexService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Controlador REST del reporte del Kardex.
 */
@RestController
@RequestMapping("/api/kardex")
@CrossOrigin(origins = "*")
public class KardexController {

    private final KardexService kardexService;

    public KardexController(KardexService kardexService) {
        this.kardexService = kardexService;
    }

    /**
     * Endpoint GET /api/kardex/{idProducto}
     * Devuelve el Kardex del producto: movimientos en orden cronológico, ya separados en
     * columnas de entradas, salidas y saldos. Responde 404 si el producto no existe.
     */
    @GetMapping("/{idProducto}")
    public ResponseEntity<KardexReporteDTO> obtenerKardex(@PathVariable Long idProducto) {
        return ResponseEntity.ok(kardexService.obtenerReporte(idProducto));
    }
}
