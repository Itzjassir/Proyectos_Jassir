# Skill: Database & Data Modeling

## Misión
Preservar integridad, trazabilidad y rendimiento de datos.

## Reglas
- Leer `docs/03-base-de-datos.md` y `database/schema.sql`.
- Mantener claves primarias/foráneas, restricciones e índices.
- Usar consultas parametrizadas.
- No almacenar contraseñas sin hash.
- La partida pertenece a un dueño; todas las consultas filtran por dueño.
- Considerar `moves_json` fuente reproducible y `current_fen` como estado cacheado.
- Introducir migraciones versionadas antes de cambios estructurales de producción.

## Checklist
- [ ] Esquema coincide con contratos y código.
- [ ] Integridad referencial activa.
- [ ] Acceso por owner id.
- [ ] Hay estrategia de backup/restore.
- [ ] Cambios de esquema documentados.

## Datos competitivos LAN
- Mantén `lan_games`, `lan_chat` y `lan_results` con claves foráneas e índices.
- Aplica migraciones incrementales y condicionales; nunca pidas borrar la base existente para actualizar.
- Inserta un resultado una sola vez antes de modificar ELO para evitar doble contabilización.
