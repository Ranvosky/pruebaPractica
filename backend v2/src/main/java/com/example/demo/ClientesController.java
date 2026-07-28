package com.example.demo;

import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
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

@RestController
@RequestMapping({"/api/Clientes", "/api/clientes"})
@CrossOrigin(origins = "http://localhost:5173")
public class ClientesController {

    @Autowired
    private ClientesRepository clientesRepository;

    @GetMapping
    public List<Clientes> obtenerClientes() {
        return clientesRepository.findAll();
    }

    @PostMapping
    public Clientes guardarClientes(@RequestBody Clientes clientes) {
        if (clientes.getEstadoCliente() == null || clientes.getEstadoCliente().isBlank()) {
            clientes.setEstadoCliente("activo");
        }
        return clientesRepository.save(clientes);
    }

    @PutMapping("/{idCliente}")
    public ResponseEntity<?> actualizarClientes(@PathVariable Long idCliente, @RequestBody Clientes clienteActualizado) {
        Optional<Clientes> clienteOpt = clientesRepository.findById(idCliente);
        if (clienteOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Cliente no encontrado");
        }

        Clientes cliente = clienteOpt.get();
        cliente.setNombreCliente(clienteActualizado.getNombreCliente());
        cliente.setIdentidadCliente(clienteActualizado.getIdentidadCliente());
        cliente.setEstadoCliente(clienteActualizado.getEstadoCliente());
        return ResponseEntity.ok(clientesRepository.save(cliente));
    }

    @PutMapping("/estadoCliente/{idCliente}")
    public ResponseEntity<?> actualizarEstado(@PathVariable Long idCliente, @RequestBody Clientes estadoActualizado) {
        Optional<Clientes> clienteOpt = clientesRepository.findById(idCliente);
        if (clienteOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Cliente no encontrado");
        }
        Clientes cliente = clienteOpt.get();
        cliente.setEstadoCliente(estadoActualizado.getEstadoCliente());
        return ResponseEntity.ok(clientesRepository.save(cliente));
    }

    @DeleteMapping("/{idCliente}")
    public ResponseEntity<?> desactivarCliente(@PathVariable Long idCliente) {
        Optional<Clientes> clienteOpt = clientesRepository.findById(idCliente);
        if (clienteOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Cliente no encontrado");
        }
        Clientes cliente = clienteOpt.get();
        cliente.setEstadoCliente("inactivo");
        clientesRepository.save(cliente);
        return ResponseEntity.ok("Cliente desactivado");
    }
}
