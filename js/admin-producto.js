// ARCHIVO: js/admin-producto.js
// OBJETIVO: Formulario de producto (crear con POST / editar con PUT) conectado al backend.
// Modo creación: admin-nuevo-producto.html
// Modo edición:  admin-nuevo-producto.html?id=5
// Requiere cargar antes js/api.js

document.addEventListener("DOMContentLoaded", async () => {
    const form = document.getElementById("formNuevoProducto");

    const inputCodigo = document.getElementById("codigoProducto");
    const inputNombre = document.getElementById("nombreProducto");
    const inputDescripcion = document.getElementById("descripcionProducto");
    const inputPrecio = document.getElementById("precioProducto");
    const inputStock = document.getElementById("stockProducto");
    const inputStockCritico = document.getElementById("stockCriticoProducto");
    const inputImagen = document.getElementById("imagenProducto");
    const selectCategoria = document.getElementById("categoriaProducto");

    const errorCodigo = document.getElementById("errorCodigo");
    const errorNombre = document.getElementById("errorNombre");
    const errorDescripcion = document.getElementById("errorDescripcion");
    const errorPrecio = document.getElementById("errorPrecio");
    const errorStock = document.getElementById("errorStock");
    const errorStockCritico = document.getElementById("errorStockCritico");
    const errorImagen = document.getElementById("errorImagen");
    const errorCategoria = document.getElementById("errorCategoria");
    const mensajeExito = document.getElementById("mensajeExito");

    const titulo = document.getElementById("tituloFormulario");
    const botonGuardar = form.querySelector("button[type='submit']");

    // ¿Se está editando un producto existente? (?id=...)
    const idEdicion = new URLSearchParams(window.location.search).get("id");

    // Si la categoría del producto no existe en el select, se agrega para poder editarlo
    function asegurarOpcionCategoria(valor) {
        if (valor && ![...selectCategoria.options].some(o => o.value === valor)) {
            const opcion = document.createElement("option");
            opcion.value = valor;
            opcion.textContent = valor;
            selectCategoria.appendChild(opcion);
        }
    }

    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        let esValido = true;

        // Limpiar errores previos
        errorCodigo.textContent = "";
        errorNombre.textContent = "";
        errorDescripcion.textContent = "";
        errorPrecio.textContent = "";
        errorStock.textContent = "";
        errorStockCritico.textContent = "";
        if (errorImagen) errorImagen.textContent = "";
        errorCategoria.textContent = "";
        mensajeExito.style.display = "none";

        // 1. Código
        const valCodigo = inputCodigo.value.trim().toUpperCase();
        if (!valCodigo) {
            errorCodigo.textContent = "El código del producto es obligatorio.";
            esValido = false;
        } else if (valCodigo.length < 3) {
            errorCodigo.textContent = "El código debe tener al menos 3 caracteres.";
            esValido = false;
        }

        // 2. Nombre
        const valNombre = inputNombre.value.trim();
        if (!valNombre) {
            errorNombre.textContent = "El nombre del producto es obligatorio.";
            esValido = false;
        } else if (valNombre.length > 100) {
            errorNombre.textContent = "El nombre no puede superar los 100 caracteres.";
            esValido = false;
        }

        // 3. Descripción
        const valDescripcion = inputDescripcion.value.trim();
        if (valDescripcion.length > 500) {
            errorDescripcion.textContent = "La descripción no puede superar los 500 caracteres.";
            esValido = false;
        }

        // 4. Precio
        const valPrecioRaw = inputPrecio.value.trim();
        const valPrecio = parseFloat(valPrecioRaw);
        if (valPrecioRaw === "" || isNaN(valPrecio)) {
            errorPrecio.textContent = "El precio es obligatorio.";
            esValido = false;
        } else if (valPrecio < 0) {
            errorPrecio.textContent = "El precio no puede ser negativo.";
            esValido = false;
        }

        // 5. Stock
        const valStockRaw = inputStock.value.trim();
        const valStock = Number(valStockRaw);
        if (valStockRaw === "" || isNaN(valStock)) {
            errorStock.textContent = "El stock es obligatorio.";
            esValido = false;
        } else if (!Number.isInteger(valStock) || valStock < 0) {
            errorStock.textContent = "El stock debe ser un número entero mayor o igual a 0.";
            esValido = false;
        }

        // 6. Stock Crítico
        const valCriticoRaw = inputStockCritico.value.trim();
        let valCritico = null;
        if (valCriticoRaw !== "") {
            valCritico = Number(valCriticoRaw);
            if (isNaN(valCritico) || !Number.isInteger(valCritico) || valCritico < 0) {
                errorStockCritico.textContent = "El stock crítico debe ser un número entero mayor o igual a 0.";
                esValido = false;
            }
        }

        // 7. Imagen (opcional; la columna de la base de datos admite hasta 255 caracteres)
        const valImagen = inputImagen ? inputImagen.value.trim() : "";
        if (valImagen.length > 255) {
            if (errorImagen) errorImagen.textContent = "La URL de la imagen no puede superar los 255 caracteres.";
            esValido = false;
        }

        // 8. Categoría
        if (!selectCategoria.value) {
            errorCategoria.textContent = "Debe seleccionar una categoría.";
            esValido = false;
        }

        // Si es válido, enviar al backend
        if (esValido) {
            // Nombres de campo idénticos a la entidad Producto del backend
            const datosProducto = {
                codigo: valCodigo,
                nombre: valNombre,
                descripcion: valDescripcion || null,
                precio: Math.round(valPrecio),
                stock: valStock,
                stockCritico: valCritico !== null ? valCritico : 5,
                imagen: valImagen || null,
                categoria: selectCategoria.value
            };

            botonGuardar.disabled = true;

            try {
                // El backend responde con un error 500 genérico si el código se repite
                // (restricción UNIQUE), así que se comprueba antes de enviar.
                const existentes = await obtenerProductos();
                const codigoRepetido = existentes.some(
                    p => p.codigo === valCodigo && String(p.id) !== String(idEdicion)
                );
                if (codigoRepetido) {
                    errorCodigo.textContent = "Ya existe un producto registrado con este código.";
                    return;
                }

                if (idEdicion) {
                    await actualizarProducto(idEdicion, datosProducto);   // PUT
                } else {
                    await crearProducto(datosProducto);                   // POST
                }

                let avisoCritico = "";
                if (valCritico !== null && valStock <= valCritico) {
                    avisoCritico = " ⚠️ Atención: El stock ingresado está en nivel crítico.";
                }

                if (idEdicion) {
                    mensajeExito.textContent = `✅ ¡Producto "${valNombre}" actualizado correctamente!${avisoCritico}`;
                    mensajeExito.style.display = "block";
                    setTimeout(() => { window.location.href = "admin-productos.html"; }, 1500);
                } else {
                    mensajeExito.textContent = `✅ ¡Producto "${valNombre}" guardado correctamente!${avisoCritico}`;
                    mensajeExito.style.display = "block";
                    form.reset();
                }

            } catch (err) {
                console.error("Error al guardar el producto:", err);
                if (err.status === 404) {
                    alert("El producto que intentas editar ya no existe.");
                } else if (err.status === 400) {
                    alert("El servidor rechazó los datos. Revisa los campos del formulario.");
                } else if (err.status === 500) {
                    alert("El servidor no pudo guardar el producto. Verifica que el código no esté repetido.");
                } else {
                    alert("No se pudo guardar el producto: " + err.message);
                }
            } finally {
                botonGuardar.disabled = false;
            }
        }
    });

    // Modo edición: precargar el formulario con los datos actuales (GET /{id})
    if (idEdicion) {
        if (titulo) titulo.textContent = "Editar Producto";
        document.title = "La CompuTienda - Editar Producto";
        botonGuardar.textContent = "ACTUALIZAR PRODUCTO";
        botonGuardar.disabled = true;

        try {
            const producto = await obtenerProductoPorId(idEdicion);

            inputCodigo.value = producto.codigo || "";
            inputNombre.value = producto.nombre || "";
            inputDescripcion.value = producto.descripcion || "";
            inputPrecio.value = producto.precio ?? "";
            inputStock.value = producto.stock ?? "";
            inputStockCritico.value = producto.stockCritico ?? "";
            if (inputImagen) inputImagen.value = producto.imagen || "";
            asegurarOpcionCategoria(producto.categoria);
            selectCategoria.value = producto.categoria || "";

            botonGuardar.disabled = false;
        } catch (err) {
            alert(err.status === 404 ? "El producto que intentas editar no existe." : err.message);
            window.location.href = "admin-productos.html";
        }
    }
});
