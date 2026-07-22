package com.example.demo;


import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "tbl_Clientes")
public class Clientes {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    //nombre de tabla
    @Column (name = "id_Cliente")
    private Long idCliente;

    private String nombreCliente;
    private String identidadCliente;

    private String estadoCliente;

    public Clientes(){}

    public Clientes(String nombreCliente, String identidadCliente, String estadoCliente){
        this.nombreCliente = nombreCliente;
        this.identidadCliente = identidadCliente;
        this.estadoCliente = estadoCliente;
    }

    public Long getIdCliente(){ return idCliente; }
    public void setIdCliente(Long idCliente){ this.idCliente = idCliente; }
    
    public String getNombreCliente(){ return nombreCliente; }
    public void setNombreCliente(String nombreCliente){ this.nombreCliente = nombreCliente; }
    
    public String getIdentidadCliente(){ return identidadCliente; }
    public void setIdentidadCliente(String identidadCliente){ this.identidadCliente = identidadCliente; }
    
    public String getEstadoCliente(){ return estadoCliente; }
    public void setEstadoCliente(String estadoCliente){ this.estadoCliente = estadoCliente; }
    
}
