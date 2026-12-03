## lacomputienda 

<p align="center">
  <img src="./img/cierraelgithub.jpg" alt="Aprende a cerrar el GitHub y el Proyecto Elizabeth" width="800">
</p>

Tienda online básica de venta de computadores, notebooks y accesorios.
- Proyecto desarrollado para la asignatura Desarrollo Fullstack II 003D - Evaluación Parcial 2.
- Integrantes: Jonathan Canales - Michael Escobar - Elizabeth Cabrera

## Descripción Del Proyecto
El objetivo de este proyecto es desarrollar el frontend de una tienda online utilizando HTML5, CSS y JavaScript.
El sitio incluye vistas para clientes (catálogo, carrito, blogs, contacto), un panel de administración para la gestión de productos y usuarios
e implementación de una base de datos.

## Características Principales
- **Navegación fluida:** Menú superior unificado en todas las vistas
- **Catálogo dinámico:** Productos consumidos desde la API REST del backend (Spring Boot), con CRUD completo en el panel de administración
- **Autenticación:** Inicio de sesión y registro de usuarios conectados a Supabase, con sesión en el navegador (nombre visible en la barra superior y cierre de sesión). Las páginas del panel de administración exigen sesión de administrador.
  - ⚠️ Pendiente: las contraseñas aún no se almacenan con hash y la validación se hace en el navegador; la seguridad real requiere hacerlo en el servidor (ver `CAMBIOS.md`).
- **Carrito de compras:** Persistencia de datos usando `localStorage` (los productos no se borran al cerrar el navegador), cupones de descuento que afectan el total y control de stock
- **Validaciones JS:** Reglas de negocio en formularios (RUT con módulo 11, correos permitidos, contraseñas)
- **Diseño responsivo**
- **Panel de administrador:** Vistas para la gestión del sistema

## Tecnologías Utilizadas
- **HTML5:** 
- **CSS3**
- **JavaScript** 
- **Git y GitHub**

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

## Conexión con el backend
1. Levantar el backend (Spring Boot) en `http://localhost:8080`.
2. Abrir el frontend con Live Server (o cualquier servidor estático)"http://localhost:8080/swagger-ui/index.html".
3. Si el backend usa otro puerto o dominio, cambiar `API_BASE_URL` en `js/api.js`.
Endpoints consumidos: `GET/POST /api/v1/productos` y `GET/PUT/DELETE /api/v1/productos/{id}`.


<img width="1422" height="743" alt="image" src="https://github.com/user-attachments/assets/e10cae50-f148-4d52-99ed-c6ac3475f0b4" />

<img width="1422" height="936" alt="image" src="https://github.com/user-attachments/assets/6f26b8af-559a-4434-973e-68d0b5bc8ba5" />

<img width="1421" height="455" alt="image" src="https://github.com/user-attachments/assets/2a611871-ae62-4f70-9d5f-ac7b84737feb" />

<img width="1423" height="662" alt="image" src="https://github.com/user-attachments/assets/6c817999-c9e3-47de-b017-16983e1f4e18" />

<img width="1425" height="835" alt="image" src="https://github.com/user-attachments/assets/c438b60b-c5c4-4f94-b664-1e88d5df55c8" />





