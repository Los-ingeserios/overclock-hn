# Overclock HN — E-commerce de Hardware y TI

Plataforma web full-stack de comercio electrónico para hardware y tecnología en Honduras, con tienda pública, checkout transaccional bajo normativa **SAR** (CAI, rango autorizado, correlativo e ISV 15%), panel administrativo con control de roles y dashboard analítico.

## Stack Tecnológico

| Capa | Tecnologías |
| :--- | :--- |
| **Base de Datos** | PostgreSQL en Docker (`TZ=America/Tegucigalpa`), esquema relacional en 3FN, vistas SQL e índices compuestos |
| **Backend** | Django, Django REST Framework, SimpleJWT, `django-cors-headers`, `drf-spectacular`, Gmail SMTP |
| **Frontend** | React, TypeScript, Vite, Tailwind CSS v4, React Router, Zustand, Axios, React Hook Form, Zod |

## Estructura del Monorepositorio

```text
overclock-hn/
├── database/              # Esquema SQL (overclock_hn.sql), datos de demostración (seed_presentacion.sql) y diagramas
├── backend/               # API REST en Django + DRF (core/ y apps/ separadas por dominio)
├── frontend/              # Aplicación web en React + TypeScript + Vite
├── docker-compose.yml     # Contenedor PostgreSQL con inicialización automática de esquema y datos
└── README.md              # Guía general del proyecto
```

## Inicio Rápido (Entorno Local)

1. **Base de datos (PostgreSQL + Docker):**
   Configura el archivo `.env` en la raíz (si aplica) y levanta el contenedor:
   ```bash
   docker compose up -d
   ```
   Esto ejecuta automáticamente `database/overclock_hn.sql` (esquema, restricciones, vistas e índices) y `database/seed_presentacion.sql` (datos iniciales coherentes) cuando la base nace vacía.

2. **Backend (Django REST API):**
   Sigue los pasos de [`backend/README.md`](backend/README.md) para configurar `backend/.env`, instalar dependencias, aplicar migraciones (`python manage.py migrate`), crear el superusuario y encender el servidor en `http://127.0.0.1:8000/api/v1/`.

3. **Frontend (React + Vite):**
   Sigue los pasos de [`frontend/README.md`](frontend/README.md) para instalar paquetes y levantar la aplicación en `http://localhost:5173/`.

## Roles del Sistema

| Rol | Código (`rol_admin`) | Alcance principal |
| :--- | :--- | :--- |
| **Cliente** | `NULL` (`is_admin=False`) | Tienda pública, carrito, checkout SAR, gestión de perfil, direcciones, tarjetas e historial en `/mi-cuenta` |
| **Vendedor** | `EMPL` | Acceso operativo al panel `/admin` con lectura y operaciones permitidas según su rol |
| **Supervisor** | `SUP` | Gestión CRUD de inventario, promociones, ventas, compras, logística y acceso al Dashboard |
| **Gerente** | `GEN` | Control total del panel `/admin`, incluyendo administración de usuarios y roles |