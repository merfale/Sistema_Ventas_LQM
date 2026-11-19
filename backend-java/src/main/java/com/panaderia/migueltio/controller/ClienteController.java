package com.panaderia.migueltio.controller;

import com.panaderia.migueltio.entity.Cliente;
import com.panaderia.migueltio.repository.ClienteRepository;
import jakarta.validation.Valid;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/clientes")
@CrossOrigin(origins = "*")
public class ClienteController {

    private final ClienteRepository clienteRepository;

    public ClienteController(ClienteRepository clienteRepository) {
        this.clienteRepository = clienteRepository;
    }

    @GetMapping
    public List<Cliente> listar() {
        return clienteRepository.findAllByOrderByNombreAsc();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Cliente> obtenerPorId(@PathVariable Long id) {
        return clienteRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Cliente no encontrado con ID: " + id));
    }

    @PostMapping
    public ResponseEntity<Cliente> crear(@Valid @RequestBody Cliente cliente) {
        String documento = normalizarOpcional(cliente.getDocumento());
        if (documento != null && clienteRepository.existsByDocumentoIgnoreCase(documento)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Ya existe un cliente registrado con el documento: " + documento);
        }

        cliente.setId(null);
        cliente.setNombre(cliente.getNombre().trim());
        cliente.setDocumento(documento);
        cliente.setTelefono(normalizarOpcional(cliente.getTelefono()));
        cliente.setEmail(normalizarOpcional(cliente.getEmail()));
        cliente.setDireccion(normalizarOpcional(cliente.getDireccion()));
        if (cliente.getFechaRegistro() == null) {
            cliente.setFechaRegistro(LocalDateTime.now());
        }

        Cliente guardado = clienteRepository.save(cliente);
        return ResponseEntity.status(HttpStatus.CREATED).body(guardado);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Cliente> actualizar(@PathVariable Long id,
                                              @Valid @RequestBody Cliente datos) {
        Cliente existente = clienteRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Cliente no encontrado con ID: " + id));

        String documento = normalizarOpcional(datos.getDocumento());
        if (documento != null && clienteRepository.existsByDocumentoIgnoreCaseAndIdNot(documento, id)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Ya existe otro cliente registrado con el documento: " + documento);
        }

        existente.setNombre(datos.getNombre().trim());
        existente.setDocumento(documento);
        existente.setTelefono(normalizarOpcional(datos.getTelefono()));
        existente.setEmail(normalizarOpcional(datos.getEmail()));
        existente.setDireccion(normalizarOpcional(datos.getDireccion()));

        Cliente actualizado = clienteRepository.save(existente);
        return ResponseEntity.ok(actualizado);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        if (!clienteRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND,
                    "Cliente no encontrado con ID: " + id);
        }
        clienteRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    private String normalizarOpcional(String valor) {
        if (valor == null) {
            return null;
        }
        String limpio = valor.trim();
        return limpio.isEmpty() ? null : limpio;
    }
}
