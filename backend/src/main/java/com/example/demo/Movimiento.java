package com.example.demo;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "tbl_movimientos") // Nombre de la tabla en la BD
public class Movimiento {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_movimiento")
    private Long idmovimiento;
    
    private String fechaRegistro;
    private String tipoMovimiento;
    
    private int cuentaOrigen;
    private int cuentaDestino;
    
    private Boolean montoMovimiento;

    // Constructores    
    public Movimiento() {}
    
    public Movimiento(String fechaRegistro, String tipoMovimiento, int cuentaOrigen, int cuentaDestino, Boolean montoMovimiento) {
        this.fechaRegistro = fechaRegistro;
        this.tipoMovimiento = tipoMovimiento;
        this.cuentaOrigen = cuentaOrigen;
        this.cuentaDestino = cuentaDestino;
        this.montoMovimiento = montoMovimiento;
    }

    // Getters y Setters
    public Long getIdMovimiento() { return idmovimiento; }
    public void setIdMovimiento(Long idmovimiento) { this.idmovimiento = idmovimiento; }

    public String getFechaRegistro() { return fechaRegistro; }
    public void setFechaRegistro(String fechaRegistro) { this.fechaRegistro = fechaRegistro; }

    public int getCuentaOrigen() { return cuentaOrigen; }
    public void setCuentaOrigen(int cuentaOrigen) { this.cuentaOrigen = cuentaOrigen; }

    public int getCuentaDestino() { return cuentaDestino; }
    public void setCuentaDestino(int cuentaDestino) { this.cuentaDestino = cuentaDestino; }

    public Boolean getMontoMovimiento() { return montoMovimiento; }
    public void setMontoMovimiento(Boolean montoMovimiento) { this.montoMovimiento = montoMovimiento; }

}