package com.panaderia.migueltio.repository;

import com.panaderia.migueltio.entity.Producto;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

/**
 * Repositorio JPA para Producto (PM-19)
 */
@Repository
public interface ProductoRepository extends JpaRepository<Producto, Long> {

    /**
     * Busca todos los productos que pertenecen a una categoría específica.
     */
    List<Producto> findByCategoriaId(Long categoriaId);

    /**
     * Busca productos cuyo nombre contenga la cadena proporcionada (sin distinguir mayúsculas/minúsculas).
     */
    List<Producto> findByNombreContainingIgnoreCase(String nombre);

    /**
     * Busca un producto por su nombre exacto (sin distinguir mayúsculas/minúsculas).
     */
    Optional<Producto> findByNombreIgnoreCase(String nombre);

    /**
     * Encuentra productos con stock actual mayor al valor especificado.
     */
    List<Producto> findByStockActualGreaterThan(Integer stock);
}
