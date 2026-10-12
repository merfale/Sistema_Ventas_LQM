package com.panaderia.migueltio.service;

import com.panaderia.migueltio.entity.Producto;
import com.panaderia.migueltio.repository.ProductoRepository;
import java.math.BigDecimal;
import java.math.RoundingMode;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

/**
 * Servicio del Kardex: estructura de costeo por Costo Promedio Ponderado.
 *
 * Fórmula al ingresar mercancía:
 *   nuevoCosto = (stockActual * costoPromedioActual + cantidadIngreso * costoUnitarioIngreso)
 *                / (stockActual + cantidadIngreso)
 *
 * Reglas:
 *  - Las salidas (ventas) descuentan stock pero NO modifican el costo promedio.
 *  - Si no hay existencias (stock <= 0) el nuevo costo es el costo unitario del ingreso.
 *  - El costo se maneja con 4 decimales y redondeo HALF_UP.
 */
@Service
public class KardexService {

    /** Decimales con los que se guarda el costo promedio (coincide con NUMERIC(12,4)). */
    public static final int ESCALA_COSTO = 4;

    private final ProductoRepository productoRepository;

    public KardexService(ProductoRepository productoRepository) {
        this.productoRepository = productoRepository;
    }

    /**
     * Calcula el nuevo costo promedio ponderado sin persistir nada.
     *
     * @param stockActual           existencias antes del ingreso
     * @param costoPromedioActual   costo promedio vigente (null se trata como 0)
     * @param cantidadIngreso       unidades que ingresan (debe ser > 0)
     * @param costoUnitarioIngreso  costo por unidad de la nueva mercancía (debe ser >= 0)
     * @return nuevo costo promedio con {@value #ESCALA_COSTO} decimales
     */
    public BigDecimal calcularCostoPromedioPonderado(int stockActual, BigDecimal costoPromedioActual,
                                                     int cantidadIngreso, BigDecimal costoUnitarioIngreso) {
        if (cantidadIngreso <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "La cantidad de ingreso debe ser mayor a 0");
        }
        if (costoUnitarioIngreso == null || costoUnitarioIngreso.compareTo(BigDecimal.ZERO) < 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "El costo unitario de ingreso es obligatorio y no puede ser negativo");
        }

        if (stockActual <= 0) {
            return costoUnitarioIngreso.setScale(ESCALA_COSTO, RoundingMode.HALF_UP);
        }

        BigDecimal costoActual = costoPromedioActual != null ? costoPromedioActual : BigDecimal.ZERO;
        BigDecimal valorExistente = costoActual.multiply(BigDecimal.valueOf(stockActual));
        BigDecimal valorIngreso = costoUnitarioIngreso.multiply(BigDecimal.valueOf(cantidadIngreso));
        BigDecimal unidadesTotales = BigDecimal.valueOf((long) stockActual + cantidadIngreso);

        return valorExistente.add(valorIngreso).divide(unidadesTotales, ESCALA_COSTO, RoundingMode.HALF_UP);
    }

    /**
     * Registra el ingreso de mercancía de un producto: recalcula su costo promedio ponderado
     * y suma las unidades al stock_actual, todo en una misma transacción.
     *
     * @throws ResponseStatusException 404 si el producto no existe, 400 si cantidad o costo son inválidos
     */
    @Transactional
    public Producto registrarIngreso(Long productoId, Integer cantidad, BigDecimal costoUnitario) {
        Producto producto = productoRepository.findById(productoId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Producto no encontrado con ID: " + productoId));

        if (cantidad == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La cantidad de ingreso es obligatoria");
        }

        int stockAnterior = producto.getStockActual() != null ? producto.getStockActual() : 0;

        // El costo se calcula con el stock ANTES de sumar el ingreso
        BigDecimal nuevoCosto = calcularCostoPromedioPonderado(
                stockAnterior, producto.getCostoPromedio(), cantidad, costoUnitario);

        producto.setCostoPromedio(nuevoCosto);
        producto.setStockActual(stockAnterior + cantidad);
        return productoRepository.save(producto);
    }

    /**
     * Consulta el costo promedio vigente de un producto.
     */
    @Transactional(readOnly = true)
    public BigDecimal obtenerCostoPromedio(Long productoId) {
        Producto producto = productoRepository.findById(productoId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Producto no encontrado con ID: " + productoId));
        return producto.getCostoPromedio() != null ? producto.getCostoPromedio() : BigDecimal.ZERO;
    }
}
