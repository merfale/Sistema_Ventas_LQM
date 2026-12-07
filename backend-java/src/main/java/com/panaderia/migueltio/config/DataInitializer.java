package com.panaderia.migueltio.config;

import com.panaderia.migueltio.entity.Categoria;
import com.panaderia.migueltio.entity.Producto;
import com.panaderia.migueltio.repository.CategoriaRepository;
import com.panaderia.migueltio.repository.ProductoRepository;
import java.math.BigDecimal;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

//@Configuration
public class DataInitializer {

    @Bean
    public CommandLineRunner initData(CategoriaRepository categoriaRepository, ProductoRepository productoRepository) {
        return args -> {
            if (categoriaRepository.count() == 0) {
                Categoria panes = categoriaRepository.save(
                        Categoria.builder().nombre("Panes").build()
                );
                Categoria pasteles = categoriaRepository.save(
                        Categoria.builder().nombre("Pasteles y Tartas").build()
                );
                Categoria bebidas = categoriaRepository.save(
                        Categoria.builder().nombre("Bebidas").build()
                );

                productoRepository.save(Producto.builder()
                        .nombre("Pan Francés (Unidad)")
                        .precio(new BigDecimal("0.50"))
                        .stockActual(100)
                        .categoria(panes)
                        .build());

                productoRepository.save(Producto.builder()
                        .nombre("Croissant de Mantequilla")
                        .precio(new BigDecimal("3.50"))
                        .stockActual(40)
                        .categoria(panes)
                        .build());

                productoRepository.save(Producto.builder()
                        .nombre("Torta de Chocolate Porción")
                        .precio(new BigDecimal("8.00"))
                        .stockActual(15)
                        .categoria(pasteles)
                        .build());

                productoRepository.save(Producto.builder()
                        .nombre("Café Americano")
                        .precio(new BigDecimal("4.00"))
                        .stockActual(50)
                        .categoria(bebidas)
                        .build());
            }
        };
    }
}
