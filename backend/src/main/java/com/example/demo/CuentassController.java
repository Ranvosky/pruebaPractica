package com.example.demo;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/Cuentas")
@CrossOrigin(origins = "http://localhost:5173")
public class CuentassController {

    @Autowired
    private CuentasRepository cuentasRepository;

    // 1. GET: Obtener todos los cuentas
    @GetMapping
    public List<Cuentas> obtenerCuentas() {
        return cuentasRepository.findAll();
    }

    // 2. POST: Registrar cuentas
    @PostMapping
    public Cuentas guardarCuentas(@RequestBody Cuentas cuentas) {
        return cuentasRepository.save(cuentas);
    }

    // 3. PUT: Actualizar cuenta
    @PutMapping("/{id}")
    public ResponseEntity<?> actualizarCuentas(@PathVariable Long id, @RequestBody Cuentas cuentaActualizado) {
        Optional<Cuentas> cuentasOpt = cuentasRepository.findById(id);

        if (cuentasOpt.isEmpty()) {
            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body("No se pudo actualizar. Cuenta no encontrado con id: " + id);
        }

        Cuentas cuentas = cuentasOpt.get();
        cuentas.setIdCuenta(cuentaActualizado.getIdCuenta());
        cuentas.setFechaCreacion(cuentaActualizado.getFechaCreacion());
        cuentas.setSaldo(cuentaActualizado.getSaldo());
        
        Cuentas guardado = cuentasRepository.save(cuentas);
        return ResponseEntity.ok(guardado);
    }
}
