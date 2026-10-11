package com.panaderia.migueltio.repository;

import com.panaderia.migueltio.entity.VentaDetalle;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface VentaDetalleRepository extends JpaRepository<VentaDetalle, Long> {

    List<VentaDetalle> findByVentaId(Long ventaId);

    List<VentaDetalle> findByProductoId(Long productoId);
}
