// ARCHIVO: js/productos.js
// OBJETIVO: Catálogo público y tabla administrativa de productos, conectados al backend.
// Requiere cargar antes js/api.js

// Productos cargados desde el backend (se llena con cargarProductos)
let PRODUCTOS = [];

// Consulta GET /api/v1/productos y guarda el resultado en PRODUCTOS
async function cargarProductos() {
    PRODUCTOS = await obtenerProductos();
    return PRODUCTOS;
}

// Muestra un mensaje (cargando / error / vacío) dentro de un contenedor
function mostrarMensajeEn(contenedorId, texto, esError = false) {
    const contenedor = document.getElementById(contenedorId);
    if (!contenedor) return;
    contenedor.innerHTML = `<p style="${esError ? "color:#dc2626;" : ""}">${escaparHTML(texto)}</p>`;
}

// Renderiza productos en un contenedor (Tienda pública)
function renderizarProductos(contenedorId, lista = PRODUCTOS) {
    const contenedor = document.getElementById(contenedorId);
    if (!contenedor) return;

    contenedor.innerHTML = "";

    if (lista.length === 0) {
        contenedor.innerHTML = "<p>No hay productos disponibles.</p>";
        return;
    }

    lista.forEach(p => {
        const art = document.createElement("article");
        art.className = "item-producto";
        art.innerHTML = `
            <img src="${escaparHTML(p.imagen || IMG_PLACEHOLDER)}" alt="${escaparHTML(p.nombre)}" class="foto-producto"
                 onerror="this.onerror=null;this.src=IMG_PLACEHOLDER;">
            <h3>${escaparHTML(p.nombre)}</h3>
            <p>${escaparHTML(p.descripcion || "")}</p>
            <p class="precio">$${Number(p.precio || 0).toLocaleString("es-CL")}</p>
            <a href="detalle-producto.html?id=${encodeURIComponent(p.id)}" class="btn-accion">Ver detalle</a>
        `;
        contenedor.appendChild(art);
    });
}

// Obtiene el ID desde la URL (?id=1)
function obtenerIdDesdeURL() {
    const params = new URLSearchParams(window.location.search);
    return parseInt(params.get("id"));
}

/* ==========================================================================
   RENDERIZADO Y ACCIONES: TABLA ADMINISTRATIVA DE PRODUCTOS (BACKEND)
   ========================================================================== */
document.addEventListener("DOMContentLoaded", async () => {
    const tablaCuerpo = document.querySelector(".tabla-datos tbody");
    if (!tablaCuerpo) return;

    // Función para consultar los productos al backend y pintarlos
    async function cargarProductosEnTabla() {
        tablaCuerpo.innerHTML = `<tr><td colspan="7" style="text-align:center;">Cargando productos desde el servidor...</td></tr>`;

        try {
            // GET /api/v1/productos (los más nuevos primero)
            const productos = (await obtenerProductos()).sort((a, b) => b.id - a.id);

            tablaCuerpo.innerHTML = "";

            if (productos.length === 0) {
                tablaCuerpo.innerHTML = `<tr><td colspan="7" style="text-align:center;">No hay productos registrados.</td></tr>`;
                return;
            }

            productos.forEach((item) => {
                const fila = document.createElement("tr");

                const stockCritico = item.stockCritico;
                const esCritico = stockCritico != null && item.stock <= stockCritico;
                let badgeEstado = '<span class="badge-alerta badge-normal">Normal</span>';

                if (item.precio === 0) {
                    badgeEstado = '<span class="badge-alerta badge-normal">FREE</span>';
                } else if (esCritico) {
                    badgeEstado = `<span class="badge-alerta badge-critico">Crítico (≤${stockCritico})</span>`;
                }

                fila.innerHTML = `
                    <td><strong>${escaparHTML(item.codigo)}</strong></td>
                    <td>${escaparHTML(item.nombre)}</td>
                    <td>${escaparHTML(item.categoria || "General")}</td>
                    <td>$${Number(item.precio || 0).toLocaleString("es-CL")}</td>
                    <td>${item.stock}</td>
                    <td>${badgeEstado}</td>
                    <td>
                        <button type="button" class="btn-tabla btn-editar" data-id="${item.id}">Editar</button>
                        <button type="button" class="btn-tabla btn-eliminar" data-id="${item.id}" data-codigo="${escaparHTML(item.codigo)}">Eliminar</button>
                    </td>
                `;

                tablaCuerpo.appendChild(fila);
            });

        } catch (err) {
            console.error("Error al cargar productos:", err);
            tablaCuerpo.innerHTML = `<tr><td colspan="7" style="text-align:center; color:red;">${escaparHTML(err.message)}</td></tr>`;
        }
    }

    // Cargar los productos al iniciar la página
    await cargarProductosEnTabla();

    // Delegación de eventos: editar y eliminar directamente contra el backend
    tablaCuerpo.addEventListener("click", async (e) => {
        const boton = e.target.closest("button[data-id]");
        if (!boton) return;

        const id = boton.getAttribute("data-id");

        // Editar: el formulario de producto carga los datos y hace PUT
        if (boton.classList.contains("btn-editar")) {
            window.location.href = `admin-nuevo-producto.html?id=${encodeURIComponent(id)}`;
            return;
        }

        // Eliminar: DELETE /api/v1/productos/{id}
        if (boton.classList.contains("btn-eliminar")) {
            const codigo = boton.getAttribute("data-codigo");

            if (confirm(`¿Estás seguro de que deseas eliminar el producto ${codigo}?`)) {
                try {
                    await eliminarProducto(id);
                } catch (err) {
                    // 404 = ya no existía: igual se refresca la tabla
                    if (err.status !== 404) {
                        alert("No se pudo eliminar el producto: " + err.message);
                        return;
                    }
                }
                await cargarProductosEnTabla();
            }
        }
    });
});
