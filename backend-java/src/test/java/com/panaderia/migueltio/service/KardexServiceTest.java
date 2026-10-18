package com.panaderia.migueltio.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.panaderia.migueltio.entity.Categoria;
import com.panaderia.migueltio.entity.MovimientoKardex;
import com.panaderia.migueltio.entity.MovimientoKardex.TipoMovimiento;
import com.panaderia.migueltio.entity.Producto;
import com.panaderia.migueltio.repository.MovimientoKardexRepository;
import com.panaderia.migueltio.repository.ProductoRepository;
import java.math.BigDecimal;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.server.ResponseStatusException;

/**
 * Pruebas unitarias del costeo por Costo Promedio Ponderado (no requieren base de datos).
 */
@ExtendWith(MockitoExtension.class)
class KardexServiceTest {

    @Mock
    private ProductoRepository productoRepository;

    @Mock
    private MovimientoKardexRepository movimientoRepository;

    @InjectMocks
    private KardexService kardexService;

    private Producto producto(int stock, String costo) {
        return Producto.builder()
                .id(1L)
                .nombre("Harina")
                .precio(new BigDecimal("10.00"))
                .stockActual(stock)
                .costoPromedio(new BigDecimal(costo))
                .categoria(new Categoria(1L))
                .build();
    }

    @Test
    @DisplayName("Costo promedio: 10 u a 5.00 + 20 u a 8.00 = 7.0000")
    void calculaPromedioPonderado() {
        BigDecimal resultado = kardexService.calcularCostoPromedioPonderado(
                10, new BigDecimal("5.00"), 20, new BigDecimal("8.00"));

        // (10*5 + 20*8) / 30 = 210 / 30
        assertThat(resultado).isEqualByComparingTo("7.0000");
        assertThat(resultado.scale()).isEqualTo(KardexService.ESCALA_COSTO);
    }

    @Test
    @DisplayName("Costo promedio: redondea a 4 decimales (HALF_UP)")
    void redondeaACuatroDecimales() {
        BigDecimal resultado = kardexService.calcularCostoPromedioPonderado(
                10, new BigDecimal("3.00"), 5, new BigDecimal("4.00"));

        // (10*3 + 5*4) / 15 = 50 / 15 = 3.3333...
        assertThat(resultado).isEqualByComparingTo("3.3333");
    }

    @Test
    @DisplayName("Costo promedio: sin existencias el costo es el del ingreso")
    void sinStockUsaCostoDelIngreso() {
        BigDecimal resultado = kardexService.calcularCostoPromedioPonderado(
                0, new BigDecimal("99.00"), 10, new BigDecimal("2.50"));

        assertThat(resultado).isEqualByComparingTo("2.5000");
    }

    @Test
    @DisplayName("Costo promedio: costo actual null se trata como 0")
    void costoActualNullSeTrataComoCero() {
        BigDecimal resultado = kardexService.calcularCostoPromedioPonderado(
                10, null, 10, new BigDecimal("4.00"));

        // (10*0 + 10*4) / 20
        assertThat(resultado).isEqualByComparingTo("2.0000");
    }

    @Test
    @DisplayName("Costo promedio: cantidad <= 0 o costo negativo se rechazan con 400")
    void rechazaDatosInvalidos() {
        assertThatThrownBy(() -> kardexService.calcularCostoPromedioPonderado(
                10, new BigDecimal("5.00"), 0, new BigDecimal("8.00")))
                .isInstanceOfSatisfying(ResponseStatusException.class,
                        ex -> assertThat(ex.getStatusCode().value()).isEqualTo(400));

        assertThatThrownBy(() -> kardexService.calcularCostoPromedioPonderado(
                10, new BigDecimal("5.00"), 5, new BigDecimal("-1.00")))
                .isInstanceOfSatisfying(ResponseStatusException.class,
                        ex -> assertThat(ex.getStatusCode().value()).isEqualTo(400));
    }

    @Test
    @DisplayName("registrarIngreso: actualiza costo promedio y suma el stock")
    void registrarIngresoActualizaCostoYStock() {
        Producto existente = producto(10, "5.00");
        when(productoRepository.findById(1L)).thenReturn(Optional.of(existente));
        when(productoRepository.save(any(Producto.class))).thenAnswer(inv -> inv.getArgument(0));

        Producto resultado = kardexService.registrarIngreso(1L, 20, new BigDecimal("8.00"));

        assertThat(resultado.getCostoPromedio()).isEqualByComparingTo("7.0000");
        assertThat(resultado.getStockActual()).isEqualTo(30);
        verify(productoRepository).save(existente);

        // Debe quedar guardado el movimiento de ENTRADA con los saldos resultantes
        ArgumentCaptor<MovimientoKardex> captor = ArgumentCaptor.forClass(MovimientoKardex.class);
        verify(movimientoRepository).save(captor.capture());
        MovimientoKardex movimiento = captor.getValue();
        assertThat(movimiento.getTipo()).isEqualTo(TipoMovimiento.ENTRADA);
        assertThat(movimiento.getProducto()).isSameAs(existente);
        assertThat(movimiento.getCantidad()).isEqualTo(20);
        assertThat(movimiento.getCostoUnitario()).isEqualByComparingTo("8.0000");
        assertThat(movimiento.getCostoTotal()).isEqualByComparingTo("160.0000");
        assertThat(movimiento.getStockAnterior()).isEqualTo(10);
        assertThat(movimiento.getStockResultante()).isEqualTo(30);
        assertThat(movimiento.getCostoPromedioResultante()).isEqualByComparingTo("7.0000");
        assertThat(movimiento.getReferenciaTipo()).isEqualTo("INGRESO");
        assertThat(movimiento.getFecha()).isNotNull();
    }

    @Test
    @DisplayName("registrarIngreso: producto inexistente devuelve 404 y no guarda")
    void registrarIngresoProductoInexistente() {
        when(productoRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> kardexService.registrarIngreso(99L, 5, new BigDecimal("1.00")))
                .isInstanceOfSatisfying(ResponseStatusException.class,
                        ex -> assertThat(ex.getStatusCode().value()).isEqualTo(404));

        verify(productoRepository, never()).save(any());
        verify(movimientoRepository, never()).save(any());
    }

    @Test
    @DisplayName("registrarIngreso: cantidad inválida devuelve 400 y no modifica el producto")
    void registrarIngresoCantidadInvalida() {
        Producto existente = producto(10, "5.00");
        when(productoRepository.findById(1L)).thenReturn(Optional.of(existente));

        assertThatThrownBy(() -> kardexService.registrarIngreso(1L, -3, new BigDecimal("8.00")))
                .isInstanceOfSatisfying(ResponseStatusException.class,
                        ex -> assertThat(ex.getStatusCode().value()).isEqualTo(400));

        assertThat(existente.getStockActual()).isEqualTo(10);
        assertThat(existente.getCostoPromedio()).isEqualByComparingTo("5.00");
        verify(productoRepository, never()).save(any());
        verify(movimientoRepository, never()).save(any());
    }

    @Test
    @DisplayName("obtenerCostoPromedio: devuelve el costo vigente del producto")
    void obtenerCostoPromedio() {
        when(productoRepository.findById(1L)).thenReturn(Optional.of(producto(10, "5.2500")));

        assertThat(kardexService.obtenerCostoPromedio(1L)).isEqualByComparingTo("5.2500");
    }
}
