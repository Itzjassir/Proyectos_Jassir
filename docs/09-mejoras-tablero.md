# 09. Mejoras visuales del tablero — versión 1.0.1

## Problema corregido

El tablero definía sus ocho columnas, pero dejaba que el navegador calculase las filas implícitamente a partir del contenido. Eso podía hacer que el tamaño de una casilla dependiera del glifo de la pieza que contenía.

## Cambios

- `client/src/styles/global.css`: el tablero ahora declara ocho columnas y ocho filas explícitas con la misma fracción de espacio (`minmax(0, 1fr)`). Cada botón conserva una relación 1:1.
- `client/src/styles/global.css`: las coordenadas superiores e inferiores usan el mismo margen izquierdo que ocupa la columna de rangos; así, cada letra queda centrada sobre su columna.
- `client/src/components/ChessBoard.tsx`: se añade una animación de 260 ms que desplaza visualmente la pieza desde la casilla de origen hasta la de destino.
- `client/src/components/GamePanel.tsx`: se entrega al tablero el último movimiento UCI y el total de movimientos para animar solo una jugada nueva confirmada por el servidor.
- En el enroque se anima también la torre. La promoción y la captura al paso conservan la validación existente de `chess.js`.
- Al deshacer, abrir una partida ya iniciada o respetar `prefers-reduced-motion`, no se reproduce una animación nueva.

## Validación

Se realizó una transpilación de sintaxis TypeScript/JSX de los dos componentes modificados. No se completó `npm run build` en el entorno de preparación porque la instalación de dependencias agotó el tiempo disponible. El build debe ejecutarse en el equipo de desarrollo después de aplicar el paquete.
