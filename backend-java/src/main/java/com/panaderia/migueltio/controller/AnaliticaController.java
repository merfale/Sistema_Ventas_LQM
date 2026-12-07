package com.panaderia.migueltio.controller;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;

@RestController
@RequestMapping("/api/analitica")
@CrossOrigin(origins = "*")
public class AnaliticaController {

    @Value("${lqm.service.url:http://backend-lqm:8000}")
    private String lqmServiceUrl;

    private final RestTemplate restTemplate = new RestTemplate();

    @GetMapping("/predicciones")
    public ResponseEntity<String> obtenerPrediccionesLQM() {
        String url = lqmServiceUrl + "/api/lqm/predicciones";
        String respuesta = restTemplate.getForObject(url, String.class);
        return ResponseEntity.ok(respuesta);
    }
}
