package com.panaderia.migueltio.service;

import com.panaderia.migueltio.dto.VentaDetalleRequestDTO;
import com.panaderia.migueltio.dto.VentaDetalleResponseDTO;
import com.panaderia.migueltio.dto.VentaRequestDTO;
import com.panaderia.migueltio.dto.VentaResponseDTO;
import com.panaderia.migueltio.entity.Producto;
import com.panaderia.migueltio.entity.Venta;
import com.panaderia.migueltio.entity.VentaDetalle;
import com.panaderia.migueltio.repository.ProductoRepository;
import com.panaderia.migueltio.repository.VentaRepository;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

/**
 * Servicio de negocio para la gestión de Ventas (PM-31)
 */
@Service
public class VentaService {

    private final VentaRepository ventaRepository;
    private final ProductoRepository productoRepository;

    public VentaService(VentaRepository ventaRepository, ProductoRepository productoRepository) {
        this.ventaRepository = ventaRepository;
        this.productoRepository = productoRepository;
    }

    /**
     * Registra una venta completa con su cabecera y lista de detalles (PM-31).
     * La anotación @Transactional garantiza atomicidad: si ocurre un fallo
     * en cualquier detalle o en la validación de stock, la transacción hace rollback
     * completo y no se persiste la cabecera.
     */
    @Transactional
    public VentaResponseDTO registrarVenta(VentaRequestDTO request) {
        if (request.getDetalles() == null || request.getDetalles().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La venta debe contener al menos un detalle");
        }

        // Validación de stock previa: no se modifica nada hasta confirmar que hay inventario para todos los ítems
        validarStockDisponible(request.getDetalles());

        LocalDateTime fechaVenta = parseFecha(request.getFecha());
        String cliente = (request.getCliente() != null && !request.getCliente().isBlank())
                ? request.getCliente().trim()
                : "Público General";

        Venta venta = Venta.builder()
                .fecha(fechaVenta)
                .cliente(cliente)
                .total(BigDecimal.ZERO)
                .detalles(new ArrayList<>())
                .build();

        BigDecimal totalVenta = BigDecimal.ZERO;

        for (VentaDetalleRequestDTO detDTO : request.getDetalles()) {
            Producto producto = productoRepository.findById(detDTO.getProductoId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                            "Producto no encontrado con ID: " + detDTO.getProductoId()));

            // Validación de stock
            if (producto.getStockActual() < detDTO.getCantidad()) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "Stock insuficiente para '" + producto.getNombre() +
                        "'. Disponible: " + producto.getStockActual() +
                        ", Solicitado: " + detDTO.getCantidad());
            }

            // Descontar stock
            producto.setStockActual(producto.getStockActual() - detDTO.getCantidad());
            productoRepository.save(producto);

            // Determinar precio unitario (si viene en el request se usa, de lo contrario se toma el del producto)
            BigDecimal precioUnitario = (detDTO.getPrecioUnitario() != null && detDTO.getPrecioUnitario().compareTo(BigDecimal.ZERO) > 0)
                    ? detDTO.getPrecioUnitario()
                    : producto.getPrecio();

            BigDecimal subtotal = precioUnitario.multiply(BigDecimal.valueOf(detDTO.getCantidad()));
            totalVenta = totalVenta.add(subtotal);

            VentaDetalle detalle = VentaDetalle.builder()
                    .producto(producto)
                    .cantidad(detDTO.getCantidad())
                    .precioUnitario(precioUnitario)
                    .subtotal(subtotal)
                    .build();

            venta.agregarDetalle(detalle);
        }

        venta.setTotal(totalVenta);
        Venta ventaGuardada = ventaRepository.save(venta);

        return mapearADTO(ventaGuardada);
    }

    /**
     * Recorre los ítems de la venta y verifica que stock_actual >= cantidad solicitada.
     * Si un mismo producto aparece en varios ítems, sus cantidades se acumulan antes de comparar.
     * Si no hay inventario suficiente lanza HTTP 400, lo que provoca el rollback de la transacción.
     */
    private void validarStockDisponible(List<VentaDetalleRequestDTO> detalles) {
        Map<Long, Integer> solicitadoPorProducto = new HashMap<>();

        for (VentaDetalleRequestDTO detDTO : detalles) {
            Long productoId = detDTO.getProductoId();

            Integer stockActual = productoRepository.findStockActualById(productoId)
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                            "Producto no encontrado con ID: " + productoId));

            int cantidadSolicitada = solicitadoPorProducto.merge(productoId, detDTO.getCantidad(), Integer::sum);

            if (stockActual < cantidadSolicitada) {
                String nombre = productoRepository.findById(productoId)
                        .map(Producto::getNombre)
                        .orElse("ID " + productoId);
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "Stock insuficiente para '" + nombre +
                        "'. Disponible: " + stockActual +
                        ", Solicitado: " + cantidadSolicitada);
            }
        }
    }

    @Transactional(readOnly = true)
    public List<VentaResponseDTO> listarVentas() {
        return ventaRepository.findAllByOrderByFechaDesc().stream()
                .map(this::mapearADTO)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public VentaResponseDTO obtenerVentaPorId(Long id) {
        Venta venta = ventaRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Venta no encontrada con ID: " + id));
        return mapearADTO(venta);
    }

    private LocalDateTime parseFecha(String fechaStr) {
        if (fechaStr == null || fechaStr.isBlank()) {
            return LocalDateTime.now();
        }
        try {
            // Manejar formato ISO-8601 con zona horaria (ej: 2026-10-11T05:07:30.123Z)
            Instant instant = Instant.parse(fechaStr);
            return LocalDateTime.ofInstant(instant, ZoneId.systemDefault());
        } catch (Exception e) {
            try {
                return LocalDateTime.parse(fechaStr);
            } catch (Exception ex) {
                return LocalDateTime.now();
            }
        }
    }

    private VentaResponseDTO mapearADTO(Venta venta) {
        List<VentaDetalleResponseDTO> detallesDTO = venta.getDetalles().stream()
                .map(d -> VentaDetalleResponseDTO.builder()
                        .id(d.getId())
                        .productoId(d.getProducto().getId())
                        .productoNombre(d.getProducto().getNombre())
                        .cantidad(d.getCantidad())
                        .precioUnitario(d.getPrecioUnitario())
                        .subtotal(d.getSubtotal())
                        .build())
                .collect(Collectors.toList());

        return VentaResponseDTO.builder()
                .id(venta.getId())
                .fecha(venta.getFecha())
                .cliente(venta.getCliente())
                .total(venta.getTotal())
                .detalles(detallesDTO)
                .build();
    }
}
