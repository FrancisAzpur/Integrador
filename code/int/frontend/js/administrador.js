console.log("✅ administrador.js cargado");

document.addEventListener("DOMContentLoaded", function() {
    const logoutBtn = document.getElementById("logout-btn");
    if (logoutBtn) {
        logoutBtn.addEventListener("click", function(event) {
            event.preventDefault(); // evita el comportamiento del enlace

            console.log("🔴 Clic en cerrar sesión detectado"); // depuración
            localStorage.clear(); // limpia todo
            sessionStorage.clear();

            window.location.href = "loginAdministrador.html"; // redirige
        });
    }
});
