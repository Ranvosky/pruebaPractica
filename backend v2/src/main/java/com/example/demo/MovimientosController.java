package com.example.demo;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping({"/api/movimientos", "/api/Movimientos"})
@CrossOrigin(origins = "http://localhost:5173")
public class MovimientosController {

    @Autowired
    private MovimientosRepository movimientosRepository;

    @Autowired
    private CuentasRepository cuentasRepository;

    @GetMapping
    public List<Map<String, Object>> obtenerMovimientos() {
        List<Movimiento> movimientos = movimientosRepository.findAll();

        Set<Long> cuentasIds = movimientos.stream()
                .flatMap(mov -> java.util.stream.Stream.of(mov.getCuentaOrigen(), mov.getCuentaDestino()))
                .filter(id -> id != null)
                .collect(Collectors.toSet());

        Map<Long, String> numeroCuentaPorId = cuentasRepository.findAllById(cuentasIds).stream()
                .collect(Collectors.toMap(Cuentas::getIdCuenta, Cuentas::getNumeroCuenta));

        return movimientos.stream()
                .map(movimiento -> construirMovimientoConNumeroCuenta(movimiento, numeroCuentaPorId))
                .toList();
    }

    @PostMapping("/transferencia")
    public ResponseEntity<?> transferir(@RequestBody TransferRequest request) {
        if (request.getCuentaOrigen() == null || request.getCuentaDestino() == null || request.getMonto() == null) {
            return ResponseEntity.badRequest().body("Faltan datos para la transferencia");
        }
        if (request.getCuentaOrigen().equals(request.getCuentaDestino())) {
            return ResponseEntity.badRequest().body("La cuenta origen y destino deben ser diferentes");
        }

        Cuentas origen = cuentasRepository.findById(request.getCuentaOrigen()).orElse(null);
        Cuentas destino = cuentasRepository.findById(request.getCuentaDestino()).orElse(null);
        if (origen == null || destino == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Una o ambas cuentas no existen");
        }
        if (origen.getSaldo().compareTo(request.getMonto()) < 0) {
            return ResponseEntity.badRequest().body("Saldo insuficiente para la transferencia");
        }

        origen.setSaldo(origen.getSaldo().subtract(request.getMonto()));
        destino.setSaldo(destino.getSaldo().add(request.getMonto()));
        cuentasRepository.save(origen);
        cuentasRepository.save(destino);

        Movimiento movimiento = new Movimiento();
        movimiento.setFechaRegistro(LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")));
        movimiento.setTipoMovimiento("TRANSFERENCIA");
        movimiento.setDescripcion(request.getDescripcion());
        movimiento.setMonto(request.getMonto());
        movimiento.setCuentaOrigen(request.getCuentaOrigen());
        movimiento.setCuentaDestino(request.getCuentaDestino());
        movimiento.setUsuario(request.getUsuario());
        movimiento.setEstado("COMPLETADO");
        movimientosRepository.save(movimiento);

        Map<String, Object> respuesta = new HashMap<>();
        respuesta.put("movimiento", construirMovimientoConNumeroCuenta(movimiento, Map.of(
                origen.getIdCuenta(), origen.getNumeroCuenta(),
                destino.getIdCuenta(), destino.getNumeroCuenta()
        )));
        respuesta.put("origen", origen);
        respuesta.put("destino", destino);
        return ResponseEntity.ok(respuesta);
    }

    @PostMapping("/manual")
    public ResponseEntity<?> movimientoManual(@RequestBody MovimientoManualRequest request) {
        if (request.getCuentaId() == null || request.getMonto() == null || request.getTipoMovimiento() == null) {
            return ResponseEntity.badRequest().body("Faltan datos para el movimiento");
        }

        Cuentas cuenta = cuentasRepository.findById(request.getCuentaId()).orElse(null);
        if (cuenta == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Cuenta no encontrada");
        }

        if (request.getTipoMovimiento().equalsIgnoreCase("DEBITO") && cuenta.getSaldo().compareTo(request.getMonto()) < 0) {
            return ResponseEntity.badRequest().body("Saldo insuficiente para el débito");
        }

        if (request.getTipoMovimiento().equalsIgnoreCase("DEBITO")) {
            cuenta.setSaldo(cuenta.getSaldo().subtract(request.getMonto()));
        } else if (request.getTipoMovimiento().equalsIgnoreCase("CREDITO")) {
            cuenta.setSaldo(cuenta.getSaldo().add(request.getMonto()));
        } else {
            return ResponseEntity.badRequest().body("Tipo de movimiento no soportado");
        }
        cuentasRepository.save(cuenta);

        Movimiento movimiento = new Movimiento();
        movimiento.setFechaRegistro(LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")));
        movimiento.setTipoMovimiento(request.getTipoMovimiento().toUpperCase());
        movimiento.setDescripcion(request.getDescripcion());
        movimiento.setMonto(request.getMonto());
        movimiento.setCuentaOrigen(request.getTipoMovimiento().equalsIgnoreCase("DEBITO") ? request.getCuentaId() : null);
        movimiento.setCuentaDestino(request.getTipoMovimiento().equalsIgnoreCase("CREDITO") ? request.getCuentaId() : null);
        movimiento.setUsuario(request.getUsuario());
        movimiento.setEstado("COMPLETADO");
        movimientosRepository.save(movimiento);

        Map<String, Object> respuesta = new HashMap<>();
        respuesta.put("movimiento", construirMovimientoConNumeroCuenta(movimiento, Map.of(
                cuenta.getIdCuenta(), cuenta.getNumeroCuenta()
        )));
        respuesta.put("cuenta", cuenta);
        return ResponseEntity.ok(respuesta);
    }

    private Map<String, Object> construirMovimientoConNumeroCuenta(
            Movimiento movimiento,
            Map<Long, String> numeroCuentaPorId
    ) {
        Map<String, Object> movimientoConCuenta = new LinkedHashMap<>();
        movimientoConCuenta.put("idMovimiento", movimiento.getIdMovimiento());
        movimientoConCuenta.put("fechaRegistro", movimiento.getFechaRegistro());
        movimientoConCuenta.put("tipoMovimiento", movimiento.getTipoMovimiento());
        movimientoConCuenta.put("descripcion", movimiento.getDescripcion());
        movimientoConCuenta.put("monto", movimiento.getMonto());
        movimientoConCuenta.put("cuentaOrigen", movimiento.getCuentaOrigen());
        movimientoConCuenta.put("numeroCuentaOrigen", numeroCuentaPorId.get(movimiento.getCuentaOrigen()));
        movimientoConCuenta.put("cuentaDestino", movimiento.getCuentaDestino());
        movimientoConCuenta.put("numeroCuentaDestino", numeroCuentaPorId.get(movimiento.getCuentaDestino()));
        movimientoConCuenta.put("usuario", movimiento.getUsuario());
        movimientoConCuenta.put("estado", movimiento.getEstado());
        return movimientoConCuenta;
    }

    public static class TransferRequest {
        private Long cuentaOrigen;
        private Long cuentaDestino;
        private BigDecimal monto;
        private String usuario;
        private String descripcion;

        public Long getCuentaOrigen() { return cuentaOrigen; }
        public void setCuentaOrigen(Long cuentaOrigen) { this.cuentaOrigen = cuentaOrigen; }
        public Long getCuentaDestino() { return cuentaDestino; }
        public void setCuentaDestino(Long cuentaDestino) { this.cuentaDestino = cuentaDestino; }
        public BigDecimal getMonto() { return monto; }
        public void setMonto(BigDecimal monto) { this.monto = monto; }
        public String getUsuario() { return usuario; }
        public void setUsuario(String usuario) { this.usuario = usuario; }
        public String getDescripcion() { return descripcion; }
        public void setDescripcion(String descripcion) { this.descripcion = descripcion; }
    }

    public static class MovimientoManualRequest {
        private Long cuentaId;
        private String tipoMovimiento;
        private BigDecimal monto;
        private String usuario;
        private String descripcion;

        public Long getCuentaId() { return cuentaId; }
        public void setCuentaId(Long cuentaId) { this.cuentaId = cuentaId; }
        public String getTipoMovimiento() { return tipoMovimiento; }
        public void setTipoMovimiento(String tipoMovimiento) { this.tipoMovimiento = tipoMovimiento; }
        public BigDecimal getMonto() { return monto; }
        public void setMonto(BigDecimal monto) { this.monto = monto; }
        public String getUsuario() { return usuario; }
        public void setUsuario(String usuario) { this.usuario = usuario; }
        public String getDescripcion() { return descripcion; }
        public void setDescripcion(String descripcion) { this.descripcion = descripcion; }
    }
}
