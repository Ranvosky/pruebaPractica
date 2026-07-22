package com.example.demo;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.PathVariable;


@RestController
@RequestMapping("/api/movimientos")
@CrossOrigin(origins = "http://localhost:5173")
public class MovimientosController {

    @Autowired
    private MovimientosRepository movimientosRepository;

    // 1. GET: Obtener todos los usuarios
    @GetMapping
    public List<Movimiento> obtenerUsuarios() {
        return movimientosRepository.findAll();
    }

    // 2. POST: Registrar usuario
    @PostMapping
    public Movimiento guardarUsuario(@RequestBody Movimiento movimiento) {   
        return movimientosRepository.save(movimiento);
    }

}