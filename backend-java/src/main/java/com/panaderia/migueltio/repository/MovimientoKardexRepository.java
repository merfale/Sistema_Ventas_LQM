package com.panaderia.migueltio.repository;

import com.panaderia.migueltio.entity.MovimientoKardex;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MovimientoKardexRepository extends JpaRepository<MovimientoKardex, Long> {

    List<MovimientoKardex> findByProductoIdOrderByFechaDescIdDesc(Long productoId);
}