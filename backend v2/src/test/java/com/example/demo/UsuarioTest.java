package com.example.demo;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;

import org.junit.jupiter.api.Test;

class UsuarioTest {

    @Test
    void defaultConstructorShouldCreateEmptyUsuario() {
        Usuario usuario = new Usuario();

        assertNull(usuario.getIdUsuario ());
        assertNull(usuario.getNombre());
        assertNull(usuario.getCorreo());
        assertNull(usuario.getPassword());
    }

    @Test
    void constructorShouldPopulateFields() {
        Usuario usuario = new Usuario("Ana", "ana@example.com", "password123");

        assertEquals("Ana", usuario.getNombre());
        assertEquals("ana@example.com", usuario.getCorreo());
        assertEquals("password123", usuario.getPassword());
    }

    @Test
    void settersShouldUpdateFields() {
        Usuario usuario = new Usuario();

        usuario.setIdUsuario(7L);
        usuario.setNombre("Luis");
        usuario.setCorreo("luis@example.com");
        usuario.setPassword("newpassword123");

        assertEquals(7L, usuario.getIdUsuario());
        assertEquals("Luis", usuario.getNombre());
        assertEquals("luis@example.com", usuario.getCorreo());
        assertEquals("newpassword123", usuario.getPassword());
    }
}
