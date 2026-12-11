# Backlog de Ajedrez Studio

## Hecho en MVP

- [x] Estructura de monorepo client/server.
- [x] Registro y login.
- [x] Tablero 8×8 con selección y movimientos posibles.
- [x] Validación de reglas mediante chess.js en cliente y servidor.
- [x] Guardado SQLite, historial UCI/SAN y reanudación.
- [x] Deshacer, rendición y eliminación.
- [x] Documentación de arquitectura, BD, API, UX, calidad y seguridad.
- [x] Agente principal, memoria y skills.
- [x] Corregir la proporción uniforme del tablero, alinear coordenadas y animar el movimiento de piezas.

## Próximas tareas sugeridas

- [ ] Probar instalación desde cero en Windows con Node.js LTS.
- [ ] Añadir tests de integración para auth y ownership.
- [ ] Añadir Playwright para el flujo completo.
- [ ] Añadir exportación PGN.
- [ ] Mejorar el tablero con drag & drop.
- [ ] Integrar Stockfish como rival opcional.
- [ ] Diseñar invitaciones y WebSocket antes de implementar partidas online.

## Regla del backlog

No marcar una tarea como terminada hasta probarla y actualizar `PROJECT_MEMORY.md` y documentación aplicable.


## Multijugador LAN v1.1.0
- [x] Crear salas privadas LAN por código.
- [x] Sincronizar movimientos y turnos por Socket.IO.
- [x] Añadir reloj con incremento validado en servidor.
- [x] Añadir chat de sala persistente.
- [x] Añadir ranking ELO simplificado e historial LAN.
- [ ] Añadir recuperación automática de salas tras reinicio del servidor.
- [ ] Añadir pruebas de integración Socket.IO y pruebas de concurrencia.
- [ ] Probar en dos dispositivos físicos y validar reglas de firewall de Windows.
