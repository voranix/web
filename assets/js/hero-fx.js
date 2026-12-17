// Esfera de partículas del hero de la home. Cada punto representa una
// persona de VORANIX (streamer, creador, equipo, proyecto). En reposo, la
// esfera gira y algunos puntos destellan. Al acercar el mouse, la esfera se
// dispersa y aparece el texto que explica qué es cada punto. Respeta
// prefers-reduced-motion (dibuja un cuadro fijo, sin animación).

const REDUCIR_MOVIMIENTO = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

const COLORES = [[123, 44, 255], [255, 46, 147], [34, 211, 238], [255, 138, 43]];

export function iniciarEsfera(canvas, caption) {
    const ctx = canvas.getContext("2d");
    const N = window.innerWidth < 720 ? 650 : 1300;
    const golden = Math.PI * (3 - Math.sqrt(5));
    const puntos = [];
    for (let i = 0; i < N; i++) {
        const y = 1 - (i / (N - 1)) * 2;
        const r = Math.sqrt(1 - y * y);
        const theta = golden * i;
        puntos.push({
            x: Math.cos(theta) * r,
            y,
            z: Math.sin(theta) * r,
            fase: Math.random() * Math.PI * 2,
            velocidad: 0.6 + Math.random() * 1.4,
            // Un 9% de los puntos destella con más fuerza.
            destello: Math.random() < 0.05,
            color: COLORES[Math.floor(Math.random() * COLORES.length)]
        });
    }

    let w = 0, h = 0, dpr = 1, angulo = 0, raf = 0;
    let dispersion = 0, dispersionObjetivo = 0;
    let mx = 0, my = 0, objetivoX = 0, objetivoY = 0;
    let encima = false, velocidadMouse = 0, ultimoX = null, ultimoY = null;

    function redimensionar() {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        w = canvas.clientWidth;
        h = canvas.clientHeight;
        canvas.width = w * dpr;
        canvas.height = h * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function dibujar(tiempo) {
        ctx.clearRect(0, 0, w, h);
        const radio = Math.min(w, h) * 0.34;
        const cx = w / 2 + mx * 14;
        const cy = h / 2 + my * 14;
        const cos = Math.cos(angulo), sin = Math.sin(angulo);
        const tilt = 0.32, ct = Math.cos(tilt), st = Math.sin(tilt);

        // La dispersión sube al pasar el mouse y baja suavemente al salir.
        dispersion += (dispersionObjetivo - dispersion) * 0.08;

        for (const p of puntos) {
            // Posición base: rotación en Y, luego inclinación en X.
            let x = p.x * cos + p.z * sin;
            let z = -p.x * sin + p.z * cos;
            let y = p.y * ct - z * st;
            z = p.y * st + z * ct;

            // Dispersión: cada punto se aleja del centro con su propio ritmo,
            // así la esfera se "expande" de forma orgánica, no como un bloque.
            const empuje = dispersion * (0.35 + 0.35 * (0.5 + 0.5 * Math.sin(tiempo * 0.002 * p.velocidad + p.fase)));
            // Ondas: una ola recorre la superficie y deforma levemente el radio,
            // así la esfera no se ve como un bloque rígido. Con el mouse encima,
            // la ola se hace más grande.
            const ola = Math.sin(y * 4.2 + tiempo * 0.0011) * 0.045
                      + Math.sin(x * 3.1 - tiempo * 0.0007 + p.fase * 0.05) * 0.03;
            const k = 1 + empuje + ola * (1 + dispersion * 2);
            const px = cx + x * radio * k;
            const py = cy + y * radio * k;

            // Titileo: cada punto respira a su propio ritmo; los destellos
            // suben mucho más su brillo en un pulso corto.
            const onda = Math.sin(tiempo * 0.0016 * p.velocidad + p.fase);
            let brillo = 0.3 + 0.25 * onda;
            let tam = 0.8 + (z + 1) * 0.35;
            // Los destellos se nota: el punto crece, brilla casi blanco y se
            // dibuja una estrella de 4 puntas encima.
            let pico = 0;
            if (p.destello) {
                pico = Math.pow(Math.max(0, Math.sin(tiempo * 0.0008 * p.velocidad + p.fase * 3)), 6);
                brillo += pico * 1.2;
                tam += pico * 2.6;
            }
            const profundidad = Math.max(0.15, (z + 1) / 2);
            const alpha = Math.min(1, brillo * profundidad + 0.05);
            ctx.fillStyle = `rgba(${p.color[0]},${p.color[1]},${p.color[2]},${alpha})`;
            ctx.beginPath();
            ctx.arc(px, py, tam, 0, Math.PI * 2);
            ctx.fill();

            if (pico > 0.05) {
                const [r, g, b] = p.color;
                // Halo de color alrededor del destello.
                ctx.fillStyle = `rgba(${r},${g},${b},${0.35 * pico})`;
                ctx.beginPath();
                ctx.arc(px, py, tam * 2.2, 0, Math.PI * 2);
                ctx.fill();
                // Núcleo casi blanco.
                ctx.fillStyle = `rgba(255,255,255,${0.9 * pico})`;
                ctx.beginPath();
                ctx.arc(px, py, tam * 0.9, 0, Math.PI * 2);
                ctx.fill();
                // Estrella de 4 puntas.
                const largo = tam * (1.6 + pico * 3.2);
                const ancho = tam * 0.28;
                ctx.fillStyle = `rgba(${r},${g},${b},${0.85 * pico})`;
                ctx.beginPath();
                ctx.moveTo(px, py - largo);
                ctx.lineTo(px + ancho, py - ancho);
                ctx.lineTo(px + largo, py);
                ctx.lineTo(px + ancho, py + ancho);
                ctx.lineTo(px, py + largo);
                ctx.lineTo(px - ancho, py + ancho);
                ctx.lineTo(px - largo, py);
                ctx.lineTo(px - ancho, py - ancho);
                ctx.closePath();
                ctx.fill();
            }
        }
    }

    // Reloj propio: con el mouse encima avanza más lento (cámara lenta).
    let reloj = 0, ultimoT = null;
    function cuadro(tiempo) {
        const dt = ultimoT === null ? 0 : Math.min(50, tiempo - ultimoT);
        ultimoT = tiempo;
        reloj += dt * (encima ? 0.1 : 1);
        angulo += encima ? 0.0008 : 0.0022;
        mx += (objetivoX - mx) * 0.05;
        my += (objetivoY - my) * 0.05;
        // La velocidad del mouse agrega un empujón extra que se apaga solo.
        velocidadMouse *= 0.9;
        if (encima) dispersionObjetivo = 0.45 + Math.min(0.35, velocidadMouse * 0.02);
        dibujar(reloj);
        raf = requestAnimationFrame(cuadro);
    }

    redimensionar();
    window.addEventListener("resize", redimensionar);

    // Solo cuenta como "encima" cuando el mouse está dentro de la esfera,
    // no en todo el recuadro del canvas.
    function salirDeEsfera() {
        if (!encima) return;
        encima = false;
        dispersionObjetivo = 0;
        ultimoX = ultimoY = null;
        caption?.classList.remove("is-visible");
    }
    // Los eventos se escuchan en el contenedor del hero, no en el canvas:
    // el texto y los botones están encima del canvas y se quedarían con el mouse.
    const zona = canvas.closest(".header") || canvas.parentElement;
    zona.addEventListener("pointerleave", () => {
        salirDeEsfera();
        objetivoX = objetivoY = 0;
    });
    zona.addEventListener("pointermove", (e) => {
        const r = canvas.getBoundingClientRect();
        const px = e.clientX - r.left, py = e.clientY - r.top;
        objetivoX = (px / r.width - 0.5) * 2;
        objetivoY = (py / r.height - 0.5) * 2;
        const cx = w / 2 + mx * 14, cy = h / 2 + my * 14;
        const radio = Math.min(w, h) * 0.34;
        const dentro = Math.hypot(px - cx, py - cy) <= radio;
        if (dentro && !encima) {
            encima = true;
            caption?.classList.add("is-visible");
        } else if (!dentro) {
            salirDeEsfera();
        }
        if (ultimoX !== null && encima) velocidadMouse += Math.hypot(px - ultimoX, py - ultimoY);
        ultimoX = px;
        ultimoY = py;
    });

    if (REDUCIR_MOVIMIENTO) {
        dibujar(0);
    } else {
        raf = requestAnimationFrame(cuadro);
        document.addEventListener("visibilitychange", () => {
            cancelAnimationFrame(raf);
            if (!document.hidden) raf = requestAnimationFrame(cuadro);
        });
    }
}

// Arranque desde index.html.
export function iniciarHero() {
    const esfera = document.getElementById("hero-sphere");
    if (esfera) iniciarEsfera(esfera, document.getElementById("hero-sphere-caption"));
}
