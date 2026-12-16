// Efectos del hero de la home: esfera de partículas en movimiento, ondas de
// audio y control de música. Todo es opcional: si algo no existe en la
// página, se ignora. Respeta prefers-reduced-motion (dibuja un frame fijo).

const REDUCIR_MOVIMIENTO = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

// ---------- Esfera de partículas ----------
function iniciarEsfera(canvas) {
    const ctx = canvas.getContext("2d");
    const N = window.innerWidth < 720 ? 700 : 1500;
    const puntos = [];
    // Distribución uniforme sobre la esfera (Fibonacci sphere).
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) {
        const y = 1 - (i / (N - 1)) * 2;
        const r = Math.sqrt(1 - y * y);
        const theta = golden * i;
        puntos.push({ x: Math.cos(theta) * r, y, z: Math.sin(theta) * r, t: Math.random() });
    }
    const colores = [[123, 44, 255], [255, 46, 147], [34, 211, 238]];
    let w = 0, h = 0, dpr = 1, angulo = 0, mx = 0, my = 0, raf = 0;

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
        const radio = Math.min(w, h) * 0.36;
        const cx = w / 2 + mx * 18;
        const cy = h / 2 + my * 18;
        const cos = Math.cos(angulo), sin = Math.sin(angulo);
        const tilt = 0.35;
        const ct = Math.cos(tilt), st = Math.sin(tilt);
        // Pulso suave del tamaño de la esfera
        const pulso = 1 + Math.sin(tiempo / 1600) * 0.025;

        for (const p of puntos) {
            // Rotación en Y, luego inclinación en X
            let x = p.x * cos + p.z * sin;
            let z = -p.x * sin + p.z * cos;
            let y = p.y * ct - z * st;
            z = p.y * st + z * ct;
            const escala = (z + 2) / 3;
            const px = cx + x * radio * pulso;
            const py = cy + y * radio * pulso;
            const c = colores[Math.floor(p.t * colores.length)];
            const alpha = Math.max(0.08, Math.min(1, (z + 1) / 2));
            ctx.fillStyle = `rgba(${c[0]},${c[1]},${c[2]},${alpha * 0.95})`;
            const tam = 0.6 + escala * 1.5;
            ctx.beginPath();
            ctx.arc(px, py, tam, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    function cuadro(tiempo) {
        angulo += 0.0022;
        mx += ((window.__heroMx || 0) - mx) * 0.05;
        my += ((window.__heroMy || 0) - my) * 0.05;
        dibujar(tiempo);
        raf = requestAnimationFrame(cuadro);
    }

    redimensionar();
    window.addEventListener("resize", redimensionar);
    canvas.addEventListener("pointermove", (e) => {
        const r = canvas.getBoundingClientRect();
        window.__heroMx = ((e.clientX - r.left) / r.width - 0.5) * 2;
        window.__heroMy = ((e.clientY - r.top) / r.height - 0.5) * 2;
    });
    if (REDUCIR_MOVIMIENTO) {
        dibujar(0);
    } else {
        raf = requestAnimationFrame(cuadro);
        document.addEventListener("visibilitychange", () => {
            if (document.hidden) cancelAnimationFrame(raf);
            else raf = requestAnimationFrame(cuadro);
        });
    }
}

// ---------- Ondas de audio ----------
// Sin música cargada, las barras se mueven con una onda simulada. Con
// música reproduciéndose, usan el analizador real del audio.
function iniciarOndas(canvas, getAnalyser) {
    const ctx = canvas.getContext("2d");
    const BARRAS = 64;
    let w = 0, h = 0, dpr = 1, raf = 0;
    const datos = new Uint8Array(128);

    function redimensionar() {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        w = canvas.clientWidth;
        h = canvas.clientHeight;
        canvas.width = w * dpr;
        canvas.height = h * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function cuadro(tiempo) {
        ctx.clearRect(0, 0, w, h);
        const analyser = getAnalyser();
        if (analyser) analyser.getByteFrequencyData(datos);
        const ancho = w / BARRAS;
        for (let i = 0; i < BARRAS; i++) {
            let nivel;
            if (analyser) {
                nivel = datos[Math.floor((i / BARRAS) * 96)] / 255;
            } else {
                nivel = (Math.sin(tiempo / 260 + i * 0.35) * 0.5 + 0.5) * (Math.sin(tiempo / 900 + i * 0.12) * 0.3 + 0.7) * 0.55;
            }
            const alto = Math.max(3, nivel * h);
            const t = i / BARRAS;
            ctx.fillStyle = t < 0.5
                ? `rgba(${Math.round(123 + (255 - 123) * t * 2)},${Math.round(44 + (46 - 44) * t * 2)},${Math.round(255 + (147 - 255) * t * 2)},0.9)`
                : `rgba(255,46,147,0.9)`;
            ctx.fillRect(i * ancho + ancho * 0.2, (h - alto) / 2, ancho * 0.6, alto);
        }
        raf = requestAnimationFrame(cuadro);
    }

    redimensionar();
    window.addEventListener("resize", redimensionar);
    if (REDUCIR_MOVIMIENTO) {
        cuadro(0);
        cancelAnimationFrame(raf);
    } else {
        raf = requestAnimationFrame(cuadro);
    }
}

// ---------- Música de fondo ----------
// El navegador no permite reproducir audio sin que la persona lo pida, así
// que la música arranca solo al tocar el botón. El archivo va en
// assets/audio/voranix.mp3 (mp3, loop). Si no existe, el botón avisa.
function iniciarMusica(boton) {
    const RUTA = "/assets/audio/voranix.mp3";
    let audio = null;
    let contexto = null;
    let analyser = null;

    function prepararAnalizador() {
        if (analyser || !audio) return;
        try {
            contexto = new (window.AudioContext || window.webkitAudioContext)();
            const fuente = contexto.createMediaElementSource(audio);
            analyser = contexto.createAnalyser();
            analyser.fftSize = 256;
            fuente.connect(analyser);
            analyser.connect(contexto.destination);
        } catch (e) {
            console.warn("Analizador de audio no disponible", e);
        }
    }

    boton.addEventListener("click", async () => {
        if (!audio) {
            audio = new Audio(RUTA);
            audio.loop = true;
            audio.volume = 0.5;
            audio.addEventListener("error", () => {
                boton.dataset.estado = "sin-archivo";
                boton.querySelector("span").textContent = "Música no disponible";
                audio = null;
            }, { once: true });
        }
        if (boton.dataset.estado === "sin-archivo") return;
        if (audio.paused) {
            prepararAnalizador();
            contexto?.resume?.();
            try {
                await audio.play();
                boton.dataset.estado = "on";
                boton.querySelector("span").textContent = "Música: on";
            } catch (e) {
                console.warn(e);
            }
        } else {
            audio.pause();
            boton.dataset.estado = "off";
            boton.querySelector("span").textContent = "Música: off";
        }
    });

    return () => analyser;
}

// Arranque: se llama desde index.html una vez cargada la página.
export function iniciarHero() {
    const esfera = document.getElementById("hero-sphere");
    if (esfera) iniciarEsfera(esfera);

    let getAnalyser = () => null;
    const musica = document.getElementById("hero-audio-toggle");
    if (musica) getAnalyser = iniciarMusica(musica);

    const ondas = document.getElementById("hero-wave");
    if (ondas) iniciarOndas(ondas, getAnalyser);
}
