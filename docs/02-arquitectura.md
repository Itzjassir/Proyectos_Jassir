# 02. Arquitectura de software

## Estilo

Arquitectura cliente-servidor por capas. El front-end gestiona presentación e interacción; el back-end es la autoridad para permisos, reglas de negocio y persistencia.

```mermaid
flowchart LR
  U[Jugador] --> UI[React + TypeScript]
  UI -->|HTTP / JSON| API[Express REST API]
  API --> AUTH[Autenticación JWT]
  API --> GAME[Servicio de partidas]
  GAME --> CHESS[chess.js: validación reglamentaria]
  AUTH --> DB[(SQLite)]
  GAME --> DB
```

## Responsabilidades por capa

### Front-end (`client/`)

- Mostrar registro, login, lista de partidas y tablero.
- Mantener el estado visual y selección de casillas.
- Mostrar destinos legales calculados por `chess.js` para facilitar la experiencia.
- Enviar el movimiento UCI a la API.
- No decidir definitivamente el resultado ni guardar FEN enviado por el navegador.

### Back-end (`server/`)

- Validar y firmar sesiones.
- Comprobar la propiedad de cada partida.
- Validar entradas con Zod.
- Reconstruir una partida desde su FEN inicial y movimientos UCI.
- Aplicar el movimiento mediante `chess.js`.
- Guardar el resultado de la reconstrucción en SQLite.

### Persistencia (`database/` y `server/data/`)

- `users`: cuenta y hash de contraseña.
- `games`: dueño, nombres de jugadores, FEN inicial/actual, movimientos, estado y resultado.
- `server/data/chess.db`: archivo creado automáticamente; no se versiona en Git.

## Flujo de un movimiento

```mermaid
sequenceDiagram
  participant J as Jugador
  participant F as React
  participant A as Express API
  participant C as chess.js
  participant D as SQLite
  J->>F: Selecciona origen y destino
  F->>A: POST /api/games/:id/moves {uci}
  A->>A: Verifica JWT y propietario
  A->>D: Lee partida e historial
  A->>C: Reconstruye la partida y valida jugada
  C-->>A: Movimiento SAN/UCI + FEN resultante
  A->>D: Guarda movimientos, FEN y estado
  D-->>A: Confirmación
  A-->>F: Partida actualizada
  F-->>J: Renderiza tablero e historial
```

## Decisiones importantes

- El cliente puede previsualizar movimientos, pero el servidor siempre valida otra vez.
- Se guarda la secuencia UCI para poder reconstruir y auditar la partida.
- La notación SAN se genera al reconstruir; no se confía en SAN enviado por el navegador.
- SQLite es suficiente para un MVP local/de aprendizaje. Un despliegue grande puede migrar a PostgreSQL.
- La partida local tiene dos nombres, pero un dueño de cuenta. Esto no equivale a dos cuentas conectadas.

## Límites y extensibilidad

Para jugar online se debe modelar la identidad de ambos participantes, invitaciones, control de turnos concurrentes, WebSocket, reconexión, caducidad de partidas y protección frente a dos movimientos simultáneos. No basta con exponer el endpoint actual a Internet.
