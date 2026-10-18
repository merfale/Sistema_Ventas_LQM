package com.panaderia.migueltio.repository;

import com.panaderia.migueltio.entity.MovimientoKardex;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MovimientoKardexRepository extends JpaRepository<MovimientoKardex, Long> {

    List<MovimientoKardex> findByProductoIdOrderByFechaDescIdDesc(Long productoId);

    /**
     * Todos los movimientos de un producto en orden cronológico (ORDER BY fecha ASC, id ASC).
     * El id desempata movimientos con la misma fecha para que el saldo siempre se lea en orden.
     */
    List<MovimientoKardex> findByProductoIdOrderByFechaAscIdAsc(Long productoId);
}