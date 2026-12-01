// ARCHIVO: js/sesion.js
// OBJETIVO: Manejo único de la sesión en el navegador (cliente y administrador):
// guardar, leer, cerrar sesión, proteger páginas de admin y mostrar el usuario en la barra superior.

const CLAVE_ADMIN = "adminLogueado";
const CLAVE_USUARIO = "usuarioLogueado";

/* ==========================================================================
   DATOS DE SESIÓN
   ========================================================================== */

// En el navegador solo se guardan los datos necesarios. Nunca la contraseña.
function limpiarDatosSesion(usuario) {
    return {
        id: usuario.id,
        run: usuario.run,
        nombre: usuario.nombre,
        apellidos: usuario.apellidos,
        correo: usuario.correo,
        rol: usuario.rol
    };
}

function leerSesion(clave) {
    try {
        const guardado = localStorage.getItem(clave);
        if (!guardado) return null;
        const datos = JSON.parse(guardado);
        if (!datos || typeof datos !== "object") return null;

        // Sesiones creadas antes de esta versión guardaban la contraseña: se limpian al leerlas
        if ("password" in datos) {
            const limpio = limpiarDatosSesion(datos);
            localStorage.setItem(clave, JSON.stringify(limpio));
            return limpio;
        }
        return datos;
    } catch (err) {
        return null;
    }
}

function obtenerAdminLogueado() {
    const usuario = leerSesion(CLAVE_ADMIN);
    return usuario && usuario.rol === "Administrador" ? usuario : null;
}

function obtenerUsuarioLogueado() {
    return leerSesion(CLAVE_USUARIO);
}

function guardarSesionAdmin(usuario) {
    localStorage.setItem(CLAVE_ADMIN, JSON.stringify(limpiarDatosSesion(usuario)));
}

function guardarSesionUsuario(usuario) {
    localStorage.setItem(CLAVE_USUARIO, JSON.stringify(limpiarDatosSesion(usuario)));
}

function cerrarSesionAdmin() {
    localStorage.removeItem(CLAVE_ADMIN);
    window.location.href = "login.html";
}

function cerrarSesionUsuario() {
    localStorage.removeItem(CLAVE_USUARIO);
    window.location.href = "index.html";
}

/* ==========================================================================
   PROTECCIÓN DE PÁGINAS DE ADMINISTRACIÓN
   (es una barrera de interfaz: la seguridad real debe validarse en el servidor)
   ========================================================================== */
let redireccionandoPorSesion = false;

function protegerRutaAdministrador() {
    const admin = obtenerAdminLogueado();
    if (!admin) {
        // Si varios scripts de la misma página llaman a esta función, el aviso se muestra una sola vez
        if (!redireccionandoPorSesion) {
            redireccionandoPorSesion = true;
            alert("Acceso restringido: debes iniciar sesión como Administrador.");
            window.location.href = "login.html";
        }
        return null;
    }
    return admin;
}

/* ==========================================================================
   BARRA SUPERIOR DE LA TIENDA ("Iniciar sesión | Registrar usuario")
   Si hay una sesión activa, muestra el nombre y la opción de cerrar sesión.
   ========================================================================== */
function crearEnlaceSesion(texto, href, alHacerClic) {
    const enlace = document.createElement("a");
    enlace.textContent = texto;
    enlace.href = href;
    if (alHacerClic) {
        enlace.addEventListener("click", (e) => {
            e.preventDefault();
            alHacerClic();
        });
    }
    return enlace;
}

function renderizarBarraSesion() {
    const barra = document.querySelector(".barra-sesion");
    if (!barra) return;

    const admin = obtenerAdminLogueado();
    const usuario = admin ? null : obtenerUsuarioLogueado();

    // Sin sesión se mantiene el HTML original (Iniciar sesión | Registrar usuario)
    if (!admin && !usuario) return;

    barra.textContent = "";

    const etiqueta = document.createElement("strong");
    if (admin) {
        etiqueta.textContent = "Administrador";
        barra.append(etiqueta, " | ",
            crearEnlaceSesion("Ir al panel", "admin-home.html"), " | ",
            crearEnlaceSesion("Cerrar sesión", "#", cerrarSesionAdmin));
    } else {
        const primerNombre = String(usuario.nombre || "").trim().split(/\s+/)[0] || "usuario";
        etiqueta.textContent = primerNombre;
        barra.append("Hola, ", etiqueta, " | ",
            crearEnlaceSesion("Cerrar sesión", "#", cerrarSesionUsuario));
    }
}

document.addEventListener("DOMContentLoaded", renderizarBarraSesion);
