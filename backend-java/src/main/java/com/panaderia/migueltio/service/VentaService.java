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
    private final KardexService kardexService;

    public VentaService(VentaRepository ventaRepository,
                        ProductoRepository productoRepository,
                        KardexService kardexService) {
        this.ventaRepository = ventaRepository;
        this.productoRepository = productoRepository;
        this.kardexService = kardexService;
    }

    @Transactional
    public VentaResponseDTO registrarVenta(VentaRequestDTO request) {
        if (request.getDetalles() == null || request.getDetalles().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La venta debe contener al menos un detalle");
        }

        Map<Long, Producto> productosPorId = validarYCargarProductos(request.getDetalles());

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

        // 1) Armar los detalles (aún sin tocar stock)
        for (VentaDetalleRequestDTO detDTO : request.getDetalles()) {
            Producto producto = productosPorId.get(detDTO.getProductoId());

            BigDecimal precioUnitario = (detDTO.getPrecioUnitario() != null && detDTO.getPrecioUnitario().compareTo(BigDecimal.ZERO) > 0)
                    ? detDTO.getPrecioUnitario()
                    : producto.getPrecio();

            BigDecimal subtotal = precioUnitario.multiply(BigDecimal.valueOf(detDTO.getCantidad()));
            totalVenta = totalVenta.add(subtotal);

            venta.agregarDetalle(VentaDetalle.builder()
                    .producto(producto)
                    .cantidad(detDTO.getCantidad())
                    .precioUnitario(precioUnitario)
                    .subtotal(subtotal)
                    .build());
        }

        venta.setTotal(totalVenta);
        Venta ventaGuardada = ventaRepository.save(venta);

        // 2) Registrar cada salida en el Kardex, referenciando la venta ya con ID
        for (VentaDetalleRequestDTO detDTO : request.getDetalles()) {
            kardexService.registrarSalida(
                    detDTO.getProductoId(), detDTO.getCantidad(), "VENTA", ventaGuardada.getId());
        }

        return mapearADTO(ventaGuardada);
    }

    /**
     * Carga cada producto una sola vez y verifica que stock_actual >= cantidad solicitada.
     * Si un mismo producto aparece en varios ítems, sus cantidades se acumulan antes de comparar.
     * Si no hay inventario suficiente lanza HTTP 400, lo que provoca el rollback de la transacción.
     */
    private Map<Long, Producto> validarYCargarProductos(List<VentaDetalleRequestDTO> detalles) {
        Map<Long, Producto> productosPorId = new HashMap<>();
        Map<Long, Integer> solicitadoPorProducto = new HashMap<>();

        for (VentaDetalleRequestDTO detDTO : detalles) {
            Long productoId = detDTO.getProductoId();
            if (productoId == null) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "El ID del producto es obligatorio en cada detalle");
            }
            if (detDTO.getCantidad() == null || detDTO.getCantidad() <= 0) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "La cantidad de cada detalle debe ser mayor a 0");
            }

            Producto producto = productosPorId.computeIfAbsent(productoId, id ->
                    productoRepository.findById(id)
                            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                                    "Producto no encontrado con ID: " + id)));

            if (Boolean.FALSE.equals(producto.getActivo())) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "El producto '" + producto.getNombre() + "' está inactivo y no puede venderse");
            }

            int stockActual = producto.getStockActual() != null ? producto.getStockActual() : 0;
            int cantidadSolicitada = solicitadoPorProducto.merge(productoId, detDTO.getCantidad(), Integer::sum);

            if (stockActual < cantidadSolicitada) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "Stock insuficiente para '" + producto.getNombre() +
                        "'. Disponible: " + stockActual +
                        ", Solicitado: " + cantidadSolicitada);
            }
        }

        return productosPorId;
    }

    @Transactional(readOnly = true)
    public List<VentaResponseDTO> listarVentas() {
        return ventaRepository.findAllByOrderByFechaDesc().stream()
                .map(this::mapearADTO)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public VentaResponseDTO obtenerVentaPorId(Long id) {
        Venta venta = ventaRepository.findWithDetallesById(id)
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
