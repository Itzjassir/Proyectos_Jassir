# 05. Diseño UX/UI

## Dirección visual

Interfaz de estilo editorial/deportivo: fondo azul carbón, superficies azul pizarra, acentos dorados y tablero en tonos crema/verde. El estilo evita elementos decorativos que distraigan de la lectura del tablero.

## Arquitectura de pantallas

1. **Acceso:** registro e inicio de sesión.
2. **Panel principal:** bienvenida, formulario de nueva partida e historial.
3. **Partida:** jugadores, tablero, estado, acciones e historial de movimientos.

## Principios de experiencia

- El turno activo debe ser visible junto al nombre del jugador.
- La selección de pieza y destinos legales debe distinguirse mediante un resalte.
- Una captura debe poder identificarse sin depender exclusivamente del color.
- Las 64 casillas deben conservar una proporción idéntica: ocho columnas y ocho filas iguales.
- Las coordenadas se alinean con el borde exacto de cada columna y fila.
- Cada movimiento nuevo se representa con una transición corta de origen a destino; el enroque anima rey y torre.
- La animación respeta la preferencia del sistema para reducir movimiento y no se reproduce al deshacer.
- La promoción abre un selector de dama, torre, alfil y caballo.
- Jaque y fin de partida deben producir mensajes claros.
- Deshacer y rendirse están separados visualmente; rendirse requiere confirmación.
- Los errores de API se muestran junto a la sección que los produjo.
- En móvil el panel de movimientos pasa debajo del tablero.

## Accesibilidad

- Casillas como botones con `aria-label`.
- Controles operables con teclado de forma natural.
- Formularios con etiquetas visibles.
- Contraste suficiente entre piezas, casillas y estados.
- No comunicar el turno solo mediante color.

## Mejoras UX futuras

- Arrastrar y soltar piezas además de seleccionar casillas.
- Sonidos opcionales con control de silencio.
- Reloj de partida y configuración de tiempo.
- Orientación invertida para que negras queden abajo.
- Tema claro/oscuro y preferencias guardadas.
- Tutorial de primeros movimientos.
