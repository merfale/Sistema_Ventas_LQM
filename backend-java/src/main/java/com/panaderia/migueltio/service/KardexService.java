package com.panaderia.migueltio.service;

import com.panaderia.migueltio.entity.Producto;
import com.panaderia.migueltio.repository.ProductoRepository;
import java.math.BigDecimal;
import java.math.RoundingMode;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import com.panaderia.migueltio.entity.MovimientoKardex;
import com.panaderia.migueltio.entity.MovimientoKardex.TipoMovimiento;
import com.panaderia.migueltio.repository.MovimientoKardexRepository;
import com.panaderia.migueltio.dto.KardexMovimientoDTO;
import com.panaderia.migueltio.dto.KardexReporteDTO;
import com.panaderia.migueltio.entity.MotivoAjuste;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * Servicio del Kardex: estructura de costeo por Costo Promedio Ponderado.
 * Fórmula al ingresar mercancía:
 *   nuevoCosto = (stockActual * costoPromedioActual + cantidadIngreso * costoUnitarioIngreso)
 *                / (stockActual + cantidadIngreso)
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
    private final MovimientoKardexRepository movimientoRepository;

    public KardexService(ProductoRepository productoRepository,
                         MovimientoKardexRepository movimientoRepository) {
        this.productoRepository = productoRepository;
        this.movimientoRepository = movimientoRepository;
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

        BigDecimal nuevoCosto = calcularCostoPromedioPonderado(
                stockAnterior, producto.getCostoPromedio(), cantidad, costoUnitario);

        producto.setCostoPromedio(nuevoCosto);
        producto.setStockActual(stockAnterior + cantidad);
        Producto guardado = productoRepository.save(producto);

        movimientoRepository.save(MovimientoKardex.builder()
                .producto(guardado)
                .fecha(LocalDateTime.now())
                .tipo(TipoMovimiento.ENTRADA)
                .cantidad(cantidad)
                .costoUnitario(costoUnitario.setScale(ESCALA_COSTO, RoundingMode.HALF_UP))
                .costoTotal(costoUnitario.multiply(BigDecimal.valueOf(cantidad))
                        .setScale(ESCALA_COSTO, RoundingMode.HALF_UP))
                .stockAnterior(stockAnterior)
                .stockResultante(guardado.getStockActual())
                .costoPromedioResultante(nuevoCosto)
                .referenciaTipo("INGRESO")
                .build());

        return guardado;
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

    @Transactional
    public Producto registrarSalida(Long productoId, Integer cantidad,
                                    String referenciaTipo, Long referenciaId) {
        Producto producto = productoRepository.findById(productoId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Producto no encontrado con ID: " + productoId));

        if (cantidad == null || cantidad <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "La cantidad de salida debe ser mayor a 0");
        }

        int stockAnterior = producto.getStockActual() != null ? producto.getStockActual() : 0;

        if (stockAnterior < cantidad) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Stock insuficiente para '" + producto.getNombre() +
                            "'. Disponible: " + stockAnterior +
                            ", Solicitado: " + cantidad);
        }

        // La salida valoriza al costo promedio vigente y NO lo modifica
        BigDecimal costoPromedio = producto.getCostoPromedio() != null
                ? producto.getCostoPromedio() : BigDecimal.ZERO;

        producto.setStockActual(stockAnterior - cantidad);
        Producto guardado = productoRepository.save(producto);

        movimientoRepository.save(MovimientoKardex.builder()
                .producto(guardado)
                .fecha(LocalDateTime.now())
                .tipo(TipoMovimiento.SALIDA)
                .cantidad(cantidad)
                .costoUnitario(costoPromedio)
                .costoTotal(costoPromedio.multiply(BigDecimal.valueOf(cantidad))
                        .setScale(ESCALA_COSTO, RoundingMode.HALF_UP))
                .stockAnterior(stockAnterior)
                .stockResultante(guardado.getStockActual())
                .costoPromedioResultante(costoPromedio)
                .referenciaTipo(referenciaTipo)
                .referenciaId(referenciaId)
                .build());

        return guardado;
    }

    /**
     * Ajuste manual de inventario (sobrante, robo, merma): modifica el stock del producto y deja
     * en el Kardex un movimiento AJUSTE_ENTRADA (SOBRANTE) o AJUSTE_SALIDA (ROBO, MERMA).
     * El ajuste se valoriza al costo promedio vigente y NO lo modifica. Las salidas no pueden
     * dejar el stock en negativo. El motivo queda en referenciaTipo del movimiento.
     *
     * @return el movimiento de Kardex generado
     * @throws ResponseStatusException 404 si el producto no existe; 400 si la cantidad o el motivo
     *                                 son inválidos o si no hay stock suficiente para la salida
     */
    @Transactional
    public MovimientoKardex registrarAjuste(Long productoId, Integer cantidad, MotivoAjuste motivo) {
        Producto producto = productoRepository.findById(productoId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Producto no encontrado con ID: " + productoId));

        if (motivo == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El motivo del ajuste es obligatorio");
        }
        if (cantidad == null || cantidad <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "La cantidad del ajuste debe ser mayor a 0");
        }

        TipoMovimiento tipo = motivo.tipoMovimiento();
        int stockAnterior = producto.getStockActual() != null ? producto.getStockActual() : 0;

        if (!tipo.esEntrada() && stockAnterior < cantidad) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Stock insuficiente para '" + producto.getNombre() +
                            "'. Disponible: " + stockAnterior +
                            ", Ajuste solicitado: " + cantidad);
        }

        BigDecimal costoPromedio = producto.getCostoPromedio() != null
                ? producto.getCostoPromedio() : BigDecimal.ZERO;

        producto.setStockActual(tipo.esEntrada() ? stockAnterior + cantidad : stockAnterior - cantidad);
        Producto guardado = productoRepository.save(producto);

        return movimientoRepository.save(MovimientoKardex.builder()
                .producto(guardado)
                .fecha(LocalDateTime.now())
                .tipo(tipo)
                .cantidad(cantidad)
                .costoUnitario(costoPromedio)
                .costoTotal(costoPromedio.multiply(BigDecimal.valueOf(cantidad))
                        .setScale(ESCALA_COSTO, RoundingMode.HALF_UP))
                .stockAnterior(stockAnterior)
                .stockResultante(guardado.getStockActual())
                .costoPromedioResultante(costoPromedio)
                .referenciaTipo(motivo.name())
                .build());
    }

    @Transactional(readOnly = true)
    public List<MovimientoKardex> listarMovimientos(Long productoId) {
        return movimientoRepository.findByProductoIdOrderByFechaDescIdDesc(productoId);
    }

    /**
     * Arma el reporte del Kardex de un producto para el frontend: movimientos en orden
     * cronológico (fecha ASC) aplanados en columnas de entradas, salidas y saldos.
     *
     * @throws ResponseStatusException 404 si el producto no existe
     */
    @Transactional(readOnly = true)
    public KardexReporteDTO obtenerReporte(Long productoId) {
        Producto producto = productoRepository.findById(productoId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Producto no encontrado con ID: " + productoId));

        List<MovimientoKardex> movimientos =
                movimientoRepository.findByProductoIdOrderByFechaAscIdAsc(productoId);

        List<KardexMovimientoDTO> filas = new ArrayList<>();
        int totalEntradas = 0;
        int totalSalidas = 0;

        for (MovimientoKardex m : movimientos) {
            boolean esEntrada = m.getTipo().esEntrada();
            if (esEntrada) {
                totalEntradas += m.getCantidad();
            } else {
                totalSalidas += m.getCantidad();
            }

            BigDecimal saldoCostoTotal = m.getCostoPromedioResultante()
                    .multiply(BigDecimal.valueOf(m.getStockResultante()))
                    .setScale(ESCALA_COSTO, RoundingMode.HALF_UP);

            filas.add(KardexMovimientoDTO.builder()
                    .id(m.getId())
                    .fecha(m.getFecha())
                    .tipo(m.getTipo().name())
                    .concepto(armarConcepto(m))
                    .referenciaTipo(m.getReferenciaTipo())
                    .referenciaId(m.getReferenciaId())
                    .entradaCantidad(esEntrada ? m.getCantidad() : null)
                    .entradaCostoUnitario(esEntrada ? m.getCostoUnitario() : null)
                    .entradaCostoTotal(esEntrada ? m.getCostoTotal() : null)
                    .salidaCantidad(esEntrada ? null : m.getCantidad())
                    .salidaCostoUnitario(esEntrada ? null : m.getCostoUnitario())
                    .salidaCostoTotal(esEntrada ? null : m.getCostoTotal())
                    .saldoCantidad(m.getStockResultante())
                    .saldoCostoUnitario(m.getCostoPromedioResultante())
                    .saldoCostoTotal(saldoCostoTotal)
                    .build());
        }

        int stockActual = producto.getStockActual() != null ? producto.getStockActual() : 0;
        BigDecimal costoActual = producto.getCostoPromedio() != null
                ? producto.getCostoPromedio() : BigDecimal.ZERO;

        return KardexReporteDTO.builder()
                .productoId(producto.getId())
                .productoNombre(producto.getNombre())
                .stockActual(stockActual)
                .costoPromedioActual(costoActual)
                .valorInventario(costoActual.multiply(BigDecimal.valueOf(stockActual))
                        .setScale(ESCALA_COSTO, RoundingMode.HALF_UP))
                .totalEntradas(totalEntradas)
                .totalSalidas(totalSalidas)
                .movimientos(filas)
                .build();
    }

    /** Texto para la columna "Concepto": "VENTA #12", "INGRESO"; si no hay referencia, el tipo. */
    private String armarConcepto(MovimientoKardex m) {
        String base = m.getReferenciaTipo() != null ? m.getReferenciaTipo() : m.getTipo().name();
        return m.getReferenciaId() != null ? base + " #" + m.getReferenciaId() : base;
    }
}
