# Especificaciones de imágenes — VORANIX

Objetivo: que el sitio pese menos de 1 MB en la primera carga de la home
(hoy `imagenes/` pesa ~22 MB; `header.png` 2.6 MB y `logopng.png` 1.6 MB).

## 1. Formato por tipo de imagen

| Tipo | Formato recomendado | Alternativa | Evitar |
|------|---------------------|-------------|--------|
| Logos, iconos, íconos de marca | **SVG** | PNG transparente | JPG (no tiene transparencia) |
| Fotos (staff, streamers, rosters, avatares) | **WebP** | AVIF (opcional) | PNG (pesa 5 a 10 veces más) |
| Banners, portadas, posters | **WebP** | JPG calidad 80 | PNG |
| Capturas / screenshots | **WebP** | PNG solo si tiene texto pequeño | BMP, TIFF |

Regla práctica: **WebP por defecto**. PNG solo si necesita transparencia y no hay SVG.

## 2. Tamaños máximos y peso objetivo

| Uso | Tamaño exacto (px) | Peso máximo |
|-----|--------------------|-------------|
| Logo (navbar, footer) | SVG, o PNG 512×512 | 40 KB |
| Logo / sello de la home | SVG, o WebP 800×800 | 120 KB |
| Header / fondo de página | 1920×600 WebP | 150 KB |
| Foto de roster / staff | 800×800 WebP (cuadrada) | 80 KB |
| Avatar de streamer / influencer | 256×256 WebP | 20 KB |
| Banner de creador | 1600×400 WebP | 120 KB |
| Poster de evento / proyecto | 800×1200 WebP (3:4) | 150 KB |
| Miniatura de proyecto (lista) | 480×270 WebP (16:9) | 50 KB |
| Captura de reporte de bug | 1280 px de ancho máx. WebP | 300 KB |

Si una imagen supera su peso máximo, bajar la calidad antes de cambiar el tamaño:
WebP calidad 75–82 suele dar buen resultado sin pérdida visible.

## 3. Nombres de archivo

- Minúsculas, sin tildes, sin espacios: `roster-andriuu.webp`, no `Andriuu Foto.jpg`.
- Guiones (`-`), nunca guiones bajos ni espacios.
- Un nombre por imagen, sin fechas ni "final", "final2".

## 4. Cómo convertir (sin instalar nada)

- **Squoosh** (squoosh.app): arrastrar la imagen, elegir WebP, calidad 80, redimensionar, descargar.
- **Por lote, con ImageMagick** (si alguien del equipo lo tiene):
  ```bash
  magick input.jpg -resize 800x800 -quality 80 output.webp
  ```

## 5. Dónde viven las imágenes

- **Hoy:** dentro del repositorio (`imagenes/`). Cada imagen pesada queda en el historial de git para siempre, así que conviene reemplazarlas por versiones WebP.
- **Subidas desde el panel admin:** van a Firebase Storage (ya configurado). Recomendado: redimensionar en el navegador antes de subir (máx. 1200 px, WebP).
- **Si el volumen crece:** un CDN de imágenes (Cloudinary, Cloudflare Images) con redimensionado automático. Es una decisión de costo; pedir presupuesto antes.

## 6. Checklist antes de subir

- [ ] Formato correcto (WebP, o SVG para logos)
- [ ] Tamaño dentro de la tabla
- [ ] Peso dentro del máximo
- [ ] Nombre en minúsculas con guiones
- [ ] Texto alternativo (`alt`) definido para el sitio
