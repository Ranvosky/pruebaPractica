package com.example.demo;


import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "tbl_Cuentas")
public class Cuentas {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    //nombre de tabla
    @Column (name = "id_Cuenta")
    private Long idCuenta;

    private String fechaCreacion;
    private Boolean saldo;

    private String estadoCuenta;

    private int idCliente;

    public Cuentas(){}

    public Cuentas (String fechaCreacion, Boolean saldo, String estadoCuenta, int idCliente){
        this.fechaCreacion = fechaCreacion;
        this.saldo = saldo;
        this.estadoCuenta = estadoCuenta;
        this.idCliente = idCliente;
    }

    public Long getIdCuenta(){ return idCuenta; }
    public void setIdCuenta(Long idCuenta){ this.idCuenta = idCuenta; }
    
    public String getFechaCreacion(){ return fechaCreacion; }
    public void setFechaCreacion(String fechaCreacion){ this.fechaCreacion = fechaCreacion; }
    
    public Boolean getSaldo(){ return saldo; }
    public void setSaldo(Boolean saldo){ this.saldo = saldo; }

    public String getEstadoCuenta(){ return estadoCuenta; }
    public void setEstadoCuenta(String estadoCuenta){ this.estadoCuenta = estadoCuenta; }

    public int getIdCliente(){ return idCliente; }
    public void setIdCliente(int idCliente){ this.idCliente = idCliente; }
    
}
