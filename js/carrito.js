// ARCHIVO: js/carrito.js
// OBJETIVO: Carrito de compras (guardado en localStorage), cupones de descuento y simulación de pago.

// v2: el catálogo ahora viene del backend. Se cambia la clave para no mezclar
// productos de un carrito antiguo (ids del arreglo estático) con los ids reales.
const CLAVE_CARRITO = "carrito_computienda_v2";
const CLAVE_CUPON = "cupon_computienda";

// Cupones válidos y su porcentaje de descuento
const CUPONES_VALIDOS = {
    "TECH10": 0.10,
    "COMPU20": 0.20,
    "BIENVENIDO": 0.05
};

function formatoPesos(valor) {
    return "$" + Number(valor).toLocaleString("es-CL");
}

/* ==========================================================================
   CARRITO Y CUPÓN (almacenamiento)
   ========================================================================== */
function obtenerCarrito() {
    try {
        return JSON.parse(localStorage.getItem(CLAVE_CARRITO)) || [];
    } catch (err) {
        return [];
    }
}

function guardarCarrito(carrito) {
    localStorage.setItem(CLAVE_CARRITO, JSON.stringify(carrito));
    // Un carrito vacío no conserva el cupón aplicado
    if (carrito.length === 0) localStorage.removeItem(CLAVE_CUPON);
    actualizarContadorCarrito();
}

// Devuelve { codigo, porcentaje } del cupón aplicado, o null
function obtenerCuponActivo() {
    const codigo = localStorage.getItem(CLAVE_CUPON);
    if (codigo && Object.hasOwn(CUPONES_VALIDOS, codigo)) {
        return { codigo, porcentaje: CUPONES_VALIDOS[codigo] };
    }
    return null;
}

// Subtotal, descuento del cupón y total a pagar
function calcularTotales(carrito = obtenerCarrito()) {
    const subtotal = carrito.reduce((s, i) => s + i.precio * i.cantidad, 0);
    const cupon = obtenerCuponActivo();
    const descuento = cupon ? Math.round(subtotal * cupon.porcentaje) : 0;
    return { subtotal, cupon, descuento, total: subtotal - descuento };
}

/* ==========================================================================
   ACCIONES DEL CARRITO
   ========================================================================== */
// Recibe el producto completo (tal como lo entrega la API del backend)
function agregarAlCarrito(producto, cantidad = 1) {
    if (!producto) return;
    const carrito = obtenerCarrito();

    const existe = carrito.find(i => i.id === producto.id);
    const enCarrito = existe ? existe.cantidad : 0;

    // No se permite superar el stock disponible (contando lo que ya está en el carrito)
    if (producto.stock != null && enCarrito + cantidad > producto.stock) {
        alert(`Ya tienes ${enCarrito} en el carrito y solo hay ${producto.stock} unidades disponibles de "${producto.nombre}".`);
        return;
    }

    if (existe) {
        existe.cantidad += cantidad;
        existe.stock = producto.stock;
    } else {
        carrito.push({
            id: producto.id,
            nombre: producto.nombre,
            precio: producto.precio,
            imagen: producto.imagen || "",
            stock: producto.stock,
            cantidad
        });
    }

    guardarCarrito(carrito);
    alert(`✅ ${producto.nombre} agregado al carrito`);
}

function eliminarDelCarrito(id) {
    const carrito = obtenerCarrito().filter(i => i.id !== id);
    guardarCarrito(carrito);
    renderizarCarrito();
}

function cambiarCantidad(id, cantidad) {
    const carrito = obtenerCarrito();
    const item = carrito.find(p => p.id === id);
    if (!item) return;

    let nueva = parseInt(cantidad, 10);

    // Campo vacío o texto: se restaura la cantidad anterior (antes el total quedaba en NaN)
    if (Number.isNaN(nueva)) {
        renderizarCarrito();
        return;
    }

    if (nueva <= 0) return eliminarDelCarrito(id);

    if (item.stock != null && nueva > item.stock) {
        alert(`Solo hay ${item.stock} unidades disponibles de "${item.nombre}".`);
        nueva = item.stock;
    }

    item.cantidad = nueva;
    guardarCarrito(carrito);
    renderizarCarrito();
}

function vaciarCarrito() {
    if (confirm("¿Seguro que quieres vaciar el carrito?")) {
        localStorage.removeItem(CLAVE_CARRITO);
        localStorage.removeItem(CLAVE_CUPON);
        renderizarCarrito();
        actualizarContadorCarrito();
    }
}

/* ==========================================================================
   CUPONES
   ========================================================================== */
function aplicarCupon() {
    const entrada = document.getElementById("cupon");
    const mensaje = document.getElementById("mensaje-cupon");
    const codigo = entrada.value.trim().toUpperCase();

    const avisar = (texto, color) => {
        mensaje.textContent = texto;
        mensaje.style.color = color;
    };

    if (codigo === "") {
        avisar("Ingresa un código de cupón.", "var(--color-error)");
        return;
    }

    if (obtenerCarrito().length === 0) {
        avisar("Agrega productos al carrito antes de aplicar un cupón.", "var(--color-error)");
        return;
    }

    if (Object.hasOwn(CUPONES_VALIDOS, codigo)) {
        localStorage.setItem(CLAVE_CUPON, codigo);
        avisar(`✅ Cupón aplicado: ${Math.round(CUPONES_VALIDOS[codigo] * 100)}% de descuento`, "var(--color-exito)");
        entrada.value = "";
        renderizarCarrito();   // el descuento se refleja en el total
    } else {
        avisar("❌ Cupón no válido", "var(--color-error)");
    }
}

function quitarCupon() {
    localStorage.removeItem(CLAVE_CUPON);
    const mensaje = document.getElementById("mensaje-cupon");
    if (mensaje) mensaje.textContent = "";
    renderizarCarrito();
}

/* ==========================================================================
   PAGO (simulado)
   ========================================================================== */
function pagar() {
    const carrito = obtenerCarrito();
    if (carrito.length === 0) {
        alert("🛒 Tu carrito está vacío. Agrega productos antes de pagar.");
        return;
    }

    const { cupon, descuento, total } = calcularTotales(carrito);
    const lineaDescuento = cupon ? `Descuento (${cupon.codigo}): -${formatoPesos(descuento)}\n` : "";

    const confirmar = confirm(
        `¿Confirmar pago de ${formatoPesos(total)}?\n\n` +
        `Productos: ${carrito.length}\n` +
        lineaDescuento +
        `Total: ${formatoPesos(total)}`
    );

    if (confirmar) {
        alert("✅ ¡Pago realizado con éxito! Gracias por tu compra.");
        localStorage.removeItem(CLAVE_CARRITO);
        localStorage.removeItem(CLAVE_CUPON);
        renderizarCarrito();
        actualizarContadorCarrito();
    }
}

/* ==========================================================================
   RENDERIZADO
   ========================================================================== */
function actualizarContadorCarrito() {
    const contador = document.getElementById("contador-carrito");
    if (contador) {
        const total = obtenerCarrito().reduce((s, i) => s + i.cantidad, 0);
        contador.textContent = total;
    }
}

function renderizarCarrito() {
    const tabla = document.getElementById("lista-carrito");
    if (!tabla) return;

    const resumen = document.getElementById("resumen-cupon");
    const carrito = obtenerCarrito();
    tabla.innerHTML = "";

    if (carrito.length === 0) {
        tabla.innerHTML = "<tr><td colspan='6' style='text-align:center;padding:2rem;'>Tu carrito está vacío 🛒</td></tr>";
        document.getElementById("total-carrito").textContent = "$0";
        if (resumen) resumen.innerHTML = "";
        return;
    }

    carrito.forEach(item => {
        const subtotal = item.precio * item.cantidad;
        const maximo = item.stock != null ? `max="${item.stock}"` : "";
        const fila = document.createElement("tr");
        fila.innerHTML = `
            <td><img src="${escaparHTML(item.imagen || IMG_PLACEHOLDER)}" alt="${escaparHTML(item.nombre)}" style="width:60px;border-radius:5px;"
                     onerror="this.onerror=null;this.src=IMG_PLACEHOLDER;"></td>
            <td>${escaparHTML(item.nombre)}</td>
            <td>${formatoPesos(item.precio)}</td>
            <td><input type="number" min="1" ${maximo} value="${item.cantidad}"
                onchange="cambiarCantidad(${item.id}, this.value)"></td>
            <td>${formatoPesos(subtotal)}</td>
            <td><button class="btn-accion" onclick="eliminarDelCarrito(${item.id})">❌</button></td>
        `;
        tabla.appendChild(fila);
    });

    const { subtotal, cupon, descuento, total } = calcularTotales(carrito);

    // Si hay un cupón aplicado se muestra el detalle del descuento sobre el total
    if (resumen) {
        resumen.innerHTML = cupon
            ? `<span>Subtotal: ${formatoPesos(subtotal)}</span>
               <span>Cupón ${escaparHTML(cupon.codigo)} (−${Math.round(cupon.porcentaje * 100)}%): −${formatoPesos(descuento)}</span>
               <button type="button" class="btn-accion" onclick="quitarCupon()">Quitar cupón</button>`
            : "";
    }

    document.getElementById("total-carrito").textContent = formatoPesos(total);
}

document.addEventListener("DOMContentLoaded", actualizarContadorCarrito);
