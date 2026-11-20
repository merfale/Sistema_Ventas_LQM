package com.panaderia.migueltio.repository;

import com.panaderia.migueltio.entity.Producto;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

/**
 * Repositorio JPA para Producto (PM-19)
 */
@Repository
public interface ProductoRepository extends JpaRepository<Producto, Long> {

    @Override
    @EntityGraph(attributePaths = "categoria")
    List<Producto> findAll();

    @EntityGraph(attributePaths = "categoria")
    List<Producto> findByActivoTrue();

    @Override
    @EntityGraph(attributePaths = "categoria")
    Optional<Producto> findById(Long id);

    /**
     * Busca todos los productos que pertenecen a una categoría específica.
     */
    @EntityGraph(attributePaths = "categoria")
    List<Producto> findByCategoriaId(Long categoriaId);

    @EntityGraph(attributePaths = "categoria")
    List<Producto> findByCategoriaIdAndActivoTrue(Long categoriaId);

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

    /**
     * Lee únicamente el stock_actual de un producto (sin cargar la entidad completa).
     * Retorna vacío si el producto no existe.
     */
    @Query("SELECT p.stockActual FROM Producto p WHERE p.id = :id")
    Optional<Integer> findStockActualById(@Param("id") Long id);

    boolean existsByCategoriaId(Long categoriaId);
}
