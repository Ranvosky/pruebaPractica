<<<<<<< HEAD
# Guía rápida para activar Docker (Front v2 + Backend v2)

Este repositorio está preparado para levantar ambos servicios con `docker compose`:

- Frontend: React + Nginx (`front v2`)
- Backend: Spring Boot (`backend v2`)

## 1) Prerrequisitos

1. Tener Docker Desktop instalado.
2. Verificar que Docker esté iniciado.
3. Abrir terminal en la raíz del proyecto (`prueba tecnica`), donde está `docker-compose.yml`.

## 2) Levantar el proyecto

Desde la raíz del repositorio:

```bash
docker compose up --build
```

Si lo quieres en segundo plano:

```bash
docker compose up --build -d
```

## 3) Validar que quedó arriba

```bash
docker compose ps
```

Servicios esperados:

- `java-backend`
- `react-frontend`

## 4) URLs de acceso

- Frontend: `http://localhost`
- Backend (directo): `http://localhost:8081`

> El frontend ya tiene proxy para `/api` hacia el backend dentro de la red de Docker.

## 5) Ver logs (si algo falla)

```bash
docker compose logs -f
```

Logs por servicio:

```bash
docker compose logs -f backend
docker compose logs -f frontend
```

## 6) Detener contenedores

```bash
docker compose down
```

Opcional (detener y eliminar volúmenes):

```bash
docker compose down -v
```

## Referencias adicionales

- Guía funcional del frontend: [front v2/README.md](<./front v2/README.md>)
- Guía funcional del backend: [backend v2/README.md](<./backend v2/README.md>)
=======
# pruebaPractica
>>>>>>> 4190bbee2106776bc901f8edb7a6f05b0d166586
