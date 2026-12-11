# Catálogo de skills

El agente principal en `AGENTS.md` coordina las especialidades. Antes de modificar una parte del sistema, consulta la skill correspondiente:

| Skill | Cuándo utilizarla |
|---|---|
| `product-planning` | Alcance, requisitos, historias y roadmap |
| `ux-ui` | Flujos, tablero, accesibilidad y diseño adaptable |
| `frontend-react` | Componentes, estado, formularios y consumo API |
| `backend-api` | Endpoints, validación, permisos y errores |
| `database-sqlite` | Modelo de datos, consultas, integridad y migraciones |
| `chess-rules` | Movimientos, FEN/UCI/SAN y resultados |
| `security` | Autenticación, autorización y amenazas |
| `testing-quality` | Pruebas unitarias, integración y E2E |
| `documentation` | Manuales, diagramas y contratos |
| `deployment` | Build, configuración, hosting y operación |

Cada skill vive en su carpeta y tiene el nombre `SKILL.md`.


Para la modalidad multijugador LAN, combina especialmente `backend-api`, `database-sqlite`, `chess-rules`, `security`, `testing-quality` y `deployment`. Las instrucciones de estas skills incluyen controles para Socket.IO, autenticación, persistencia y pruebas en dos dispositivos.
