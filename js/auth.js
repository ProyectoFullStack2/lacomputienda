// ARCHIVO: js/auth.js
// OBJETIVO: Inicio de sesión del panel de administración (login.html).
// La sesión se maneja en js/sesion.js, que debe cargarse ANTES que este archivo.

// --------------------------------------------------------------------------
// Cuenta de administrador de demostración.
// ATENCIÓN: se valida en el navegador y sus credenciales son visibles para cualquiera
// que abra este archivo, por lo tanto NO es segura. Cuando exista un administrador real
// en la base de datos, cambia PERMITIR_ADMIN_DEMO a false para desactivarla.
// --------------------------------------------------------------------------
const PERMITIR_ADMIN_DEMO = true;
const ADMIN_DEMO = { correo: "admin@gmail.com", clave: "ADMIN12D" };

function esAdminDemo(correo, clave) {
    return PERMITIR_ADMIN_DEMO && correo === ADMIN_DEMO.correo && clave === ADMIN_DEMO.clave;
}

document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("formLogin");
    if (!form) return;

    const errorMsg = document.getElementById("errorMsg");
    const mostrarError = (texto) => {
        if (errorMsg) {
            errorMsg.textContent = texto;
            errorMsg.style.display = "block";
        } else {
            alert(texto);
        }
    };

    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (errorMsg) errorMsg.style.display = "none";

        const correo = document.getElementById("correo").value.trim().toLowerCase();
        const clave = document.getElementById("clave").value;

        if (!correo || !clave) {
            mostrarError("Debes ingresar correo y contraseña.");
            return;
        }

        if (esAdminDemo(correo, clave)) {
            guardarSesionAdmin({ nombre: "Administrador", correo: correo, rol: "Administrador" });
            window.location.href = "admin-home.html";
            return;
        }

        try {
            const { data, error } = await window.db
                .from("usuarios")
                .select("*")
                .eq("correo", correo)
                .single();

            if (error || !data) {
                mostrarError("Credenciales incorrectas.");
                return;
            }

            if (data.password !== clave) {
                mostrarError("Credenciales incorrectas.");
                return;
            }

            if (data.rol !== "Administrador") {
                mostrarError("Este usuario no tiene permisos de administrador.");
                return;
            }

            guardarSesionAdmin(data);
            window.location.href = "admin-home.html";
        } catch (err) {
            console.error("Error de autenticación:", err);
            mostrarError("Ocurrió un error al intentar iniciar sesión.");
        }
    });
});
