// ARCHIVO: js/registro.js
// OBJETIVO: Registro de nuevos clientes (registro.html).

document.addEventListener("DOMContentLoaded", function () {
    const formulario = document.querySelector(".formulario-registro");
    const mensaje = document.getElementById("mensajeFormulario");
    if (!formulario) return;

    const botonRegistrar = formulario.querySelector("button[type='submit']");

    // Muestra un mensaje dentro del formulario (en lugar de alert) y enfoca el campo con problema
    function mostrarError(texto, campo) {
        mensaje.textContent = texto;
        mensaje.className = "mensaje-formulario es-error";
        if (campo) campo.focus();
    }

    formulario.addEventListener("submit", async function (evento) {
        evento.preventDefault();
        mensaje.className = "mensaje-formulario";
        mensaje.textContent = "";

        const nombreInput = document.getElementById("nombre");
        const correoInput = document.getElementById("correo");
        const correoConfInput = document.getElementById("correo-conf");
        const passwordInput = document.getElementById("password");
        const passwordConfInput = document.getElementById("password-conf");

        const nombre = nombreInput.value.trim();
        const correo = correoInput.value.trim();
        const correoConf = correoConfInput.value.trim();
        const password = passwordInput.value;
        const passwordConf = passwordConfInput.value;
        const telefono = document.getElementById("telefono") ? document.getElementById("telefono").value.trim() : "";
        const region = document.getElementById("region") ? document.getElementById("region").value : "";
        const comuna = document.getElementById("comuna") ? document.getElementById("comuna").value : "";

        if (nombre === "") {
            mostrarError("El nombre completo es requerido.", nombreInput);
            return;
        }
        if (nombre.length > 100) {
            mostrarError("El nombre no puede superar los 100 caracteres.", nombreInput);
            return;
        }

        if (correo === "") {
            mostrarError("El correo es requerido.", correoInput);
            return;
        }
        if (correo.length > 100) {
            mostrarError("El correo no puede superar los 100 caracteres.", correoInput);
            return;
        }

        const dominiosPermitidos = ["@duoc.cl", "@profesor.duoc.cl", "@gmail.com"];
        const esDominioValido = dominiosPermitidos.some(dominio => correo.endsWith(dominio));

        if (!esDominioValido) {
            mostrarError("Solo se permiten correos con @duoc.cl, @profesor.duoc.cl y @gmail.com", correoInput);
            return;
        }

        if (correo !== correoConf) {
            mostrarError("Los correos electrónicos no coinciden.", correoConfInput);
            return;
        }

        if (password === "") {
            mostrarError("La contraseña es requerida.", passwordInput);
            return;
        }
        if (password.length < 4 || password.length > 10) {
            mostrarError("La contraseña debe tener entre 4 y 10 caracteres.", passwordInput);
            return;
        }

        if (password !== passwordConf) {
            mostrarError("Las contraseñas no coinciden.", passwordConfInput);
            return;
        }

        // --- GUARDAR EN SUPABASE ---
        botonRegistrar.disabled = true;

        try {
            const { error } = await window.db
                .from('usuarios')
                .insert([
                    {
                        nombre: nombre,
                        correo: correo,
                        password: password,
                        telefono: telefono,
                        region: region,
                        comuna: comuna
                    }
                ]);

            if (error) {
                console.error("Error de Supabase:", error);
                // 23505 = violación de restricción UNIQUE (correo ya registrado)
                if (error.code === "23505") {
                    mostrarError("Ya existe una cuenta registrada con este correo.", correoInput);
                } else {
                    mostrarError("Hubo un error al registrar: " + error.message);
                }
                return;
            }

            formulario.reset();
            mensaje.className = "mensaje-formulario es-exito";
            mensaje.textContent = "✅ ¡Registro exitoso! Ya puedes ";
            const enlace = document.createElement("a");
            enlace.href = "Inicio-sesion.html";
            enlace.textContent = "iniciar sesión";
            mensaje.append(enlace, ".");

        } catch (err) {
            console.error("Error inesperado:", err);
            mostrarError("Ocurrió un error inesperado.");
        } finally {
            botonRegistrar.disabled = false;
        }
    });
});
