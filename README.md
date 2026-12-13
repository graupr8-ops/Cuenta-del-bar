# Cuenta del Bar — versión independiente (sin cuentas de Claude)

Esta es una app completa (servidor + web) para que tus compañeras entren sin necesitar
ninguna cuenta: solo abren el enlace y escriben su nombre.

## Qué es cada archivo
- `server.js` — el servidor (Node.js + Express). Guarda los datos en memoria mientras el
  servidor está encendido (cada noche, al crear una cuenta nueva, empieza de cero).
- `public/index.html` — toda la app (lo que ve la gente en el móvil).
- `package.json` — la lista de dependencias (solo `express`).

## Cómo probarla en tu propio ordenador (opcional)
1. Instala [Node.js](https://nodejs.org) si no lo tienes (versión 18 o más reciente).
2. Abre una terminal en esta carpeta y ejecuta:
   ```
   npm install
   npm start
   ```
3. Abre `http://localhost:3000` en el navegador.

## Cómo ponerla online para que la usen tus compañeras
Necesitas subir estos tres archivos a un servicio que ejecute aplicaciones Node.js.
Hay varias plataformas con un plan gratuito (sin necesidad de tarjeta en muchas de
ellas) que permiten hacerlo conectando un repositorio de GitHub o subiendo los
archivos directamente, por ejemplo **Render**, **Railway**, **Fly.io** o **Glitch**.
Como estas plataformas y sus condiciones cambian con frecuencia, te recomiendo
buscar en el momento de desplegarla "desplegar app Node.js gratis [nombre de la
plataforma]" para seguir los pasos tal cual están ahora, o pedírmelo en el chat y
te guío paso a paso con la que elijas.

Una vez desplegada, te darán una URL pública (algo como
`https://cuenta-del-bar.onrender.com`) — ese es el enlace que compartes con tus
compañeras. Nadie necesita cuenta de nada: solo abrir el enlace y escribir su nombre.

## Limitación a tener en cuenta
Los datos se guardan en memoria, no en una base de datos permanente. Si el servidor
se reinicia (algunos planes gratuitos "duermen" la app si no se usa un rato y tarda
unos segundos en despertar la próxima vez), las cuentas abiertas se perderían. Para
el uso que le vas a dar (una cuenta por noche) no debería ser un problema.
