// Busca archivos de Firebase Storage que ya no están referenciados desde
// ningún documento de Firestore (imágenes de registros borrados, etc.).
//
// Por defecto SOLO LISTA: escribe scripts/storage-huerfanos.json y no borra
// nada. Para borrar de verdad hay que pasar --borrar explícitamente.
// Ignora archivos modificados en los últimos 7 días (podrían estar subidos
// pero aún sin guardar su documento).
//
// Uso (desde la carpeta scripts/, con serviceAccountKey.json):
//   node limpiar-storage-huerfanos.js            -> solo lista
//   node limpiar-storage-huerfanos.js --borrar   -> borra los huérfanos listados
"use strict";

const fs = require("fs");
const path = require("path");
const admin = require("firebase-admin");

const SERVICE_ACCOUNT_PATH = path.join(__dirname, "serviceAccountKey.json");
const RESULT_PATH = path.join(__dirname, "storage-huerfanos.json");
const BUCKET = "voranix-2ecc9.firebasestorage.app";
const DIAS_GRACIA = 7;
const BORRAR = process.argv.includes("--borrar");

if (!fs.existsSync(SERVICE_ACCOUNT_PATH)) {
    console.error(`No encuentro ${SERVICE_ACCOUNT_PATH} (ver scripts/README.md).`);
    process.exit(1);
}

admin.initializeApp({
    credential: admin.credential.cert(require(SERVICE_ACCOUNT_PATH)),
    storageBucket: BUCKET
});

// Recorre un valor y junta todas las cadenas (las URLs de imágenes viven
// como texto dentro de los documentos, en cualquier nivel).
function juntarCadenas(valor, acumulado) {
    if (typeof valor === "string") acumulado.add(valor);
    else if (Array.isArray(valor)) valor.forEach(v => juntarCadenas(v, acumulado));
    else if (valor && typeof valor === "object") Object.values(valor).forEach(v => juntarCadenas(v, acumulado));
    return acumulado;
}

async function main() {
    const db = admin.firestore();
    const bucket = admin.storage().bucket();

    console.log("Leyendo referencias de Firestore...");
    const cadenas = new Set();
    for (const coleccion of await db.listCollections()) {
        const snapshot = await coleccion.get();
        snapshot.docs.forEach(d => juntarCadenas(d.data(), cadenas));
    }
    // Índice de todo el texto para buscar rápido si un archivo aparece en alguna parte.
    const todoElTexto = [...cadenas].join("\n");

    console.log("Listando archivos de Storage...");
    const [archivos] = await bucket.getFiles();
    const limite = Date.now() - DIAS_GRACIA * 24 * 60 * 60 * 1000;

    const huerfanos = [];
    let total = 0, bytesHuerfanos = 0;
    for (const archivo of archivos) {
        total++;
        const nombre = archivo.name;
        if (nombre.endsWith("/")) continue;
        const actualizado = new Date(archivo.metadata.updated || archivo.metadata.timeCreated || 0).getTime();
        if (actualizado > limite) continue;
        const referenciado = todoElTexto.includes(nombre) || todoElTexto.includes(encodeURIComponent(nombre));
        if (!referenciado) {
            const bytes = Number(archivo.metadata.size || 0);
            bytesHuerfanos += bytes;
            huerfanos.push({ nombre, bytes, actualizado: archivo.metadata.updated });
        }
    }

    const resumen = {
        generado: new Date().toISOString(),
        archivosTotales: total,
        huerfanos: huerfanos.length,
        megabytesHuerfanos: +(bytesHuerfanos / 1024 / 1024).toFixed(2),
        listado: huerfanos
    };
    fs.writeFileSync(RESULT_PATH, JSON.stringify(resumen, null, 2), "utf8");
    console.log(`Archivos en Storage: ${total}. Sin referencia (y con más de ${DIAS_GRACIA} días): ${huerfanos.length} (${resumen.megabytesHuerfanos} MB).`);
    console.log(`Detalle en ${RESULT_PATH}`);

    if (!BORRAR) {
        console.log("No se borró nada. Revisa el listado y, si todo está bien, corre con --borrar.");
        process.exit(0);
    }
    let borrados = 0;
    for (const h of huerfanos) {
        try {
            await bucket.file(h.nombre).delete();
            borrados++;
        } catch (e) {
            console.error("No se pudo borrar", h.nombre, e.message);
        }
    }
    console.log(`Borrados: ${borrados} de ${huerfanos.length}.`);
}

main().catch(e => { console.error(e); process.exit(1); });
