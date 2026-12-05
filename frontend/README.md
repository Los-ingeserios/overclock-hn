# Frontend - Overclock HN (React + TypeScript + Vite + Tailwind)

Aplicación web de **Overclock HN** (Tienda Pública + Checkout SAR + Panel Administrativo) conectada en vivo a la API REST de Django.

## Pasos para levantar el entorno local

### 1. Instalar dependencias

Cada vez que clones el repositorio o bajes cambios de `develop`:

```bash
npm install
```

### 2. Variable de entorno (opcional)

Por defecto el cliente HTTP apunta a `http://127.0.0.1:8000/api/v1`. Si necesitas cambiar la URL del backend, crea `frontend/.env`:

```env
VITE_API_URL=[http://127.0.0.1:8000/api/v1](http://127.0.0.1:8000/api/v1)
```

### 3. Levantar el servidor de desarrollo y validar compilación

```bash
# Modo desarrollo (http://localhost:5173/)
npm run dev

# Validación estricta de TypeScript + build de producción (correr antes de cada commit)
npm run build
```

---

## Estructura del proyecto (`src/`)

```text
src/
├── components/      # Componentes reutilizables (Navbar, Footer, ProductCard, HeroSlider, guards de auth, CrudAlerts/Pagination/RowActions)
├── config/          # Configuración centralizada (adminNav.ts para el sidebar del panel admin filtrado por rol)
├── hooks/           # Custom hooks de lógica y formularios (useCrudResource, useAdminRole, useHome, useCatalog, useCheckout, useMyAccount, useAdmin*)
├── layouts/         # ClientLayout (tienda pública) y AdminLayout (sidebar colapsable con buscador)
├── lib/             # Cliente Axios con JWT (api.ts), parseo de errores DRF (apiError.ts) y utilidades (format.ts)
├── pages/           # Vistas presentacionales públicas (Home, Catalog, ProductDetail, Cart, Checkout, OrderConfirmation, MyAccount, Auth) y /admin
├── schemas/         # Esquemas Zod (única fuente de verdad para formularios y tipos de payload)
├── services/        # Capa HTTP (createCrudService.ts y servicios por recurso)
├── store/           # Estado global persistente con Zustand (useAuthStore.ts y useCartStore.ts)
└── types/           # Interfaces TypeScript compartidas (api.ts, products.ts, auth.ts, etc.)
```

---

## Estándares y Reglas de Desarrollo

- **Estilos (Tailwind CSS v4):** Usa los tokens de color definidos en `src/index.css` (`bg-brand-bg`, `bg-brand-surface`, `text-brand-white`, `text-brand-muted`, `brand-primary`, `border-brand-divider`). Evita crear archivos `.css` manuales.
- **Autenticación y HTTP (`src/lib/api.ts`):** Todas las peticiones al backend deben usar la instancia `api`. Adjunta automáticamente el header `Authorization: Bearer <token>` y renueva el token en `/token/refresh/` ante un `401`.
- **Estado global (`src/store/`):**
    - `useAuthStore`: persiste usuario (`id_cliente`, `id_vendedor`, `id_sucursal`, `is_admin`, `rol_admin`) y tokens JWT en `localStorage` (`overclock-hn-auth`).
    - `useCartStore`: persiste los ítems del carrito en `localStorage` (`overclock-hn-cart`), controla tope de stock y calcula Subtotal + ISV 15% SAR.
- **Permisos en interfaz (`useAdminRole`):** Controla la visibilidad de botones de creación, edición y borrado según `rol_admin` (`GEN`, `SUP`, `EMPL`) en sincronía con los permisos del backend.
- **Tipos y helpers compartidos:**
    - `PaginatedResponse<T>` y `ApiErrorResponse` viven en `src/types/api.ts`.
    - Los tipos de productos (`ProductBase`, `ProductOption`, `CatalogProduct`, `ProductDetail`, `AdminProduct`, `PromoProduct`) están unificados en `src/types/products.ts`.
    - Usa `formatLempira`, `getProductImage`, `formatClientName`, `parseSpecification`, `maskCardNumber` y `getLocalToday` desde `src/lib/format.ts` para no duplicar lógica en las vistas.

---

## Patrón oficial para agregar un nuevo módulo CRUD en `/admin`

Para mantener el código limpio y uniforme, sigue siempre este flujo:

1. **Esquema Zod (`src/schemas/`):** define validaciones y exporta `*FormInput` (`z.input`) y `*Payload` (`z.output`).
2. **Tipo (`src/types/`):** extiende `*Payload` agregando únicamente la llave primaria de PostgreSQL.
3. **Servicio (`src/services/`):** usa `createCrudService<TItem, TPayload>("/endpoint/")` (normaliza la `/` final de Django y trae `getAllPages()` para los `<select>`).
4. **Hook (`src/hooks/`):** combina `useCrudResource` + `useForm` con `zodResolver`.
5. **Vista (`src/pages/admin/`):** componente presentacional sin llamadas directas a Axios, reutilizando `CrudAlerts`, `CrudPagination` y `CrudRowActions`.
6. **Activación:** registra el módulo en `src/config/adminNav.ts` (con `status: "ready"` y los roles permitidos) y añade su `<Route>` dentro de `/admin` en `src/App.tsx`.