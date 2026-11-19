package com.panaderia.migueltio.controller;

import java.util.LinkedHashMap;
import java.util.Map;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@CrossOrigin(origins = "*")
public class HomeController {

    @GetMapping("/")
    public Map<String, Object> home() {
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("aplicacion", "Panadería Miguelito - Backend Spring Boot");
        response.put("estado", "ONLINE");
        response.put("baseDeDatos", "PostgreSQL (149.56.97.211:5461/panaderia-miguelito-db)");
        
        Map<String, String> endpoints = new LinkedHashMap<>();
        endpoints.put("Listar Categorías", "/api/categorias");
        endpoints.put("Listar Productos", "/api/productos");
        endpoints.put("Gestionar Clientes", "/api/clientes");
        endpoints.put("Crear y Listar Ventas", "/api/ventas");
        response.put("endpointsDisponibles", endpoints);

        return response;
    }
}
