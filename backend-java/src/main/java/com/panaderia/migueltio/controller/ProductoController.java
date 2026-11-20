package com.panaderia.migueltio.controller;

import com.panaderia.migueltio.entity.Categoria;
import com.panaderia.migueltio.entity.Producto;
import com.panaderia.migueltio.repository.CategoriaRepository;
import com.panaderia.migueltio.repository.ProductoRepository;
import jakarta.validation.Valid;
import java.math.BigDecimal;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/productos")
@CrossOrigin(origins = "*")
public class ProductoController {

    private final ProductoRepository productoRepository;
    private final CategoriaRepository categoriaRepository;

    public ProductoController(ProductoRepository productoRepository,
                              CategoriaRepository categoriaRepository) {
        this.productoRepository = productoRepository;
        this.categoriaRepository = categoriaRepository;
    }

    @GetMapping
    public List<Producto> listar(@RequestParam(defaultValue = "false") boolean incluirInactivos) {
        return incluirInactivos
                ? productoRepository.findAll()
                : productoRepository.findByActivoTrue();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Producto> obtenerPorId(@PathVariable Long id) {
        return productoRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/categoria/{categoriaId}")
    public List<Producto> listarPorCategoria(@PathVariable Long categoriaId) {
        return productoRepository.findByCategoriaIdAndActivoTrue(categoriaId);
    }

    @PostMapping
    public ResponseEntity<Producto> crear(@Valid @RequestBody Producto producto) {
        Categoria categoria = resolverCategoria(producto.getCategoria());
        producto.setId(null);
        producto.setNombre(producto.getNombre().trim());
        producto.setCategoria(categoria);
        producto.setActivo(true);
        if (producto.getCostoPromedio() == null) {
            producto.setCostoPromedio(BigDecimal.ZERO);
        }
        Producto guardado = productoRepository.save(producto);
        return ResponseEntity.status(HttpStatus.CREATED).body(guardado);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Producto> actualizar(@PathVariable Long id,
                                               @Valid @RequestBody Producto datos) {
        Producto existente = productoRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Producto no encontrado con ID: " + id));

        Categoria categoria = resolverCategoria(datos.getCategoria());

        existente.setNombre(datos.getNombre().trim());
        existente.setPrecio(datos.getPrecio());
        existente.setStockActual(datos.getStockActual());
        existente.setCategoria(categoria);
        // Preservar costoPromedio calculado por el Kardex al editar datos básicos del producto

        Producto actualizado = productoRepository.save(existente);
        return ResponseEntity.ok(actualizado);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminarLogico(@PathVariable Long id) {
        Producto existente = productoRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Producto no encontrado con ID: " + id));
        existente.setActivo(false);
        productoRepository.save(existente);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/{id}/reactivar")
    public ResponseEntity<Producto> reactivar(@PathVariable Long id) {
        Producto existente = productoRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Producto no encontrado con ID: " + id));
        existente.setActivo(true);
        return ResponseEntity.ok(productoRepository.save(existente));
    }

    private Categoria resolverCategoria(Categoria categoriaRef) {
        if (categoriaRef == null || categoriaRef.getId() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "El ID de la categoría es obligatorio");
        }
        return categoriaRepository.findById(categoriaRef.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Categoría no encontrada con ID: " + categoriaRef.getId()));
    }
}
