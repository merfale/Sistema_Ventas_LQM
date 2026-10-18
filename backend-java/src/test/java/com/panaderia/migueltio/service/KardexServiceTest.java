package com.panaderia.migueltio.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.panaderia.migueltio.dto.KardexMovimientoDTO;
import com.panaderia.migueltio.dto.KardexReporteDTO;
import com.panaderia.migueltio.entity.Categoria;
import com.panaderia.migueltio.entity.MotivoAjuste;
import com.panaderia.migueltio.entity.MovimientoKardex;
import com.panaderia.migueltio.entity.MovimientoKardex.TipoMovimiento;
import com.panaderia.migueltio.entity.Producto;
import com.panaderia.migueltio.repository.MovimientoKardexRepository;
import com.panaderia.migueltio.repository.ProductoRepository;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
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

    private MovimientoKardex movimiento(long id, TipoMovimiento tipo, int cantidad, String costoUnitario,
                                        int stockResultante, String costoPromedioResultante,
                                        String referenciaTipo, Long referenciaId) {
        BigDecimal costo = new BigDecimal(costoUnitario);
        return MovimientoKardex.builder()
                .id(id)
                .fecha(LocalDateTime.of(2026, 10, 18, 8, 0).plusMinutes(id))
                .tipo(tipo)
                .cantidad(cantidad)
                .costoUnitario(costo)
                .costoTotal(costo.multiply(BigDecimal.valueOf(cantidad)))
                .stockResultante(stockResultante)
                .costoPromedioResultante(new BigDecimal(costoPromedioResultante))
                .referenciaTipo(referenciaTipo)
                .referenciaId(referenciaId)
                .build();
    }

    @Test
    @DisplayName("obtenerReporte: separa entradas, salidas y saldos, en orden cronológico, con totales")
    void obtenerReporteArmaColumnasYSaldos() {
        // 10 u a 5.00 -> +20 u a 8.00 (promedio 7.00) -> -5 u (VENTA #12) al promedio vigente
        when(productoRepository.findById(1L)).thenReturn(Optional.of(producto(25, "7.0000")));
        when(movimientoRepository.findByProductoIdOrderByFechaAscIdAsc(1L)).thenReturn(List.of(
                movimiento(1, TipoMovimiento.ENTRADA, 10, "5.0000", 10, "5.0000", "INGRESO", null),
                movimiento(2, TipoMovimiento.ENTRADA, 20, "8.0000", 30, "7.0000", "INGRESO", null),
                movimiento(3, TipoMovimiento.SALIDA, 5, "7.0000", 25, "7.0000", "VENTA", 12L)));

        KardexReporteDTO reporte = kardexService.obtenerReporte(1L);

        verify(movimientoRepository).findByProductoIdOrderByFechaAscIdAsc(1L);
        assertThat(reporte.getProductoId()).isEqualTo(1L);
        assertThat(reporte.getProductoNombre()).isEqualTo("Harina");
        assertThat(reporte.getStockActual()).isEqualTo(25);
        assertThat(reporte.getCostoPromedioActual()).isEqualByComparingTo("7.0000");
        assertThat(reporte.getValorInventario()).isEqualByComparingTo("175.0000");
        assertThat(reporte.getTotalEntradas()).isEqualTo(30);
        assertThat(reporte.getTotalSalidas()).isEqualTo(5);
        assertThat(reporte.getMovimientos()).hasSize(3);

        KardexMovimientoDTO primera = reporte.getMovimientos().get(0);
        assertThat(primera.getTipo()).isEqualTo("ENTRADA");
        assertThat(primera.getConcepto()).isEqualTo("INGRESO");
        assertThat(primera.getEntradaCantidad()).isEqualTo(10);
        assertThat(primera.getEntradaCostoUnitario()).isEqualByComparingTo("5.0000");
        assertThat(primera.getEntradaCostoTotal()).isEqualByComparingTo("50.0000");
        assertThat(primera.getSalidaCantidad()).isNull();
        assertThat(primera.getSalidaCostoUnitario()).isNull();
        assertThat(primera.getSalidaCostoTotal()).isNull();
        assertThat(primera.getSaldoCantidad()).isEqualTo(10);
        assertThat(primera.getSaldoCostoUnitario()).isEqualByComparingTo("5.0000");
        assertThat(primera.getSaldoCostoTotal()).isEqualByComparingTo("50.0000");

        KardexMovimientoDTO segunda = reporte.getMovimientos().get(1);
        assertThat(segunda.getSaldoCantidad()).isEqualTo(30);
        assertThat(segunda.getSaldoCostoUnitario()).isEqualByComparingTo("7.0000");
        assertThat(segunda.getSaldoCostoTotal()).isEqualByComparingTo("210.0000");

        KardexMovimientoDTO tercera = reporte.getMovimientos().get(2);
        assertThat(tercera.getTipo()).isEqualTo("SALIDA");
        assertThat(tercera.getConcepto()).isEqualTo("VENTA #12");
        assertThat(tercera.getReferenciaId()).isEqualTo(12L);
        assertThat(tercera.getEntradaCantidad()).isNull();
        assertThat(tercera.getEntradaCostoUnitario()).isNull();
        assertThat(tercera.getEntradaCostoTotal()).isNull();
        assertThat(tercera.getSalidaCantidad()).isEqualTo(5);
        assertThat(tercera.getSalidaCostoUnitario()).isEqualByComparingTo("7.0000");
        assertThat(tercera.getSalidaCostoTotal()).isEqualByComparingTo("35.0000");
        assertThat(tercera.getSaldoCantidad()).isEqualTo(25);
        assertThat(tercera.getSaldoCostoTotal()).isEqualByComparingTo("175.0000");
    }

    @Test
    @DisplayName("obtenerReporte: producto sin movimientos devuelve lista vacía y totales en 0")
    void obtenerReporteSinMovimientos() {
        when(productoRepository.findById(1L)).thenReturn(Optional.of(producto(0, "0.00")));
        when(movimientoRepository.findByProductoIdOrderByFechaAscIdAsc(1L)).thenReturn(List.of());

        KardexReporteDTO reporte = kardexService.obtenerReporte(1L);

        assertThat(reporte.getMovimientos()).isEmpty();
        assertThat(reporte.getTotalEntradas()).isZero();
        assertThat(reporte.getTotalSalidas()).isZero();
        assertThat(reporte.getValorInventario()).isEqualByComparingTo("0");
    }

    @Test
    @DisplayName("obtenerReporte: producto inexistente devuelve 404 y no consulta movimientos")
    void obtenerReporteProductoInexistente() {
        when(productoRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> kardexService.obtenerReporte(99L))
                .isInstanceOfSatisfying(ResponseStatusException.class,
                        ex -> assertThat(ex.getStatusCode().value()).isEqualTo(404));

        verify(movimientoRepository, never()).findByProductoIdOrderByFechaAscIdAsc(any());
    }

    // ---------------------------------------------------------------- Ajustes de inventario

    private void stubGuardadoDeAjuste() {
        when(productoRepository.save(any(Producto.class))).thenAnswer(inv -> inv.getArgument(0));
        when(movimientoRepository.save(any(MovimientoKardex.class))).thenAnswer(inv -> inv.getArgument(0));
    }

    @Test
    @DisplayName("registrarAjuste MERMA: resta stock y genera AJUSTE_SALIDA al costo promedio, sin cambiarlo")
    void ajusteMermaRestaStockYGeneraAjusteSalida() {
        Producto existente = producto(10, "5.00");
        when(productoRepository.findById(1L)).thenReturn(Optional.of(existente));
        stubGuardadoDeAjuste();

        MovimientoKardex mov = kardexService.registrarAjuste(1L, 3, MotivoAjuste.MERMA);

        assertThat(existente.getStockActual()).isEqualTo(7);
        assertThat(existente.getCostoPromedio()).isEqualByComparingTo("5.00");
        verify(productoRepository).save(existente);

        assertThat(mov.getTipo()).isEqualTo(TipoMovimiento.AJUSTE_SALIDA);
        assertThat(mov.getReferenciaTipo()).isEqualTo("MERMA");
        assertThat(mov.getProducto()).isSameAs(existente);
        assertThat(mov.getCantidad()).isEqualTo(3);
        assertThat(mov.getCostoUnitario()).isEqualByComparingTo("5.00");
        assertThat(mov.getCostoTotal()).isEqualByComparingTo("15.0000");
        assertThat(mov.getStockAnterior()).isEqualTo(10);
        assertThat(mov.getStockResultante()).isEqualTo(7);
        assertThat(mov.getCostoPromedioResultante()).isEqualByComparingTo("5.00");
        assertThat(mov.getFecha()).isNotNull();
        verify(movimientoRepository).save(mov);
    }

    @Test
    @DisplayName("registrarAjuste ROBO: también es AJUSTE_SALIDA y guarda el motivo")
    void ajusteRoboEsAjusteSalida() {
        Producto existente = producto(10, "5.00");
        when(productoRepository.findById(1L)).thenReturn(Optional.of(existente));
        stubGuardadoDeAjuste();

        MovimientoKardex mov = kardexService.registrarAjuste(1L, 10, MotivoAjuste.ROBO);

        assertThat(existente.getStockActual()).isZero();
        assertThat(mov.getTipo()).isEqualTo(TipoMovimiento.AJUSTE_SALIDA);
        assertThat(mov.getReferenciaTipo()).isEqualTo("ROBO");
    }

    @Test
    @DisplayName("registrarAjuste SOBRANTE: suma stock y genera AJUSTE_ENTRADA sin cambiar el costo promedio")
    void ajusteSobranteSumaStockYGeneraAjusteEntrada() {
        Producto existente = producto(10, "5.00");
        when(productoRepository.findById(1L)).thenReturn(Optional.of(existente));
        stubGuardadoDeAjuste();

        MovimientoKardex mov = kardexService.registrarAjuste(1L, 4, MotivoAjuste.SOBRANTE);

        assertThat(existente.getStockActual()).isEqualTo(14);
        assertThat(existente.getCostoPromedio()).isEqualByComparingTo("5.00");
        assertThat(mov.getTipo()).isEqualTo(TipoMovimiento.AJUSTE_ENTRADA);
        assertThat(mov.getReferenciaTipo()).isEqualTo("SOBRANTE");
        assertThat(mov.getCostoTotal()).isEqualByComparingTo("20.0000");
        assertThat(mov.getStockAnterior()).isEqualTo(10);
        assertThat(mov.getStockResultante()).isEqualTo(14);
    }

    @Test
    @DisplayName("registrarAjuste: una salida mayor al stock devuelve 400 y no modifica nada")
    void ajusteSalidaMayorAlStockSeRechaza() {
        Producto existente = producto(2, "5.00");
        when(productoRepository.findById(1L)).thenReturn(Optional.of(existente));

        assertThatThrownBy(() -> kardexService.registrarAjuste(1L, 3, MotivoAjuste.MERMA))
                .isInstanceOfSatisfying(ResponseStatusException.class, ex -> {
                    assertThat(ex.getStatusCode().value()).isEqualTo(400);
                    assertThat(ex.getReason()).contains("Stock insuficiente", "Harina", "Disponible: 2");
                });

        assertThat(existente.getStockActual()).isEqualTo(2);
        verify(productoRepository, never()).save(any());
        verify(movimientoRepository, never()).save(any());
    }

    @Test
    @DisplayName("registrarAjuste: cantidad <= 0, motivo nulo o producto inexistente se rechazan")
    void ajusteDatosInvalidos() {
        when(productoRepository.findById(1L)).thenReturn(Optional.of(producto(10, "5.00")));
        when(productoRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> kardexService.registrarAjuste(1L, 0, MotivoAjuste.MERMA))
                .isInstanceOfSatisfying(ResponseStatusException.class,
                        ex -> assertThat(ex.getStatusCode().value()).isEqualTo(400));
        assertThatThrownBy(() -> kardexService.registrarAjuste(1L, 3, null))
                .isInstanceOfSatisfying(ResponseStatusException.class,
                        ex -> assertThat(ex.getStatusCode().value()).isEqualTo(400));
        assertThatThrownBy(() -> kardexService.registrarAjuste(99L, 3, MotivoAjuste.MERMA))
                .isInstanceOfSatisfying(ResponseStatusException.class,
                        ex -> assertThat(ex.getStatusCode().value()).isEqualTo(404));

        verify(productoRepository, never()).save(any());
        verify(movimientoRepository, never()).save(any());
    }

    @Test
    @DisplayName("obtenerReporte: los ajustes caen en columnas de entradas/salidas según su tipo y suman a los totales")
    void obtenerReporteIncluyeAjustes() {
        when(productoRepository.findById(1L)).thenReturn(Optional.of(producto(9, "5.0000")));
        when(movimientoRepository.findByProductoIdOrderByFechaAscIdAsc(1L)).thenReturn(List.of(
                movimiento(1, TipoMovimiento.ENTRADA, 10, "5.0000", 10, "5.0000", "INGRESO", null),
                movimiento(2, TipoMovimiento.AJUSTE_SALIDA, 2, "5.0000", 8, "5.0000", "MERMA", null),
                movimiento(3, TipoMovimiento.AJUSTE_ENTRADA, 1, "5.0000", 9, "5.0000", "SOBRANTE", null)));

        KardexReporteDTO reporte = kardexService.obtenerReporte(1L);

        assertThat(reporte.getTotalEntradas()).isEqualTo(11);
        assertThat(reporte.getTotalSalidas()).isEqualTo(2);

        KardexMovimientoDTO merma = reporte.getMovimientos().get(1);
        assertThat(merma.getTipo()).isEqualTo("AJUSTE_SALIDA");
        assertThat(merma.getConcepto()).isEqualTo("MERMA");
        assertThat(merma.getSalidaCantidad()).isEqualTo(2);
        assertThat(merma.getSalidaCostoTotal()).isEqualByComparingTo("10.0000");
        assertThat(merma.getEntradaCantidad()).isNull();
        assertThat(merma.getSaldoCantidad()).isEqualTo(8);
        assertThat(merma.getSaldoCostoTotal()).isEqualByComparingTo("40.0000");

        KardexMovimientoDTO sobrante = reporte.getMovimientos().get(2);
        assertThat(sobrante.getTipo()).isEqualTo("AJUSTE_ENTRADA");
        assertThat(sobrante.getConcepto()).isEqualTo("SOBRANTE");
        assertThat(sobrante.getEntradaCantidad()).isEqualTo(1);
        assertThat(sobrante.getSalidaCantidad()).isNull();
        assertThat(sobrante.getSaldoCantidad()).isEqualTo(9);
        assertThat(sobrante.getSaldoCostoTotal()).isEqualByComparingTo("45.0000");
    }
}
