# Memoria del proyecto — Ajedrez Studio

> Documento de contexto persistente. Leer antes de realizar cambios de arquitectura o funcionalidades.

## Identidad

- Nombre: **Ajedrez Studio**.
- Tipo: aplicación web full-stack de ajedrez.
- Idioma principal de interfaz/documentación: español.
- Entorno de desarrollo esperado: Visual Studio Code, terminal integrada, npm.
- Nivel de explicación: claro, didáctico y paso a paso, sin ocultar decisiones técnicas.

## Objetivo de producto

Permitir que una persona cree una cuenta y guarde partidas en las que dos jugadores comparten dispositivo y alternan los turnos en el mismo tablero.

## Alcance implementado en el MVP

- Registro e inicio de sesión con JWT.
- Usuarios almacenados con hash bcrypt.
- Crear/listar/abrir/eliminar partidas.
- Tablero interactivo con selección de casillas y resaltado de destinos.
- Tablero con 8 filas y 8 columnas explícitas de igual proporción, coordenadas alineadas y animación corta al ejecutar una jugada nueva.
- Reglas completas delegadas a `chess.js`.
- Historial UCI almacenado y SAN generado desde la partida reconstruida.
- Deshacer último movimiento, rendición y persistencia.
- SQLite local.

## Fuera de alcance actual

No hay motor IA/Stockfish, matchmaking público, multijugador por Internet ni torneos. El chat, reloj, ELO e historial están disponibles en la modalidad LAN incorporada en v1.1.0.

## Stack fijado

- Front-end: React, TypeScript, Vite.
- Reglas de ajedrez en cliente y servidor: chess.js.
- Back-end: Node.js, Express 5, TypeScript.
- Base de datos: SQLite con better-sqlite3.
- Validación: Zod.
- Auth: bcryptjs + JWT.
- Pruebas de servicio: Node test runner con tsx.

## Rutas importantes

- `client/src/App.tsx`: entrada y navegación de alto nivel.
- `client/src/components/ChessBoard.tsx`: tablero, interacción y animación de movimiento.
- `client/src/components/GamePanel.tsx`: pantalla de partida.
- `client/src/api/client.ts`: solicitudes HTTP y token.
- `server/src/app.ts`: middlewares y rutas.
- `server/src/routes/auth.routes.ts`: endpoints de autenticación.
- `server/src/routes/games.routes.ts`: endpoints de partidas.
- `server/src/services/chess.service.ts`: reconstrucción, validación y resultado.
- `server/src/db/database.ts`: inicialización de SQLite.
- `database/schema.sql`: esquema documentado.

## Modelo de datos

`users` (1) → (N) `games`. La partida tiene un usuario dueño y dos nombres locales (`white_name`, `black_name`). `moves_json` guarda secuencia UCI; `current_fen` es caché; FEN y SAN se reconstruyen desde `initial_fen` + UCI.

## Reglas de implementación

1. El backend es la autoridad para cada movimiento.
2. No implementar movimientos manualmente.
3. Al cambiar el estado, reconstruir desde historial y `chess.js`.
4. Verificar `owner_user_id` en todas las rutas privadas de partidas.
5. Usar consultas parametrizadas y Zod.
6. No almacenar contraseñas en claro.
7. Actualizar tests, docs y memoria con cambios relevantes.

## Cómo ejecutar

1. `npm install` en la raíz.
2. Copiar `server/.env.example` a `server/.env` y cambiar JWT_SECRET.
3. `npm run dev`.
4. Abrir `http://localhost:5173`.
5. `npm test` y `npm run build` para revisar calidad.

## Pendientes conocidos / deuda técnica

- El front-end conserva el token en localStorage: migrar a cookie HttpOnly si se publica.
- La base de datos usa inicialización `CREATE TABLE IF NOT EXISTS`; introducir migraciones versionadas antes de cambios de esquema importantes.
- Añadir pruebas de integración de API y E2E.
- El juego local no soporta sincronización entre dispositivos.
- Verificar en entorno Windows destino la disponibilidad de binarios/compilación de better-sqlite3.

## Convenciones de trabajo

- Nombres de variables y funciones en inglés cuando coincidan con términos del código; textos de UI/documentación en español.
- Componentes React con PascalCase.
- Archivos de rutas y servicios con kebab-case.
- Preferir funciones pequeñas y validación explícita.
- Explicar cada cambio con lista de archivos, instrucciones de ejecución y prueba realizada.


## Ampliación multijugador LAN (v1.1.0)
- Modo LAN mediante Socket.IO: crear sala con código de seis dígitos y unirse desde otro dispositivo en la misma red.
- El servidor valida los movimientos con chess.js y autentica sockets mediante JWT.
- Funcionalidades añadidas: reloj por jugador con incremento, chat, ranking ELO e historial de enfrentamientos.
- La API se enlaza a 0.0.0.0 y anuncia direcciones IPv4 LAN. Vite también debe ser accesible en la red local.
- Persistencia: tablas lan_games, lan_chat y lan_results; columna users.elo agregada mediante migración compatible.
- Limitación actual: salas activas y relojes viven en memoria del proceso; al reiniciar el servidor se pierden las salas en curso, aunque historial y resultados se conservan.
