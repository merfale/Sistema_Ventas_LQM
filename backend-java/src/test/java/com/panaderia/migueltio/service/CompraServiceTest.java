package com.panaderia.migueltio.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.panaderia.migueltio.dto.IngresoRequestDTO;
import com.panaderia.migueltio.dto.IngresoResponseDTO;
import com.panaderia.migueltio.entity.Categoria;
import com.panaderia.migueltio.entity.Producto;
import java.math.BigDecimal;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

/**
 * Pruebas unitarias de CompraService (sin base de datos): verifican que la compra
 * dispare el Kardex y que la respuesta refleje el stock y costo resultantes.
 */
@ExtendWith(MockitoExtension.class)
class CompraServiceTest {

    @Mock
    private KardexService kardexService;

    @InjectMocks
    private CompraService compraService;

    @Test
    @DisplayName("registrarCompra: delega en KardexService y arma la respuesta con stock y costo nuevos")
    void registrarCompraDelegaEnKardex() {
        IngresoRequestDTO request = IngresoRequestDTO.builder()
                .productoId(1L)
                .cantidadIngresada(20)
                .precioCompra(new BigDecimal("8.00"))
                .build();

        // Estado del producto DESPUÉS del ingreso: tenía 10 u a 5.00, entran 20 a 8.00
        Producto actualizado = Producto.builder()
                .id(1L)
                .nombre("Harina")
                .precio(new BigDecimal("10.00"))
                .stockActual(30)
                .costoPromedio(new BigDecimal("7.0000"))
                .categoria(new Categoria(1L))
                .build();
        when(kardexService.registrarIngreso(1L, 20, new BigDecimal("8.00"))).thenReturn(actualizado);

        IngresoResponseDTO respuesta = compraService.registrarCompra(request);

        verify(kardexService).registrarIngreso(1L, 20, new BigDecimal("8.00"));
        assertThat(respuesta.getProductoId()).isEqualTo(1L);
        assertThat(respuesta.getProductoNombre()).isEqualTo("Harina");
        assertThat(respuesta.getCantidadIngresada()).isEqualTo(20);
        assertThat(respuesta.getPrecioCompra()).isEqualByComparingTo("8.00");
        assertThat(respuesta.getStockAnterior()).isEqualTo(10);
        assertThat(respuesta.getStockActual()).isEqualTo(30);
        assertThat(respuesta.getCostoPromedio()).isEqualByComparingTo("7.0000");
        assertThat(respuesta.getFecha()).isNotNull();
    }

    @Test
    @DisplayName("registrarCompra: si el Kardex rechaza la compra (404), el error se propaga")
    void registrarCompraPropagaErrorDelKardex() {
        IngresoRequestDTO request = IngresoRequestDTO.builder()
                .productoId(99L)
                .cantidadIngresada(5)
                .precioCompra(new BigDecimal("1.00"))
                .build();
        when(kardexService.registrarIngreso(99L, 5, new BigDecimal("1.00")))
                .thenThrow(new ResponseStatusException(HttpStatus.NOT_FOUND, "Producto no encontrado con ID: 99"));

        assertThatThrownBy(() -> compraService.registrarCompra(request))
                .isInstanceOfSatisfying(ResponseStatusException.class,
                        ex -> assertThat(ex.getStatusCode().value()).isEqualTo(404));
    }
}
