# Multijugador en red local (LAN)

## Objetivo
Permitir que dos cuentas jueguen desde dispositivos conectados a la misma red local, sin desplegar el servidor en Internet.

## Flujo
1. El anfitrión inicia la API y el cliente con `npm run dev`.
2. La terminal del servidor muestra una dirección LAN IPv4 para abrir Vite desde el segundo equipo.
3. Ambos jugadores inician sesión con cuentas diferentes.
4. El anfitrión crea una sala y comparte el código de seis dígitos.
5. El invitado introduce el código; el servidor asigna blancas al anfitrión y negras al invitado.
6. Los movimientos se envían a Socket.IO y se validan con `chess.js` en el servidor.

## Eventos Socket.IO

| Evento | Dirección | Propósito |
|---|---|---|
| `room:create` | cliente → servidor | Crear sala y definir reloj |
| `room:join` | cliente → servidor | Unirse por código |
| `room:rejoin` | cliente → servidor | Recuperar una sesión de sala mientras vive el proceso |
| `room:state` | servidor → clientes | Estado sincronizado del tablero |
| `room:clock` | servidor → clientes | Actualización del reloj |
| `game:move` | cliente → servidor | Solicitar movimiento legal |
| `chat:send` | cliente → servidor | Enviar mensaje de chat |
| `chat:message` | servidor → clientes | Distribuir mensaje persistido |
| `game:resign` | cliente → servidor | Rendición |
| `room:ended` | servidor → clientes | Resultado final |

## Seguridad
- Socket.IO verifica el JWT durante el handshake.
- El servidor comprueba pertenencia a la sala y turno.
- Los movimientos se aplican con `chess.js` en el servidor.
- El chat limita mensajes a 300 caracteres y solo acepta miembros de la sala.
- Las consultas SQL usan parámetros.

## Persistencia
- `lan_games`: configuración, estado, jugadas y reloj.
- `lan_chat`: mensajes de cada partida.
- `lan_results`: resultados únicos para evitar duplicar ELO.
- `users.elo`: puntuación competitiva inicial de 1200.

La aplicación agrega la columna `elo` mediante una migración condicional al iniciar; por eso es seguro actualizar una base existente sin borrarla.

## Reloj y ELO
El reloj se calcula en el servidor, con tiempo inicial de 3, 5, 10, 15 o 30 minutos y un incremento opcional. ELO usa K=32 y una fórmula estándar simplificada de expectativa de puntuación. Es un ranking inicial de la aplicación, no una certificación FIDE.

## Limitaciones conocidas
- Las salas activas se mantienen en memoria; reiniciar la API desconecta y pierde el estado en vivo. El historial y resultados terminados se conservan en SQLite.
- No se implementa reconexión automática tras reinicio ni persistencia distribuida.
- Para jugar fuera de la misma LAN se necesitaría desplegar el servidor y revisar CORS, HTTPS/WSS, firewall y seguridad de producción.
- Se debe validar el flujo real en dos equipos y añadir pruebas de integración Socket.IO antes de producción.

## Interfaz, perfil y recompensas
- La vista LAN comparte el componente `ChessBoard` con las partidas locales para mantener una única presentación del tablero.
- El registro de movimientos agrupa blancas y negras por número de jugada.
- `/api/profile` permite consultar y actualizar nombre, avatar y título equipado.
- Los cinco títulos y marcos se desbloquean con estadísticas de resultados LAN: 10 victorias, 25 partidas, 100 partidas, 1.000 victorias o 2.000 ELO.
