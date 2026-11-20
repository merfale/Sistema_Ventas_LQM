package com.panaderia.migueltio.controller;

import com.panaderia.migueltio.entity.ConfiguracionNegocio;
import com.panaderia.migueltio.repository.ConfiguracionNegocioRepository;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/configuracion")
@CrossOrigin(origins = "*")
public class ConfiguracionController {

    private final ConfiguracionNegocioRepository configuracionRepository;

    public ConfiguracionController(ConfiguracionNegocioRepository configuracionRepository) {
        this.configuracionRepository = configuracionRepository;
    }

    @GetMapping
    public ResponseEntity<ConfiguracionNegocio> obtener() {
        ConfiguracionNegocio config = configuracionRepository.findById(ConfiguracionNegocio.SINGLETON_ID)
                .orElseGet(() -> configuracionRepository.save(ConfiguracionNegocio.porDefecto()));
        return ResponseEntity.ok(config);
    }

    @PutMapping
    public ResponseEntity<ConfiguracionNegocio> actualizar(@Valid @RequestBody ConfiguracionNegocio datos) {
        ConfiguracionNegocio existente = configuracionRepository.findById(ConfiguracionNegocio.SINGLETON_ID)
                .orElseGet(ConfiguracionNegocio::porDefecto);

        existente.setId(ConfiguracionNegocio.SINGLETON_ID);
        existente.setNombreNegocio(datos.getNombreNegocio().trim());
        existente.setRuc(limpiarOpcional(datos.getRuc()));
        existente.setDireccion(limpiarOpcional(datos.getDireccion()));
        existente.setTelefono(limpiarOpcional(datos.getTelefono()));
        existente.setSerieComprobante(datos.getSerieComprobante().trim().toUpperCase());
        existente.setMensajeTicket(limpiarOpcional(datos.getMensajeTicket()));
        existente.setUmbralStockBajo(datos.getUmbralStockBajo());

        return ResponseEntity.ok(configuracionRepository.save(existente));
    }

    private String limpiarOpcional(String valor) {
        return valor == null ? "" : valor.trim();
    }
}
