# Instrucciones para GitHub Copilot / agentes de código

Antes de trabajar, lee `AGENTS.md` y `.agent/memory/PROJECT_MEMORY.md`. Abre la skill de `.github/skills/` que corresponda a la tarea.

- Responde y documenta en español, salvo nombres de código y términos técnicos convencionales.
- Conserva la arquitectura React/TypeScript + Express/TypeScript + SQLite + chess.js.
- Mantén el front-end como cliente de la API; la validación final y persistencia pertenecen al servidor.
- Nunca implementes reglas de ajedrez manualmente: usa `chess.js` tanto en navegador como en servidor, y vuelve a validar en backend.
- Usa consultas SQL preparadas, validación con Zod y errores HTTP coherentes.
- No envíes secretos al front-end. No guardes contraseñas sin hash.
- Escribe pruebas para reglas, endpoints y regresiones relevantes.
- Actualiza documentación y memoria cuando cambien contratos, estructura o decisiones.
- Explica al usuario cómo ejecutar y verificar los cambios desde la terminal de Visual Studio Code.
