package com.example.demo;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CuentasRepository extends JpaRepository<Cuentas, Long> {
    List<Cuentas> findByIdCliente(Long idCliente);
}