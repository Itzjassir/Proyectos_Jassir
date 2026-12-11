# Changelog del proyecto

## 1.0.0 — MVP inicial

- Base full-stack React/TypeScript + Express/TypeScript + SQLite.
- Registro/login, gestión de partidas locales, tablero y reglas chess.js.
- Documentación funcional/técnica, agente principal, memoria y skills.

## 1.0.1 — Ajustes visuales del tablero

- Se fijaron ocho filas y ocho columnas iguales para conservar la simetría del tablero.
- Se alinearon las coordenadas de archivos y rangos con las casillas.
- Se incorporó una animación breve de deslizamiento para cada pieza movida, incluido el movimiento de la torre durante el enroque.
- Se evita animar la reconstrucción inicial de una partida o la acción de deshacer.
- Se respeta `prefers-reduced-motion`.

## 1.1.0 - Multijugador LAN
- Socket.IO con salas privadas y autenticación JWT.
- Reloj por jugador, incremento, chat, ranking ELO e historial de enfrentamientos.
- Acceso de desarrollo desde otros dispositivos de la misma red.

## 2026-12-07 — UI y perfil de jugador
- La partida LAN reutiliza `ChessBoard`, el mismo componente visual de la partida local.
- El regreso desde multijugador y perfil usa botones visibles.
- Los movimientos LAN se presentan por número de jugada, blancas y negras en columnas.
- El historial principal ocupa todo el ancho disponible.
- Se añadió perfil editable (nombre y avatar) y cinco títulos con marcos desbloqueables.
