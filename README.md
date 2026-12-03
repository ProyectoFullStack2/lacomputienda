## lacomputienda 
Tienda online básica de venta de computadores, notebooks y accesorios.
 
- Proyecto desarrollado para la asignatura **Desarrollo Fullstack II (003D)**.
- **Evaluación Parcial 2:** frontend con HTML5, CSS y JavaScript, e implementación de base de datos.
- **Evaluación Parcial 3:** integración con el backend Spring Boot mediante API REST.

**Integrantes:** Jonathan Canales - Michael Escobar - Elizabeth Cabrera

**Repositorio del backend:** https://github.com/michael3scobar/computienda-backend.git

---

## Descripción

El objetivo del proyecto es desarrollar una tienda online con frontend en HTML5, CSS y JavaScript, conectada a un backend Spring Boot. El sitio incluye vistas para clientes (catálogo, detalle de producto, carrito, blogs, contacto, registro e inicio de sesión) y un panel de administración para la gestión de productos y usuarios.
En esta entrega, la gestión de productos del panel de administración se comunica con la API REST del backend.

## Estado del proyecto

| Módulo | Origen de los datos | Estado |
|---|---|---|
| Panel admin: productos (listar, crear, eliminar) | API REST Spring Boot (`/api/v1/productos`) | Integrado |
| Registro e inicio de sesión | Supabase | Pendiente migrar al backend (Spring Security + JWT) |
| Panel admin: usuarios | Supabase | Pendiente migrar al backend |
| Formulario de contacto | Supabase | Pendiente migrar al backend |
| Catálogo y detalle de producto | Arreglo estático en `js/productos.js` | Pendiente conectar a la API |
| Carrito de compras | `localStorage` (pago simulado) | Pendiente: generación de boletas en el backend |

## Características principales
 
- **Navegación fluida:** menú superior unificado en todas las vistas.
- **Catálogo dinámico:** productos consumidos desde la API REST del backend (Spring Boot), con CRUD completo en el panel de administración.
- **Autenticación:** inicio de sesión y registro de usuarios conectados a Supabase, con sesión en el navegador (nombre visible en la barra superior y cierre de sesión). Las páginas del panel de administración exigen sesión de administrador.
  - ⚠️ **Pendiente:** las contraseñas aún no se almacenan con hash y la validación se hace en el navegador. La seguridad real requiere hacerlo en el servidor (ver `CAMBIOS.md`).
- **Carrito de compras:** persistencia con `localStorage` (los productos no se borran al cerrar el navegador), cupones de descuento que afectan el total y control de stock.
- **Validaciones JS:** reglas de negocio en formularios (RUT con módulo 11, correos permitidos, contraseñas).
- **Diseño responsivo.**
- **Panel de administrador:** vistas para la gestión del sistema.

## Tecnologías

- **HTML5**
- **CSS3**
- **JavaScript** (fetch para consumir la API REST)
- **Supabase** (autenticación y registro de usuarios)
- **Git y GitHub**

## Cómo ejecutarlo

1. Clonar el repositorio y abrir la carpeta en Visual Studio Code.
2. Instalar la extensión **Live Server**.
3. Encender el backend (ver en README). Por defecto corre en `http://localhost:8080`.
4. Si el backend usa otro puerto, cambiar la constante `API_PRODUCTOS` al inicio de `js/productos.js` y `js/admin-producto.js`.
5. Clic derecho en `index.html` → **Open with Live Server**.

## Conexión con el backend
1. Levantar el backend (Spring Boot) en `http://localhost:8080`.
2. Abrir el frontend con Live Server (o cualquier servidor estático)"http://localhost:8080/swagger-ui/index.html".
3. Si el backend usa otro puerto o dominio, cambiar `API_BASE_URL` en `js/api.js`.
Endpoints consumidos: `GET/POST /api/v1/productos` y `GET/PUT/DELETE /api/v1/productos/{id}`.

## Estructura del Repositorio
```text
lacomputienda/
│
├── css/                  # styles.css
├── img/                  # imágenes y recursos gráficos
├── js/                   # lógica de javascript, validaciones y conexión a bd
│   ├── api.js            # conexión con el backend (URL base y funciones CRUD de productos)
│   ├── sesion.js         # sesión de cliente y administrador, protección de páginas y barra superior
│   ├── auth.js           # login del administrador
│   ├── productos.js      # catálogo público y tabla de productos del panel
│   └── carrito.js        # carrito, cupones y pago simulado
│
├── index.html            # página de inicio (home)
├── productos.html        # catálogo de productos
├── detalle-producto.html # vista detallada de un producto
├── carrito.html          # carrito de compras
├── contacto.html         # formulario de contacto
├── nosotros.html         # información de la empresa
├── blogs.html            # listado de noticias
├── registro.html         # registro de nuevos usuarios
├── Inicio-sesion.html    # Login de usuarios
├── login.html            # Login exclusivo de Administrador
│
├── admin-home.html            # panel de administración (estas 5 páginas están en la raíz)
├── admin-productos.html
├── admin-nuevo-producto.html  # crea y edita productos (admin-nuevo-producto.html?id=N)
├── admin-usuarios.html
├── admin-nuevo-usuario.html
│
└── CAMBIOS.md            # detalle de las correcciones realizadas y tareas pendientes
```

## Limitaciones conocidas

- La autenticación y los roles aún se validan en el frontend con Supabase. Se reemplazarán por Spring Security y JWT, y las contraseñas se guardarán encriptadas en el backend.
- El resto de los módulos del frontend aún no consume la API (ver tabla de estado).

## Capturas de la API (Swagger)
<img width="1422" height="743" alt="image" src="https://github.com/user-attachments/assets/e10cae50-f148-4d52-99ed-c6ac3475f0b4" />

<img width="1422" height="936" alt="image" src="https://github.com/user-attachments/assets/6f26b8af-559a-4434-973e-68d0b5bc8ba5" />

<img width="1421" height="455" alt="image" src="https://github.com/user-attachments/assets/2a611871-ae62-4f70-9d5f-ac7b84737feb" />

<img width="1423" height="662" alt="image" src="https://github.com/user-attachments/assets/6c817999-c9e3-47de-b017-16983e1f4e18" />

<img width="1425" height="835" alt="image" src="https://github.com/user-attachments/assets/c438b60b-c5c4-4f94-b664-1e88d5df55c8" />





