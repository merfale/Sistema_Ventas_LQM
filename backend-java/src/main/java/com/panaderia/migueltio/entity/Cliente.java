package com.panaderia.migueltio.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.LocalDateTime;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Entidad Cliente: almacena los clientes frecuentes de la panadería.
 */
@Entity
@Table(name = "clientes")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Cliente {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "El nombre del cliente es obligatorio")
    @Size(max = 120, message = "El nombre no puede exceder los 120 caracteres")
    @Column(nullable = false, length = 120)
    private String nombre;

    @Size(max = 30, message = "El documento no puede exceder los 30 caracteres")
    @Column(length = 30, unique = true)
    private String documento;

    @Size(max = 30, message = "El teléfono no puede exceder los 30 caracteres")
    @Column(length = 30)
    private String telefono;

    @Email(message = "El correo electrónico no tiene un formato válido")
    @Size(max = 120, message = "El correo no puede exceder los 120 caracteres")
    @Column(length = 120)
    private String email;

    @Size(max = 200, message = "La dirección no puede exceder los 200 caracteres")
    @Column(length = 200)
    private String direccion;

    @Column(name = "fecha_registro", nullable = false)
    @Builder.Default
    private LocalDateTime fechaRegistro = LocalDateTime.now();
}
