package com.panaderia.migueltio.service;

import com.panaderia.migueltio.dto.VentaDetalleRequestDTO;
import com.panaderia.migueltio.dto.VentaRequestDTO;
import com.panaderia.migueltio.dto.VentaResponseDTO;
import com.panaderia.migueltio.entity.Categoria;
import com.panaderia.migueltio.entity.Producto;
import com.panaderia.migueltio.repository.CategoriaRepository;
import com.panaderia.migueltio.repository.ProductoRepository;
import com.panaderia.migueltio.repository.VentaRepository;
import java.math.BigDecimal;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@SpringBootTest
class VentaServiceTest {

    @Autowired
    private VentaService ventaService;

    @Autowired
    private VentaRepository ventaRepository;

    @Autowired
    private ProductoRepository productoRepository;

    @Autowired
    private CategoriaRepository categoriaRepository;

    private Producto productoPan;
    private Producto productoTorta;

    @BeforeEach
    void setUp() {
        Categoria cat = categoriaRepository.save(Categoria.builder().nombre("TestCat_" + System.currentTimeMillis()).build());
        productoPan = productoRepository.save(Producto.builder()
                .nombre("Pan Ciabatta")
                .precio(new BigDecimal("1.20"))
                .stockActual(20)
                .categoria(cat)
                .build());

        productoTorta = productoRepository.save(Producto.builder()
                .nombre("Torta Tres Leches")
                .precio(new BigDecimal("35.00"))
                .stockActual(5)
                .categoria(cat)
                .build());
    }

    @Test
    @DisplayName("PM-29, PM-30: Registro exitoso de venta completa y descuento de stock")
    void testRegistrarVentaExito() {
        VentaRequestDTO request = VentaRequestDTO.builder()
                .cliente("Juan Pérez")
                .detalles(List.of(
                        VentaDetalleRequestDTO.builder()
                                .productoId(productoPan.getId())
                                .cantidad(5)
                                .precioUnitario(new BigDecimal("1.20"))
                                .build(),
                        VentaDetalleRequestDTO.builder()
                                .productoId(productoTorta.getId())
                                .cantidad(1)
                                .precioUnitario(new BigDecimal("35.00"))
                                .build()
                ))
                .build();

        VentaResponseDTO respuesta = ventaService.registrarVenta(request);

        assertThat(respuesta.getId()).isNotNull();
        assertThat(respuesta.getCliente()).isEqualTo("Juan Pérez");
        assertThat(respuesta.getTotal()).isEqualByComparingTo(new BigDecimal("41.00")); // (5*1.20) + (1*35) = 6 + 35 = 41
        assertThat(respuesta.getDetalles()).hasSize(2);

        // Verificar que el stock se descontó correctamente
        Producto panActualizado = productoRepository.findById(productoPan.getId()).orElseThrow();
        assertThat(panActualizado.getStockActual()).isEqualTo(15);

        Producto tortaActualizada = productoRepository.findById(productoTorta.getId()).orElseThrow();
        assertThat(tortaActualizada.getStockActual()).isEqualTo(4);
    }

    @Test
    @DisplayName("PM-31: Rollback transaccional si falla un detalle, la cabecera no se guarda y no se altera el stock")
    void testRollbackSiFallaDetalle() {
        long ventasAntes = ventaRepository.count();

        // Solicitamos 2 panes (hay 20) y 99 tortas (solo hay 5) -> Debe fallar en tortas
        VentaRequestDTO requestInvalido = VentaRequestDTO.builder()
                .cliente("Cliente Fallido")
                .detalles(List.of(
                        VentaDetalleRequestDTO.builder()
                                .productoId(productoPan.getId())
                                .cantidad(2)
                                .precioUnitario(new BigDecimal("1.20"))
                                .build(),
                        VentaDetalleRequestDTO.builder()
                                .productoId(productoTorta.getId())
                                .cantidad(99) // Excede el stock
                                .precioUnitario(new BigDecimal("35.00"))
                                .build()
                ))
                .build();

        assertThatThrownBy(() -> ventaService.registrarVenta(requestInvalido))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("Stock insuficiente");

        // PM-31: Verificar que la cabecera NO se guardó
        long ventasDespues = ventaRepository.count();
        assertThat(ventasDespues).isEqualTo(ventasAntes);

        // Verificar que el stock del primer producto NO se descontó (rollback efectivo)
        Producto panSinModificar = productoRepository.findById(productoPan.getId()).orElseThrow();
        assertThat(panSinModificar.getStockActual()).isEqualTo(20);
    }

    @Test
    @DisplayName("Stock: cantidades repetidas del mismo producto se acumulan y se rechazan con 400 si superan el stock")
    void testStockInsuficienteConProductoRepetido() {
        long ventasAntes = ventaRepository.count();

        // Hay 20 panes: 15 + 10 = 25 solicitados en total, aunque cada ítem por separado sí alcanza
        VentaRequestDTO request = VentaRequestDTO.builder()
                .cliente("Cliente Repetido")
                .detalles(List.of(
                        VentaDetalleRequestDTO.builder().productoId(productoPan.getId()).cantidad(15).build(),
                        VentaDetalleRequestDTO.builder().productoId(productoPan.getId()).cantidad(10).build()
                ))
                .build();

        assertThatThrownBy(() -> ventaService.registrarVenta(request))
                .isInstanceOfSatisfying(ResponseStatusException.class, ex -> {
                    assertThat(ex.getStatusCode().value()).isEqualTo(400);
                    assertThat(ex.getReason()).contains("Stock insuficiente", "Pan Ciabatta", "Disponible: 20", "Solicitado: 25");
                });

        assertThat(ventaRepository.count()).isEqualTo(ventasAntes);
        assertThat(productoRepository.findById(productoPan.getId()).orElseThrow().getStockActual()).isEqualTo(20);
    }
}
