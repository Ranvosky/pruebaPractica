# Manual de entrega - Backend v2 (Aplicacion bancaria demo)

## 1. Objetivo del proyecto

Este proyecto expone una API REST para operaciones basicas bancarias:

- Gestion de usuarios (`tbl_usuarios`)
- Gestion de clientes (`tbl_clientes`)
- Gestion de cuentas (`tbl_cuentas`)
- Registro y consulta de movimientos (`tbl_movimientos`)

Tecnologia principal:
- Java 17
- Spring Boot 3.3.3
- Spring Data JPA
- PostgreSQL

---

## 2. Estructura y ubicacion

Carpeta del backend:

`backend v2/`

Archivo principal de configuracion:
- [application.properties](src/main/resources/application.properties)

Punto de entrada:
- `src/main/java/com/example/demo/DemoApplication.java`

---

## 3. Requisitos previos

Antes de iniciar, asegure tener instalado:

1. Java 17
2. Maven (opcional, porque el proyecto incluye wrapper `mvnw`)
3. PostgreSQL (servicio activo)
4. Git (opcional, para clonar)

---

## 4. Como copiar el proyecto

### Opcion A - Clonar repositorio
```bash
git clone https://github.com/Ranvosky/pruebaPractica.git
cd "pruebaPractica/backend v2"
```

### Opcion B - Copia directa
Si ya dispone del codigo, copie la carpeta `backend v2` a su maquina y abra esa carpeta en VS Code.

---

## 5. Configuracion de base de datos (PostgreSQL)

La API esta configurada para conectarse a PostgreSQL en:

- Host: `localhost`
- Puerto: `5432`
- Base de datos: `prueba`

Referencia: [application.properties](src/main/resources/application.properties)

### 5.1 Crear la base de datos
Ejecutar una vez:

```sql
CREATE DATABASE prueba;
```

### 5.2 Configurar credenciales
En [application.properties](src/main/resources/application.properties), validar:

- `spring.datasource.url=jdbc:postgresql://localhost:5432/prueba`
- `spring.datasource.username=postgres`
- `spring.datasource.password=TU_PASSWORD`
- `spring.datasource.driver-class-name=org.postgresql.Driver`

### 5.3 Activar PostgreSQL (Windows)

Metodo recomendado:
1. Abrir `services.msc`
2. Buscar servicio PostgreSQL
3. Iniciar el servicio

Metodo alterno (terminal con permisos de administrador):
```bash
net start postgresql-x64-16
```

> El nombre del servicio puede variar segun la version instalada.

### 5.4 Creacion de tablas

Con `spring.jpa.hibernate.ddl-auto=update`, al iniciar la app JPA crea/actualiza automaticamente las tablas necesarias.

---

## 6. Como iniciar el proyecto

Desde la carpeta `backend v2`:

```bash
.\mvnw.cmd spring-boot:run
```

Si todo esta correcto, la API queda disponible en:

`http://localhost:8081`

---

## 7. Pruebas rapidas de funcionamiento

### 7.1 Login

- Metodo: `POST`
- URL: `http://localhost:8081/api/usuarios/login`
- Header: `Content-Type: application/json`

Body:
```json
{
  "correo": "administrador",
  "password": "Admin2026!"
}
```

### 7.2 Cuentas por cliente

- Metodo: `GET`
- URL: `http://localhost:8081/api/cuentas/cliente/{idCliente}`

Ejemplo:
`http://localhost:8081/api/cuentas/cliente/1`

### 7.3 Movimientos con numero de cuenta

- Metodo: `GET`
- URL: `http://localhost:8081/api/movimientos`

Incluye:
- `numeroCuentaOrigen`
- `numeroCuentaDestino`

---

## 8. Modelo entidad-relacion (visual)

> Nota tecnica: actualmente las relaciones estan representadas por IDs (`id_cliente`, `cuenta_origen`, `cuenta_destino`) en vez de asociaciones JPA `@ManyToOne`.

```mermaid
erDiagram
    TBL_CLIENTES ||--o{ TBL_CUENTAS : "id_cliente"
    TBL_CUENTAS ||--o{ TBL_MOVIMIENTOS : "cuenta_origen"
    TBL_CUENTAS ||--o{ TBL_MOVIMIENTOS : "cuenta_destino"

    TBL_USUARIOS {
        bigint id_usuario PK
        varchar nombre
        varchar correo
        varchar password
    }

    TBL_CLIENTES {
        bigint id_cliente PK
        varchar nombre_cliente
        varchar identidad_cliente
        varchar estado_cliente
    }

    TBL_CUENTAS {
        bigint id_cuenta PK
        varchar numero_cuenta
        varchar fecha_creacion
        numeric saldo
        varchar estado_cuenta
        bigint id_cliente FK
    }

    TBL_MOVIMIENTOS {
        bigint id_movimiento PK
        varchar fecha_registro
        varchar tipo_movimiento
        varchar descripcion
        numeric monto
        bigint cuenta_origen FK
        bigint cuenta_destino FK
        varchar usuario
        varchar estado
    }
```

---

## 9. Descripcion de la base de datos

### `tbl_usuarios`
Guarda usuarios que pueden autenticarse en el sistema.
- `id_usuario` (PK)
- `nombre`
- `correo`
- `password`

### `tbl_clientes`
Guarda informacion de clientes del banco.
- `id_cliente` (PK)
- `nombre_cliente`
- `identidad_cliente`
- `estado_cliente`

### `tbl_cuentas`
Guarda cuentas bancarias y su estado.
- `id_cuenta` (PK)
- `numero_cuenta`
- `fecha_creacion`
- `saldo`
- `estado_cuenta`
- `id_cliente` (FK logica hacia `tbl_clientes`)

### `tbl_movimientos`
Guarda transferencias y movimientos manuales.
- `id_movimiento` (PK)
- `fecha_registro`
- `tipo_movimiento`
- `descripcion`
- `monto`
- `cuenta_origen` (FK logica hacia `tbl_cuentas`)
- `cuenta_destino` (FK logica hacia `tbl_cuentas`)
- `usuario`
- `estado`

---

## 10. Cierre de ejecucion

Para detener la aplicacion en consola:
- `Ctrl + C`

---

## 11. Notas de entrega

- El proyecto fue preparado para ejecutarse localmente con PostgreSQL.
- Si cambia puerto o credenciales, actualice [application.properties](src/main/resources/application.properties).
- Para validar compilacion/pruebas:
  ```bash
  .\mvnw.cmd test
  ```
