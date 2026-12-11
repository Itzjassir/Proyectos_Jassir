# 08. Despliegue y evolución

## Desarrollo local

Usa las instrucciones de `README.md`. Front-end Vite en `5173`, API Express en `3000` y SQLite en `server/data/chess.db`.

## Construcción

```bash
npm run build
```

El servidor compilado queda en `server/dist`; Vite genera `client/dist`. Para un despliegue sencillo, publica el front-end en un hosting estático y el servidor en un servicio Node.js. Configura `CLIENT_URL`, `PORT`, `JWT_SECRET` y almacenamiento persistente para SQLite.

No uses un sistema de archivos efímero para `chess.db`: se perderán partidas al reiniciar o recrear la instancia.

## Roadmap por fases

### Fase 1 — MVP (incluida)

- [x] Registro/login
- [x] Juego local dos jugadores
- [x] Reglas legales con chess.js
- [x] Historial y persistencia SQLite
- [x] Deshacer, rendirse y eliminar
- [x] Memoria, documentación y skills

### Fase 2 — Experiencia de juego

- [ ] Arrastrar y soltar piezas
- [ ] Relojes de ajedrez configurables
- [ ] Sonidos y preferencias visuales
- [ ] Orientación del tablero
- [ ] Exportar/descargar PGN
- [ ] Pruebas E2E Playwright

### Fase 3 — Rival de computadora

- [ ] Integrar Stockfish WebAssembly en un worker
- [ ] Niveles de dificultad y tiempo de análisis
- [ ] Separar evaluación de motor de la validación reglamentaria
- [ ] No enviar la clave del servidor ni confiar en sugerencias del motor como movimientos legales

### Fase 4 — Multijugador online

- [ ] Modelo de invitaciones y participantes vinculados a cuentas
- [ ] WebSocket con autenticación y control de acceso por partida
- [ ] Control de concurrencia y número de versión por partida
- [ ] Reconexión, abandono, timeout y presencia
- [ ] Rate limit y protección contra spam

### Fase 5 — Producto avanzado

- [ ] PostgreSQL y migraciones formales
- [ ] Ranking ELO y perfiles
- [ ] Torneos y salas privadas
- [ ] Análisis de partidas, aperturas y estadísticas
- [ ] Observabilidad, métricas y auditoría

## Decisiones para una migración futura

- Mantener el dominio del ajedrez independiente de la base de datos.
- Formalizar repositorios e interfaces cuando SQLite sea reemplazado.
- Versionar mensajes WebSocket y respuestas de API.
- Añadir migraciones reversibles y despliegue con rollback.
