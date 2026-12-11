# Skill: Deployment & Operations

## Misión
Preparar despliegues reproducibles y operar de forma segura.

## Antes de publicar
- `npm run build` y pruebas satisfactorias.
- Variables de entorno seguras.
- HTTPS y CORS de producción.
- Persistencia y backup de SQLite.
- Logs y monitoreo sin secretos.
- Política de actualización/rollback.

## Escalabilidad
SQLite sirve al MVP. Para partidas concurrentes online, considerar PostgreSQL, transacciones/versionado optimista y WebSocket autenticado.

## Checklist
- [ ] No usar secreto de ejemplo en producción.
- [ ] Archivos de datos persistentes.
- [ ] CORS restringido.
- [ ] Backup probado restaurando.
- [ ] Plan de rollback.

## Desarrollo en red local
- El servidor debe escuchar en `0.0.0.0` y anunciar la IPv4 privada del anfitrión.
- Vite debe escuchar en `0.0.0.0`; ambos equipos usan `http://IP-DEL-HOST:5173`.
- Permite Node.js en el firewall solo para redes privadas confiables.
- No expongas el puerto de desarrollo a Internet. Para producción usa HTTPS/WSS, CORS explícito y despliegue endurecido.
