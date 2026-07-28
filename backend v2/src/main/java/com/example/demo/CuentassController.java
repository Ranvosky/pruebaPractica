package com.example.demo;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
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
@RequestMapping({"/api/Cuentas", "/api/cuentas"})
@CrossOrigin(origins = "http://localhost:5173")
public class CuentassController {

    @Autowired
    private CuentasRepository cuentasRepository;

    @GetMapping
    public List<Cuentas> obtenerCuentas() {
        return cuentasRepository.findAll();
    }

    @GetMapping("/cliente/{idCliente}")
    public List<Map<String, Object>> obtenerCuentasPorCliente(@PathVariable Long idCliente) {
        return cuentasRepository.findByIdCliente(idCliente)
                .stream()
                .map(cuenta -> {
                    Map<String, Object> resumen = new LinkedHashMap<>();
                    resumen.put("idCuenta", cuenta.getIdCuenta());
                    resumen.put("numeroCuenta", cuenta.getNumeroCuenta());
                    resumen.put("saldo", cuenta.getSaldo());
                    resumen.put("estadoCuenta", cuenta.getEstadoCuenta());
                    return resumen;
                })
                .toList();
    }

    @PostMapping
    public Cuentas guardarCuentas(@RequestBody Cuentas cuentas) {
        if (cuentas.getFechaCreacion() == null || cuentas.getFechaCreacion().isBlank()) {
            cuentas.setFechaCreacion(LocalDate.now().toString());
        }
        if (cuentas.getSaldo() == null) {
            cuentas.setSaldo(BigDecimal.ZERO);
        }
        if (cuentas.getEstadoCuenta() == null || cuentas.getEstadoCuenta().isBlank()) {
            cuentas.setEstadoCuenta("activa");
        }
        return cuentasRepository.save(cuentas);
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> actualizarCuentas(@PathVariable Long id, @RequestBody Cuentas cuentaActualizado) {
        Optional<Cuentas> cuentasOpt = cuentasRepository.findById(id);
        if (cuentasOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Cuenta no encontrada");
        }

        Cuentas cuentas = cuentasOpt.get();
        cuentas.setNumeroCuenta(cuentaActualizado.getNumeroCuenta());
        cuentas.setFechaCreacion(cuentaActualizado.getFechaCreacion());
        cuentas.setSaldo(cuentaActualizado.getSaldo());
        cuentas.setEstadoCuenta(cuentaActualizado.getEstadoCuenta());
        cuentas.setIdCliente(cuentaActualizado.getIdCliente());
        return ResponseEntity.ok(cuentasRepository.save(cuentas));
    }

    @PutMapping("/{id}/cliente")
    public ResponseEntity<?> asignarCliente(@PathVariable Long id, @RequestBody Cuentas cuentaActualizada) {
        Optional<Cuentas> cuentasOpt = cuentasRepository.findById(id);
        if (cuentasOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Cuenta no encontrada");
        }
        Cuentas cuenta = cuentasOpt.get();
        cuenta.setIdCliente(cuentaActualizada.getIdCliente());
        return ResponseEntity.ok(cuentasRepository.save(cuenta));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> desactivarCuenta(@PathVariable Long id) {
        Optional<Cuentas> cuentasOpt = cuentasRepository.findById(id);
        if (cuentasOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Cuenta no encontrada");
        }
        Cuentas cuenta = cuentasOpt.get();
        cuenta.setEstadoCuenta("inactiva");
        cuentasRepository.save(cuenta);
        return ResponseEntity.ok("Cuenta desactivada");
    }
}
