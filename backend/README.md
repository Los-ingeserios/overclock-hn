# Backend - Overclock HN (Django + PostgreSQL)

API REST y lógica de negocio para el E-commerce de Hardware **Overclock HN**, construida con Django, Django REST Framework, SimpleJWT y PostgreSQL.

## Pasos para levantar el entorno local

### 1. Levantar la Base de Datos (Docker)

Asegúrate de tener Docker Desktop abierto y un archivo `.env` en la **raíz del proyecto** con las credenciales de PostgreSQL (`POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`). Luego levanta el contenedor desde la raíz:

```bash
docker compose up -d
```

> **Nota:** El script SQL de inicialización solo se ejecuta cuando el volumen nace vacío. Si el esquema SQL recibe cambios grandes y necesitas recrear la BD desde cero, ejecuta `docker compose down -v && docker compose up -d`.

### 2. Activar el Entorno Virtual

Nunca instales paquetes globalmente. Dentro de `backend/`, activa tu entorno virtual:

- **Windows (PowerShell / Git Bash):** `.\venv\Scripts\activate` (o `source venv/Scripts/activate`)
- **Mac / Linux:** `source venv/bin/activate`

### 3. Configurar variables de entorno (`backend/.env`)

Crea un archivo `.env` dentro de la carpeta `backend/` (ignorado por Git):

```env
SECRET_KEY=django-insecure-reemplazar-clave-local
DEBUG=True
DATABASE_URL=postgresql://TU_USUARIO:TU_PASSWORD@localhost:5432/overclock_hn

# Correo SMTP (opcional: si se dejan vacíos EMAIL_USER/EMAIL_PASS, Django imprime los correos en consola)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SECURE=tls
EMAIL_USER=
EMAIL_PASS=
FRONTEND_URL=http://localhost:5173
```

> **Tip Gmail SMTP:** Para enviar correos reales de confirmación de cuenta, coloca tu correo en `EMAIL_USER` y una **Contraseña de Aplicación** de Google en `EMAIL_PASS`. Si no los configuras, el sistema hace fallback automático a `console.EmailBackend` para no bloquear tu desarrollo local.

### 4. Instalar dependencias

```bash
pip install -r requirements.txt
```

### 5. Aplicar migraciones

Cada vez que bajes cambios de `develop` o modifiques un modelo administrado (como `apps.usuarios`), sincroniza la base de datos:

```bash
python manage.py migrate
```

> Los modelos de negocio (`inventario`, `direcciones`, `gestion_empresarial`, `pedidos`, `facturacion`) usan `managed = False` porque sus tablas provienen del script SQL en PostgreSQL.

### 6. Crear usuario Administrador (para entrar a `/admin`)

```bash
python manage.py createsuperuser
```

### 7. Sembrar datos iniciales del catálogo (opcional, recomendado)

Para poblar rápidamente países, categorías, marcas, 12 productos con especificaciones técnicas y 3 promociones vigentes (es idempotente: no duplica registros si ya existen):

```bash
python manage.py seed_catalogo
```

### 8. Encender el servidor

```bash
python manage.py runserver
```

- Raíz de la API navegable: `http://127.0.0.1:8000/api/v1/`

---

## Endpoints principales de Autenticación y Cuenta

| Método                  | Ruta                             | Acceso      | Descripción                                                                             |
| :---------------------- | :------------------------------- | :---------- | :-------------------------------------------------------------------------------------- |
| `POST`                  | `/api/v1/token/`                 | Público     | Inicia sesión (acepta `username` o `email`) y devuelve `access`, `refresh` y `usuario`. |
| `POST`                  | `/api/v1/token/refresh/`         | Público     | Renueva el token `access` usando el `refresh`.                                          |
| `POST`                  | `/api/v1/registro/`              | Público     | Crea cuenta inactiva y envía enlace de confirmación por correo.                         |
| `POST`                  | `/api/v1/verificar-correo/`      | Público     | Activa la cuenta validando el token firmado del correo.                                 |
| `POST`                  | `/api/v1/reenviar-verificacion/` | Público     | Reenvía el enlace de confirmación a un correo pendiente.                                |
| `GET`                   | `/api/v1/me/`                    | Autenticado | Devuelve los datos actuales del usuario y su `id_cliente`.                              |
| `GET/POST/PATCH`        | `/api/v1/mi-perfil-cliente/`     | Autenticado | Consulta, crea/vincula o actualiza la ficha comercial/SAR del usuario.                  |
| `GET/POST/PATCH/DELETE` | `/api/v1/mis-direcciones/`       | Autenticado | Gestiona las direcciones de envío del cliente y su dirección principal.                 |

---

## ¿Cómo crear una nueva App en Django?

No crees apps en la raíz de `backend/`. Entra a `apps/` y créala desde ahí:

```bash
cd apps
python ../manage.py startapp nombre_de_la_app
cd ..
```

**Importante:**

1. Abre `apps/nombre_de_la_app/apps.py` y asegúrate de agregar el prefijo `apps.` en el nombre (ejemplo: `name = 'apps.ventas'`).
2. Regístrala dentro de `INSTALLED_APPS` en `core/settings.py`.
3. Expone sus rutas en un router propio y agrégalo a `api_v1_router` en `core/urls.py`.
