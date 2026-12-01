// ARCHIVO: js/api.js
// OBJETIVO: Punto único de conexión con el backend (Spring Boot).
// Si cambias el puerto o despliegas el backend, solo debes modificar API_BASE_URL.

const API_BASE_URL = "http://localhost:8080";
const API_PRODUCTOS = `${API_BASE_URL}/api/v1/productos`;

/* ==========================================================================
   FUNCIONES DE ACCESO A LA API (CRUD de productos)
   ========================================================================== */

// Error con el código HTTP asociado (0 = no hubo conexión con el servidor)
class ApiError extends Error {
    constructor(mensaje, status) {
        super(mensaje);
        this.name = "ApiError";
        this.status = status;
    }
}

// Envuelve fetch: traduce los fallos de red y los códigos HTTP de error a ApiError
async function apiFetch(url, opciones = {}) {
    let respuesta;
    try {
        respuesta = await fetch(url, opciones);
    } catch (err) {
        throw new ApiError(
            `No se pudo conectar con el servidor. Verifica que el backend esté en ejecución en ${API_BASE_URL}.`,
            0
        );
    }

    if (!respuesta.ok) {
        throw new ApiError(`El servidor respondió con un error (HTTP ${respuesta.status}).`, respuesta.status);
    }

    // DELETE responde 204 No Content (sin cuerpo)
    if (respuesta.status === 204) return null;
    return respuesta.json();
}

// GET /api/v1/productos
function obtenerProductos() {
    return apiFetch(API_PRODUCTOS);
}

// GET /api/v1/productos/{id}  (lanza ApiError con status 404 si no existe)
function obtenerProductoPorId(id) {
    return apiFetch(`${API_PRODUCTOS}/${encodeURIComponent(id)}`);
}

// POST /api/v1/productos
function crearProducto(producto) {
    return apiFetch(API_PRODUCTOS, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(producto)
    });
}

// PUT /api/v1/productos/{id}
function actualizarProducto(id, producto) {
    return apiFetch(`${API_PRODUCTOS}/${encodeURIComponent(id)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(producto)
    });
}

// DELETE /api/v1/productos/{id}
function eliminarProducto(id) {
    return apiFetch(`${API_PRODUCTOS}/${encodeURIComponent(id)}`, { method: "DELETE" });
}

/* ==========================================================================
   UTILIDADES COMPARTIDAS
   ========================================================================== */

// Imagen que se muestra cuando un producto no tiene imagen o la ruta no existe
const IMG_PLACEHOLDER = "data:image/svg+xml;utf8," + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200" viewBox="0 0 300 200">' +
    '<rect width="300" height="200" fill="#e2e8f0"/>' +
    '<text x="150" y="108" font-family="Arial, sans-serif" font-size="16" fill="#64748b" text-anchor="middle">Sin imagen</text>' +
    '</svg>'
);

// Los datos ahora vienen de una base de datos: se escapan antes de insertarlos como HTML
function escaparHTML(valor) {
    return String(valor ?? "").replace(/[&<>"']/g, c => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[c]));
}
