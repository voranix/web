// Fuente única de verdad para los portales: qué roles entran a cada uno.
// Las reglas de Firestore siguen siendo la protección real; esto decide
// a qué pantalla se manda a cada cuenta.

export const PORTALES = {
    creadores: {
        titulo: "Portal Creadores",
        url: "/pages/creadores.html",
        descripcion: "Proyectos, accesos exclusivos y tu tarjeta de creador.",
        icono: "fas fa-star",
        roles: ["admin", "editor", "creador"]
    },
    roster: {
        titulo: "Portal Roster",
        url: "/pages/roster-portal.html",
        descripcion: "Actividad, equipo y proyectos de tu roster.",
        icono: "fas fa-users",
        roles: ["admin", "editor", "capitan", "segundocapitan", "jugador"]
    },
    influencers: {
        titulo: "Portal Influencers",
        url: "/pages/influencer-portal.html",
        descripcion: "Tu tarjeta, tu paleta y los proyectos en los que participas.",
        icono: "fas fa-hashtag",
        roles: ["admin", "editor", "influencer"]
    },
    admin: {
        titulo: "Panel Admin",
        url: "/admin/admin.html",
        descripcion: "Gestión del sitio: contenido, cuentas y pantalla en vivo.",
        icono: "fas fa-lock",
        roles: ["admin", "editor", "capitan", "segundocapitan"]
    }
};

export function rolesDe(profile) {
    if (!profile) return [];
    return Array.isArray(profile.roles) ? profile.roles : (profile.role ? [profile.role] : []);
}

export function puedeEntrar(profile, key) {
    const portal = PORTALES[key];
    if (!portal || !profile || profile.active === false) return false;
    const roles = rolesDe(profile);
    return portal.roles.some(role => roles.includes(role));
}

export function portalesPermitidos(profile) {
    return Object.keys(PORTALES)
        .filter(key => puedeEntrar(profile, key))
        .map(key => ({ key, ...PORTALES[key] }));
}

// Manda al hub de acceso. Si se indica un portal, el hub entra directo
// después de iniciar sesión. "motivo" permite mostrar un aviso.
export function irAPortales(key, motivo) {
    const params = new URLSearchParams();
    if (key) params.set("ir", key);
    if (motivo) params.set("motivo", motivo);
    const query = params.toString();
    location.replace("/pages/portales.html" + (query ? "?" + query : ""));
}
