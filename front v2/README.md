# Front v2 - Banco SA

Aplicación frontend construida con React + Vite para gestionar:

- Clientes
- Cuentas
- Movimientos
- Login

## Requisitos

- Node.js 18+ (recomendado 20+)
- npm 9+
- Backend corriendo en `http://localhost:8081`

## Cómo copiar (clonar) el proyecto

```bash
git clone https://github.com/Ranvosky/pruebaPractica.git
cd "prueba tecnica/front v2"
```

## Cómo instalar dependencias

```bash
npm install
```

## Cómo iniciar en desarrollo

```bash
npm run dev
```

Por defecto Vite muestra la app en:

```txt
http://localhost:5173
```

## Scripts útiles

```bash
npm run dev     # levantar entorno de desarrollo
npm run build   # compilar para producción
npm run lint    # validar calidad con ESLint
npm run preview # previsualizar build local
```

## Endpoints de backend usados por el frontend

- `POST /api/usuarios/login`
- `GET /api/Clientes`
- `POST /api/Clientes`
- `PUT /api/Clientes/{id}`
- `DELETE /api/Clientes/{id}`
- `GET /api/Cuentas`
- `POST /api/Cuentas`
- `PUT /api/Cuentas/{id}`
- `DELETE /api/Cuentas/{id}`
- `GET /api/cuentas/cliente/{idCliente}`
- `GET /api/movimientos`
- `POST /api/movimientos/transferencia`
- `POST /api/movimientos/manual`

## Modelo entidad-relación (visual)

> Diagrama conceptual de entidades principales que consume la app.

```mermaid
erDiagram
    USUARIO {
        int idUsuario PK
        string correo
        string password
        string rol
        string estado
    }

    CLIENTE {
        int idCliente PK
        string nombreCliente
        string identidadCliente
        string estadoCliente
    }

    CUENTA {
        int idCuenta PK
        string numeroCuenta
        date fechaCreacion
        decimal saldo
        string estadoCuenta
        int idCliente FK
    }

    MOVIMIENTO {
        int idMovimiento PK
        datetime fechaRegistro
        string tipoMovimiento
        decimal monto
        int cuentaOrigen FK
        int cuentaDestino FK
        int cuentaId FK
        string usuario
        string estado
        string descripcion
    }

    CLIENTE ||--o{ CUENTA : tiene
    CUENTA ||--o{ MOVIMIENTO : genera
    USUARIO ||--o{ MOVIMIENTO : registra
```

## Notas

- Si cambias el puerto o base URL del backend, actualiza las URLs en los componentes de `src/components/`.
- Para login, el frontend envía:

```json
{
  "correo": "administrador",
  "password": "Admin2026!"
}
```
