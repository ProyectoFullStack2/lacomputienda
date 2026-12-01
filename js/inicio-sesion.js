// ARCHIVO: js/inicio-sesion.js
// OBJETIVO: Inicio de sesión de clientes (Inicio-sesion.html).
// Requiere cargar antes js/sesion.js y js/auth.js

document.addEventListener("DOMContentLoaded", function () {
    const formulario = document.querySelector("form");
    const mensaje = document.getElementById("mensajeFormulario");
    if (!formulario) return;

    const botonIngresar = formulario.querySelector("button[type='submit']");

    // Muestra un mensaje dentro del formulario (en lugar de alert) y enfoca el campo con problema
    function mostrarMensaje(texto, campo) {
        mensaje.textContent = texto;
        mensaje.className = "mensaje-formulario es-error";
        if (campo) campo.focus();
    }

    formulario.addEventListener("submit", async function (evento) {
        evento.preventDefault();
        mensaje.className = "mensaje-formulario";
        mensaje.textContent = "";

        const correoInput = document.getElementById("correo");
        const passwordInput = document.getElementById("password");

        if (!correoInput || !passwordInput) return;

        const correo = correoInput.value.trim();
        const password = passwordInput.value;

        if (correo === "") {
            mostrarMensaje("El correo es requerido.", correoInput);
            return;
        }
        if (correo.length > 100) {
            mostrarMensaje("El correo no puede superar los 100 caracteres.", correoInput);
            return;
        }

        const dominiosPermitidos = ["@duoc.cl", "@profesor.duoc.cl", "@gmail.com"];
        const esDominioValido = dominiosPermitidos.some(dominio => correo.endsWith(dominio));

        if (!esDominioValido) {
            mostrarMensaje("Solo se permiten correos con @duoc.cl, @profesor.duoc.cl y @gmail.com", correoInput);
            return;
        }

        if (password === "") {
            mostrarMensaje("La contraseña es requerida.", passwordInput);
            return;
        }
        if (password.length < 4 || password.length > 10) {
            mostrarMensaje("La contraseña debe tener entre 4 y 10 caracteres.", passwordInput);
            return;
        }

        // Cuenta de administrador de demostración (definida en js/auth.js).
        // Antes solo redirigía: ahora guarda la sesión para poder entrar a las páginas protegidas.
        if (esAdminDemo(correo.toLowerCase(), password)) {
            guardarSesionAdmin({ nombre: "Administrador", correo: correo.toLowerCase(), rol: "Administrador" });
            window.location.href = "admin-home.html";
            return;
        }

        botonIngresar.disabled = true;

        try {
            const { data, error } = await window.db
                .from('usuarios')
                .select('*')
                .eq('correo', correo)
                .single();

            // Mismo mensaje para "correo no registrado" y "contraseña incorrecta":
            // así no se revela qué correos tienen cuenta.
            if (error || !data || data.password !== password) {
                mostrarMensaje("Correo o contraseña incorrectos.", passwordInput);
                return;
            }

            guardarSesionUsuario(data);   // se guarda sin la contraseña
            window.location.href = "index.html";

        } catch (err) {
            console.error("Error al conectar con Supabase:", err);
            mostrarMensaje("Ocurrió un error inesperado al intentar iniciar sesión.");
        } finally {
            botonIngresar.disabled = false;
        }
    });
});
