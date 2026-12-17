# Arquitectura de seguridad — VORANIX

Objetivo principal: proteger los datos de streamers, influencers y creadores,
especialmente las credenciales de sus cuentas (Twitch, YouTube, Kick, TikTok,
Instagram, Discord). Este documento describe lo que existe hoy, lo que está
bien y lo que falta.

## 1. Capas de defensa

| Capa | Qué protege | Estado |
|------|-------------|--------|
| **Transporte** | HTTPS en todo el sitio (Firebase Hosting) | Activo |
| **Identidad** | Firebase Authentication (email + contraseña) | Activo |
| **Autorización de datos** | Reglas de Firestore y Storage por rol y por dueño | Activo |
| **Secretos del servidor** | Secret Manager de Firebase (`defineSecret`) para claves OAuth y SMTP | Activo |
| **Tokens de terceros** | Documentos `…/privado/tokens`, con lectura bloqueada para clientes | Activo |
| **Abuso de la API** | App Check (verifica que las peticiones vienen de tu sitio) | **No activo** |
| **Cabeceras del navegador** | Content-Security-Policy, HSTS, X-Frame-Options | **No configuradas** |
| **Auditoría** | Registro de quién cambió qué y cuándo | Parcial |

## 2. Qué está bien

- **Roles en el servidor:** las reglas de Firestore leen `users/{uid}.roles` y
  `active`. Un cliente no puede darse un rol a sí mismo.
- **Capitanes acotados a su equipo:** `isCapitanDe(juego)` limita a cada
  capitán a su propio roster.
- **Tokens OAuth fuera del alcance del cliente:** los tokens de Twitch, YouTube,
  Kick, TikTok, Instagram y Discord viven en `…/privado/tokens` y `…/Auth/{id}`.
  Las reglas no permiten leerlos desde el navegador, y solo las Cloud Functions
  (con el SDK de Admin) los usan.
- **Secretos fuera del código:** `SMTP_PASS`, `TWITCH_CLIENT_SECRET`, etc. están
  en Secret Manager, no en el repositorio.
- **Escritura de vinculación protegida:** `twitchLogin` ya no se escribe desde el
  cliente; lo escribe el servidor después de verificar OAuth.
- **Clave de Firebase pública:** la `apiKey` que aparece en el código es normal
  en una app web; la protección real son las reglas.

## 3. Riesgos encontrados (ordenados por importancia)

1. **Sin App Check.** Cualquiera con la `apiKey` puede llamar a Firestore y
   Storage desde su propio script. Las reglas limitan qué puede leer o escribir,
   pero no bloquean el abuso masivo (consumo de cuota y costo).
   *Acción:* activar App Check con reCAPTCHA Enterprise o Turnstile.

2. **Cabeceras de seguridad ausentes.** `firebase.json` solo fija `Cache-Control`.
   Sin CSP, una inyección de script en cualquier página podría leer la sesión.
   *Acción:* agregar `Content-Security-Policy`, `Strict-Transport-Security` y
   `X-Frame-Options: DENY` en `firebase.json`. Requiere listar los dominios de
   CDN que usa el sitio (gstatic, cdnjs, Google Fonts, Twitch, YouTube).

3. **Capturas de reportes con lectura pública.** `reportes/` se puede leer sin
   login. La URL trae un token largo, pero quien tenga el enlace ve la imagen.
   *Acción:* mover a lectura solo para staff, o borrar las capturas cuando el bug
   esté resuelto.

4. **Portales con control solo en la interfaz.** Los portales ocultan o muestran
   paneles según el rol en JavaScript. Eso es comodidad, no seguridad: la
   protección real debe estar en las reglas (ya lo está para los datos).
   *Acción:* revisar que cada colección sensible tenga regla de rol, no solo
   botón oculto.

5. **Cifrado en reposo.** Firestore y Storage cifran los datos en reposo por
   defecto (Google los administra). Los tokens OAuth no están cifrados a nivel de
   campo: quien tuviera acceso de lectura al proyecto de Firebase podría leerlos.
   *Acción:* restringir el acceso al proyecto de Firebase a pocas cuentas con
   MFA, y rotar tokens si alguien sale del equipo.

6. **Cuentas de servicio y claves locales.** `scripts/serviceAccountKey.json`
   da acceso total al proyecto. Está en `.gitignore`, pero si se copia a otro
   computador o a un chat, el riesgo es total.
   *Acción:* usar una cuenta de servicio por persona, con el rol mínimo, y
   revocarla al salir del equipo.

7. **Autenticación de administradores.** No hay verificación en dos pasos
   obligatoria para cuentas con rol `admin`.
   *Acción:* activar MFA (TOTP) en Firebase Authentication para admin y editor.

## 4. Capas que recomiendo, en orden

1. **MFA para admin y editor** (rápido, alto impacto).
2. **App Check** en Firestore, Storage y Functions.
3. **Cabeceras de seguridad** en `firebase.json`, probadas primero en una rama.
4. **Mover `reportes/` a lectura de staff** y limpiar capturas viejas.
5. **Registro de auditoría:** una colección `auditoria` que guarde quién cambió
   roles, tokens o datos de streamers, escrita solo por las Functions.
6. **Revisión periódica:** cada 3 meses, revisar cuentas activas, roles y
   tokens de OAuth; rotar secretos (`firebase functions:secrets:set`).

## 5. Qué no requiere cambios

- Mantener las reglas de Firestore y Storage tal como están: son el control
  principal y están bien escritas.
- Mantener los tokens fuera del cliente.
- Mantener la `apiKey` pública: no es un secreto.
