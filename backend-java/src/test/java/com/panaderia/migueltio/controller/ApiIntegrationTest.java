package com.panaderia.migueltio.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.panaderia.migueltio.entity.Categoria;
import com.panaderia.migueltio.entity.Producto;
import com.panaderia.migueltio.repository.CategoriaRepository;
import com.panaderia.migueltio.repository.ProductoRepository;
import java.math.BigDecimal;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class ApiIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private CategoriaRepository categoriaRepository;

    @Autowired
    private ProductoRepository productoRepository;

    @Test
    @DisplayName("POST /api/categorias rechaza duplicados (case-insensitive) con 409 y mensaje JSON")
    void categoriaDuplicadaDevuelve409() throws Exception {
        String nombreUnico = "CatUnica_" + System.nanoTime();
        String body = "{\"nombre\": \"" + nombreUnico + "\"}";

        mockMvc.perform(post("/api/categorias")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.nombre").value(nombreUnico));

        mockMvc.perform(post("/api/categorias")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nombre\": \"  " + nombreUnico.toLowerCase() + "  \"}"))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.mensaje").exists())
                .andExpect(jsonPath("$.message").exists());
    }

    @Test
    @DisplayName("POST y PUT /api/productos validan categoría y PUT preserva costoPromedio")
    void crearYEditarProductoPreservaCostoPromedio() throws Exception {
        Categoria cat1 = categoriaRepository.save(Categoria.builder().nombre("CatA_" + System.nanoTime()).build());
        Categoria cat2 = categoriaRepository.save(Categoria.builder().nombre("CatB_" + System.nanoTime()).build());

        // Crear producto con categoría inexistente -> 404
        mockMvc.perform(post("/api/productos")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nombre\":\"Test\",\"precio\":2.50,\"stockActual\":10,\"categoria\":{\"id\":999999}}"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.mensaje").exists());

        // Crear producto válido -> 201 con categoría completa
        MvcResult createRes = mockMvc.perform(post("/api/productos")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nombre\":\"  Empanada de Pollo  \",\"precio\":4.50,\"stockActual\":10,\"categoria\":{\"id\":" + cat1.getId() + "}}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.nombre").value("Empanada de Pollo"))
                .andExpect(jsonPath("$.categoria.nombre").value(cat1.getNombre()))
                .andReturn();

        JsonNode created = objectMapper.readTree(createRes.getResponse().getContentAsString());
        long prodId = created.get("id").asLong();

        // Registrar un ingreso para establecer costoPromedio = 2.0000
        mockMvc.perform(post("/api/ingresos")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"productoId\":" + prodId + ",\"cantidadIngresada\":10,\"precioCompra\":2.00}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.stockActual").value(20))
                .andExpect(jsonPath("$.costoPromedio").value(1.0));

        // Editar producto vía PUT -> debe actualizar campos y preservar costoPromedio (1.0000)
        mockMvc.perform(put("/api/productos/" + prodId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nombre\":\"Empanada Especial\",\"precio\":5.00,\"stockActual\":20,\"categoria\":{\"id\":" + cat2.getId() + "}}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nombre").value("Empanada Especial"))
                .andExpect(jsonPath("$.precio").value(5.0))
                .andExpect(jsonPath("$.categoria.id").value(cat2.getId()))
                .andExpect(jsonPath("$.categoria.nombre").value(cat2.getNombre()));

        Producto enBd = productoRepository.findById(prodId).orElseThrow();
        assertThat(enBd.getCostoPromedio()).isEqualByComparingTo(new BigDecimal("1.0000"));

        // Registrar ajuste MERMA y consultar Kardex
        mockMvc.perform(post("/api/ajustes-inventario")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"productoId\":" + prodId + ",\"cantidad\":2,\"motivo\":\"MERMA\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.tipo").value("AJUSTE_SALIDA"))
                .andExpect(jsonPath("$.stockActual").value(18));

        mockMvc.perform(get("/api/kardex/" + prodId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.stockActual").value(18))
                .andExpect(jsonPath("$.totalEntradas").value(10))
                .andExpect(jsonPath("$.totalSalidas").value(2))
                .andExpect(jsonPath("$.movimientos.length()").value(2));
    }

    @Test
    @DisplayName("CRUD /api/clientes: crear, listar, actualizar, evitar documento duplicado (409) y eliminar")
    void crudClientesCompleto() throws Exception {
        String docUnico = "DNI" + System.nanoTime();

        MvcResult createdRes = mockMvc.perform(post("/api/clientes")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nombre\":\"  María López  \",\"documento\":\"" + docUnico + "\",\"telefono\":\"999888777\",\"email\":\"maria@example.com\",\"direccion\":\"Av. Panaderos 123\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.nombre").value("María López"))
                .andExpect(jsonPath("$.documento").value(docUnico))
                .andReturn();

        long clienteId = objectMapper.readTree(createdRes.getResponse().getContentAsString()).get("id").asLong();

        // Documento duplicado -> 409
        mockMvc.perform(post("/api/clientes")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nombre\":\"Otro Cliente\",\"documento\":\"" + docUnico.toLowerCase() + "\"}"))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.mensaje").exists());

        // Actualizar cliente -> 200
        mockMvc.perform(put("/api/clientes/" + clienteId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nombre\":\"María López Quispe\",\"documento\":\"" + docUnico + "\",\"telefono\":\"911222333\",\"email\":\"maria.lopez@example.com\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nombre").value("María López Quispe"))
                .andExpect(jsonPath("$.telefono").value("911222333"));

        // Obtener por ID -> 200
        mockMvc.perform(get("/api/clientes/" + clienteId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nombre").value("María López Quispe"));

        // Eliminar -> 204 y luego 404
        mockMvc.perform(delete("/api/clientes/" + clienteId))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/clientes/" + clienteId))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.mensaje").exists());
    }

    @Test
    @DisplayName("PUT/DELETE /api/categorias y GET/PUT /api/configuracion")
    void categoriasCrudYConfiguracionNegocio() throws Exception {
        String nombre1 = "CatEdit_" + System.nanoTime();
        MvcResult createCat = mockMvc.perform(post("/api/categorias")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nombre\":\"" + nombre1 + "\"}"))
                .andExpect(status().isCreated())
                .andReturn();
        long catId = objectMapper.readTree(createCat.getResponse().getContentAsString()).get("id").asLong();

        // Renombrar categoría -> 200
        String nombreRenombrado = nombre1 + "_Renamed";
        mockMvc.perform(put("/api/categorias/" + catId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nombre\":\"  " + nombreRenombrado + "  \"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nombre").value(nombreRenombrado));

        // Eliminar categoría sin productos -> 204
        mockMvc.perform(delete("/api/categorias/" + catId))
                .andExpect(status().isNoContent());

        // Configuración por defecto y actualización
        mockMvc.perform(get("/api/configuracion"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.serieComprobante").value("B001"));

        mockMvc.perform(put("/api/configuracion")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nombreNegocio\":\"Panadería Miguelito SAC\",\"ruc\":\"20123456789\",\"direccion\":\"Av. Central 100\",\"telefono\":\"987654321\",\"serieComprobante\":\"b002\",\"mensajeTicket\":\"Vuelva pronto\",\"umbralStockBajo\":8}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nombreNegocio").value("Panadería Miguelito SAC"))
                .andExpect(jsonPath("$.serieComprobante").value("B002"))
                .andExpect(jsonPath("$.umbralStockBajo").value(8));
    }

    @Test
    @DisplayName("Eliminación lógica de productos: oculta del listado, impide venta y permite reactivar")
    void eliminacionLogicaYReactivacionDeProducto() throws Exception {
        Categoria cat = categoriaRepository.save(Categoria.builder().nombre("CatSoft_" + System.nanoTime()).build());
        Producto prod = productoRepository.save(Producto.builder()
                .nombre("Pan Soft Delete")
                .precio(new BigDecimal("2.00"))
                .stockActual(15)
                .categoria(cat)
                .build());

        // Desactivar (eliminación lógica)
        mockMvc.perform(delete("/api/productos/" + prod.getId()))
                .andExpect(status().isNoContent());

        // No debe poder venderse mientras está inactivo
        mockMvc.perform(post("/api/ventas")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"detalles\":[{\"productoId\":" + prod.getId() + ",\"cantidad\":1}]}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.mensaje").exists());

        // Reactivar -> vuelve a activo = true
        mockMvc.perform(patch("/api/productos/" + prod.getId() + "/reactivar"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.activo").value(true));
    }
}
