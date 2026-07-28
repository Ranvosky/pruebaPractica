package com.example.demo;

import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

@SpringBootApplication
public class DemoApplication {

	public static void main(String[] args) {
		SpringApplication.run(DemoApplication.class, args);
	}

	@Bean
	public CommandLineRunner seedDefaultAdmin(UsuarioRepository usuarioRepository) {
		return args -> {
			boolean adminExists = usuarioRepository.findAll().stream()
				.anyMatch(u -> "administrador".equalsIgnoreCase(u.getNombre()) || "administrador".equalsIgnoreCase(u.getCorreo()));
			if (!adminExists) {
				Usuario admin = new Usuario();
				admin.setNombre("administrador");
				admin.setCorreo("administrador");
				admin.setPassword("Admin2026!");
				usuarioRepository.save(admin);
			}
		};
	}
}
