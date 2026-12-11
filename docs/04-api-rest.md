# 04. Contrato de API REST

Base local: `http://localhost:3000/api`. Todas las respuestas de error siguen la forma `{ "message": "..." }`. Para endpoints protegidos se requiere `Authorization: Bearer <token>`.

## Salud

| Método | Ruta | Acceso | Respuesta |
|---|---|---|---|
| GET | `/health` | Público | `{ status: "ok", service: "..." }` |

## Autenticación

| Método | Ruta | Body | Respuesta |
|---|---|---|---|
| POST | `/auth/register` | `{ username, email, password }` | `{ user, token }` |
| POST | `/auth/login` | `{ identifier, password }` | `{ user, token }` |
| GET | `/auth/me` | Sin body | `{ user }` |

Reglas de registro: usuario entre 3 y 24 caracteres (letras, números y `_`), correo válido y contraseña entre 8 y 72 caracteres.

## Partidas (todas protegidas)

| Método | Ruta | Body | Respuesta |
|---|---|---|---|
| GET | `/games` | — | `{ games: Game[] }` |
| POST | `/games` | `{ whiteName, blackName }` | `{ game }` |
| GET | `/games/:id` | — | `{ game }` |
| POST | `/games/:id/moves` | `{ uci }` | `{ game }` |
| POST | `/games/:id/undo` | — | `{ game }` |
| POST | `/games/:id/resign` | — | `{ game }` |
| DELETE | `/games/:id` | — | HTTP 204 |

El movimiento UCI debe tener formato `e2e4`, `g1f3` o promoción, por ejemplo `a7a8q`. El servidor vuelve a validar la legalidad con `chess.js`.

## Modelo `Game`

```json
{
  "id": "uuid",
  "whiteName": "Jugador 1",
  "blackName": "Jugador 2",
  "fen": "posición FEN actual",
  "turn": "w",
  "status": "active",
  "result": null,
  "endReason": null,
  "moves": ["e2e4", "e7e5"],
  "sanMoves": ["e4", "e5"],
  "createdAt": "fecha ISO/SQLite",
  "updatedAt": "fecha ISO/SQLite"
}
```

## Códigos de estado

- `200`: consulta o acción exitosa.
- `201`: recurso creado.
- `204`: recurso eliminado.
- `400`: datos o movimiento inválido.
- `401`: token ausente, inválido o vencido.
- `404`: partida no encontrada para esa cuenta.
- `409`: duplicado o conflicto con estado actual.
- `429`: demasiados intentos de autenticación.
- `500`: error interno no esperado.

## Ejemplo de movimiento

```bash
curl -X POST http://localhost:3000/api/games/UUID/moves \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"uci":"e2e4"}'
```

En Windows PowerShell puede usarse `Invoke-RestMethod` o la extensión REST Client de VS Code.
