// Menú y pie de página UNICOS para todo el sitio.
// Para cambiar un enlace del menú o del pie, edita SOLO este archivo.
// Cada página solo tiene dos marcadores: <div id="site-menu"></div> dentro
// del <header> y <div id="site-footer"></div> al final del <body>.
(function () {
    var MENU = `<div class="menu">
        <div class="menu-content">
            <button type="button" class="menu-toggle" id="menu-toggle" aria-label="Abrir menú" aria-expanded="false">☰</button>
            <a href="/index.html"><img class="logo" src="/imagenes/logopng.png" alt="VORANIX"></a>
            <nav class="navbar">
                <ul>
                    <li><a href="/index.html">Inicio</a></li>
                    <li class="nav-dropdown">
                        <button type="button" class="nav-dropdown-toggle">Quiénes Somos <i class="fas fa-chevron-down"></i></button>
                        <ul class="nav-dropdown-menu">
                            <li><a href="/pages/nosotros.html">Nosotros</a></li>
                            <li><a href="/pages/proyectos.html">Proyectos</a></li>
                        </ul>
                    </li>
                    <li><a href="/pages/reglamento.html">Reglamento</a></li>
                    <li><a href="/pages/rosters.html">Rosters</a></li>
                    <li><a href="/pages/creadores-voranix.html">Creadores Voranix</a></li>
                    <li><a href="/pages/patrocinadores.html">Patrocinadores</a></li>
                    <li><a href="/pages/contacto.html">Contacto</a></li>
                    <li class="nav-dropdown admin-access">
                        <button type="button" class="nav-dropdown-toggle"><i class="fas fa-lock" style="font-size:9px;margin-right:6px;"></i>Acceso <i class="fas fa-chevron-down"></i></button>
                        <ul class="nav-dropdown-menu">
                            <li><a href="/pages/creadores.html"><i class="fas fa-star" style="font-size:9px;margin-right:6px;"></i>Portal Creadores</a></li>
                            <li><a href="/pages/roster-portal.html"><i class="fas fa-users" style="font-size:9px;margin-right:6px;"></i>Portal Roster</a></li>
                            <li><a href="/pages/influencer-portal.html"><i class="fas fa-hashtag" style="font-size:9px;margin-right:6px;"></i>Portal Influencers</a></li>
                            <li><a href="/admin/admin.html"><i class="fas fa-lock" style="font-size:9px;margin-right:6px;"></i>Admin</a></li>
                        </ul>
                    </li>
                </ul>
            </nav>
        </div>
    </div>`;
    var FOOTER = `<footer class="footer">
    <div class="footer-inner container">
        <div class="footer-brand">
            <div class="footer-brand-head">
                <img src="/imagenes/logopng.png" alt="VORANIX" class="footer-logo">
                <span>VORANIX</span>
            </div>
            <p class="footer-tagline">Comunidad y estudio de eventos gamer latino. Jugamos, conectamos y evolucionamos junto a nuestra gente.</p>
            <div class="footer-social">
                <a href="https://discord.gg/jZq9gPSW5T" target="_blank" rel="noopener" aria-label="Discord"><i class="fab fa-discord"></i></a>
                <a href="https://www.instagram.com/voranixstudio/" target="_blank" rel="noopener" aria-label="Instagram"><i class="fab fa-instagram"></i></a>
                <a href="https://www.twitch.tv/voranixstudio" target="_blank" rel="noopener" aria-label="Twitch"><i class="fab fa-twitch"></i></a>
                <a href="https://www.tiktok.com/@voranixstudio" target="_blank" rel="noopener" aria-label="TikTok"><i class="fab fa-tiktok"></i></a>
            </div>
        </div>
        <div class="footer-col">
            <h4>Comunidad</h4>
            <a href="/pages/nosotros.html">Nosotros</a>
            <a href="/pages/reglamento.html">Reglamento</a>
            <a href="/pages/proyectos.html">Proyectos</a>
        </div>
        <div class="footer-col">
            <h4>Competitivo</h4>
            <a href="/pages/rosters.html">Rosters</a>
            <a href="/pages/rivals.html">Voranix Rivals</a>
            <a href="/pages/creadores-voranix.html">Creadores Voranix</a>
            <a href="/pages/patrocinadores.html">Patrocinadores</a>
        </div>
        <div class="footer-col">
            <h4>Contacto</h4>
            <a href="/pages/contacto.html">Escríbenos</a>
            <a href="/pages/privacidad.html">Política de Privacidad</a>
            <a href="/pages/terminos.html">Términos y Condiciones</a>
            <a href="https://discord.gg/jZq9gPSW5T" target="_blank" rel="noopener">Únete al Discord</a>
        </div>
    </div>
    <div class="footer-bottom container">
        <p>© 2026 <span>VORANIX</span> — Todos los derechos reservados</p>
        <p>Sitio desarrollado por <span>AniiSeong</span></p>
    </div>
</footer>`;

    // Páginas de detalle que pertenecen a una sección del menú.
    var ALIAS = {
        "/pages/streamer.html": "/pages/creadores-voranix.html",
        "/pages/influencer.html": "/pages/creadores-voranix.html",
        "/pages/erineo.html": "/pages/proyectos.html",
        "/pages/proyecto.html": "/pages/proyectos.html",
        "/pages/creadores-voranix.html": "/pages/creadores-voranix.html"
    };

    function rutaActual() {
        var p = location.pathname.replace(/\/$/, "/index.html");
        return ALIAS[p] || p;
    }

    function marcarActivo(root) {
        var ruta = rutaActual();
        root.querySelectorAll(".navbar a[href]").forEach(function (a) {
            var href = a.getAttribute("href");
            if (href === ruta) {
                a.classList.add("active");
                var dd = a.closest(".nav-dropdown");
                if (dd) dd.classList.add("active");
            }
        });
    }

    var m = document.getElementById("site-menu");
    if (m) {
        var tmp = document.createElement("div");
        tmp.innerHTML = MENU.trim();
        var menuEl = tmp.firstElementChild;
        m.replaceWith(menuEl);
        marcarActivo(menuEl);
    }

    var f = document.getElementById("site-footer");
    if (f) {
        var tmpF = document.createElement("div");
        tmpF.innerHTML = FOOTER.trim();
        f.replaceWith(tmpF.firstElementChild);
    }
})();
