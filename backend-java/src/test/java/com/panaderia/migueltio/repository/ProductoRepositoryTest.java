package com.panaderia.migueltio.repository;

import com.panaderia.migueltio.entity.Categoria;
import com.panaderia.migueltio.entity.Producto;
import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;

import static org.assertj.core.api.Assertions.assertThat;

@DataJpaTest
class ProductoRepositoryTest {

    @Autowired
    private CategoriaRepository categoriaRepository;

    @Autowired
    private ProductoRepository productoRepository;

    @Test
    @DisplayName("Debe guardar y recuperar una Categoria (PM-16)")
    void testGuardarCategoria() {
        Categoria categoria = Categoria.builder()
                .nombre("Panes")
                .build();

        Categoria guardada = categoriaRepository.save(categoria);

        assertThat(guardada.getId()).isNotNull();
        assertThat(guardada.getNombre()).isEqualTo("Panes");
    }

    @Test
    @DisplayName("Debe guardar un Producto asociado a Categoria con @ManyToOne (PM-17, PM-18)")
    void testGuardarProductoConCategoria() {
        Categoria categoria = categoriaRepository.save(
                Categoria.builder()
                        .nombre("Pasteles")
                        .build()
        );

        Producto producto = Producto.builder()
                .nombre("Torta de Chocolate")
                .precio(new BigDecimal("45.50"))
                .stockActual(10)
                .categoria(categoria)
                .build();

        Producto guardado = productoRepository.save(producto);

        assertThat(guardado.getId()).isNotNull();
        assertThat(guardado.getNombre()).isEqualTo("Torta de Chocolate");
        assertThat(guardado.getPrecio()).isEqualByComparingTo(new BigDecimal("45.50"));
        assertThat(guardado.getStockActual()).isEqualTo(10);
        assertThat(guardado.getCategoria()).isNotNull();
        assertThat(guardado.getCategoria().getId()).isEqualTo(categoria.getId());
    }

    @Test
    @DisplayName("Debe buscar productos por Categoria ID (PM-19)")
    void testBuscarPorCategoriaId() {
        Categoria categoria = categoriaRepository.save(
                Categoria.builder().nombre("Bebidas").build()
        );

        productoRepository.save(Producto.builder()
                .nombre("Café Americano")
                .precio(new BigDecimal("5.00"))
                .stockActual(20)
                .categoria(categoria)
                .build());

        List<Producto> productos = productoRepository.findByCategoriaId(categoria.getId());

        assertThat(productos).hasSize(1);
        assertThat(productos.get(0).getNombre()).isEqualTo("Café Americano");
    }
}
