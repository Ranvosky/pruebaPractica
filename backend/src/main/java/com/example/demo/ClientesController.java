package com.example.demo;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;


@RestController
@RequestMapping("/api/Clientes")
@CrossOrigin(origins = "http://localhost:5173")
public class ClientesController {

    @Autowired
    private ClientesRepository clientesRepository;

    // 1. GET: Obtener todos los Clientes
    @GetMapping
    public List<Clientes> obtenerClientes() {
        return clientesRepository.findAll();
    }

    // 2. POST: Registrar Clientes
    @PostMapping
    public Clientes guardarClientes(@RequestBody Clientes clientes) {
        return clientesRepository.save(clientes);
    }

    // 3. PUT: Actualizar Cliente
    @PutMapping("/{idCliente}")
    public ResponseEntity<?> actualizarClientes(@PathVariable Long idCliente, @RequestBody Clientes clienteActualizado) {
        Optional<Clientes> clienteOpt = clientesRepository.findById(idCliente);

        if (clienteOpt.isEmpty()) {
            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body("No se pudo actualizar. Cliente no encontrado con id: " + idCliente);
        }

        Clientes cliente = clienteOpt.get();
        cliente.setNombreCliente(clienteActualizado.getNombreCliente());
        cliente.setIdentidadCliente(clienteActualizado.getIdentidadCliente());
        cliente.setEstadoCliente(clienteActualizado.getEstadoCliente());
        
        Clientes guardado = clientesRepository.save(cliente);
        return ResponseEntity.ok(guardado);
    }

    // 4: cambiar estado cliente
    @PutMapping("estadoCliente/{id}")
    public ResponseEntity<?> actualizarEstado(@PathVariable Long idCliente, @RequestBody Clientes estadoActualizado) {
        Optional<Clientes> clienteOpt = clientesRepository.findById(idCliente);

        if (clienteOpt.isEmpty()) {
            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body("No se pudo actualizar. Cliente no encontrado con id: " + idCliente);
        }
        Clientes cliente = clienteOpt.get();
        cliente.setEstadoCliente(estadoActualizado.getEstadoCliente());
        Clientes guardado = clientesRepository.save(cliente);
        return ResponseEntity.ok(guardado);
    }
}
