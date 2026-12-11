# 03. Diseño de base de datos

## Motor y ubicación

SQLite mediante `better-sqlite3`. El archivo se crea en `server/data/chess.db` al arrancar el servidor. El esquema de referencia está en `database/schema.sql`.

## Diagrama entidad-relación

```mermaid
erDiagram
  USERS ||--o{ GAMES : owns
  USERS {
    int id PK
    string username UK
    string email UK
    string password_hash
    datetime created_at
  }
  GAMES {
    string id PK
    int owner_user_id FK
    string white_name
    string black_name
    string initial_fen
    string moves_json
    string current_fen
    string status
    string result
    string end_reason
    datetime created_at
    datetime updated_at
  }
```

## Tabla `users`

| Campo | Tipo | Regla | Descripción |
|---|---|---|---|
| `id` | INTEGER | PK autoincremental | Identificador |
| `username` | TEXT | NOT NULL, UNIQUE, COLLATE NOCASE | Nombre visible y acceso |
| `email` | TEXT | NOT NULL, UNIQUE, COLLATE NOCASE | Correo normalizado |
| `password_hash` | TEXT | NOT NULL | Hash bcrypt; nunca contraseña original |
| `created_at` | TEXT | DEFAULT CURRENT_TIMESTAMP | Fecha de creación |

## Tabla `games`

| Campo | Tipo | Regla | Descripción |
|---|---|---|---|
| `id` | TEXT | PK | UUID |
| `owner_user_id` | INTEGER | FK → users.id, NOT NULL | Cuenta propietaria |
| `white_name` | TEXT | NOT NULL | Nombre del jugador de blancas |
| `black_name` | TEXT | NOT NULL | Nombre del jugador de negras |
| `initial_fen` | TEXT | NOT NULL | Posición inicial |
| `moves_json` | TEXT | NOT NULL, default `[]` | Lista de movimientos UCI |
| `current_fen` | TEXT | NOT NULL | FEN resultante cacheado |
| `status` | TEXT | active/finished | Estado de la partida |
| `result` | TEXT | nullable | `1-0`, `0-1` o `1/2-1/2` |
| `end_reason` | TEXT | nullable | Jaque mate, tablas o rendición |
| `created_at` | TEXT | CURRENT_TIMESTAMP | Creación |
| `updated_at` | TEXT | CURRENT_TIMESTAMP | Última actualización |

## Relaciones y cardinalidad

Un usuario puede tener muchas partidas (1:N). Cada partida pertenece a un solo usuario. Los dos jugadores se guardan como nombres porque la modalidad inicial es local y comparten dispositivo; en una modalidad online se deben sustituir/acompañar por identificadores de usuario para cada color.

## Integridad

- `FOREIGN KEY` con `ON DELETE CASCADE` para que al borrar una cuenta se borren sus partidas.
- `UNIQUE` en usuario y correo para evitar duplicados.
- `CHECK` en `status` limita valores admitidos.
- Índice por dueño y fecha de actualización para cargar el historial.
- Las consultas de la API están parametrizadas.
- `moves_json` se valida al leer y reconstruir; un historial corrupto no se usa silenciosamente.

## Migraciones

El MVP crea tablas con `CREATE TABLE IF NOT EXISTS`. Para cambios futuros se recomienda introducir una tabla `schema_migrations` con número de versión y scripts incrementales. No modificar tablas de producción manualmente sin respaldo.
