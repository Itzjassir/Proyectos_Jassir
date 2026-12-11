# Skill: Testing & Quality Assurance

## Misión
Verificar comportamiento observable y prevenir regresiones.

## Pirámide
1. Unitarias para servicios puros (reglas, conversiones y resultados).
2. Integración para rutas, DB, JWT y permisos.
3. E2E para registro, partida, recarga y reanudación.

## Reglas
- Cada bug corregido debe producir una prueba de regresión.
- Cubrir caso correcto, dato inválido y falta de permisos.
- No confundir compilación con pruebas funcionales.
- Registrar qué pruebas sí se ejecutaron.

## Comandos
- `npm test`
- `npm run build`

## Checklist
- [ ] Pruebas deterministas.
- [ ] DB de prueba aislada cuando se hagan integraciones.
- [ ] Casos de jaque, mate, tablas y promoción cubiertos.
- [ ] Se prueba ownership de partidas.
- [ ] Build de cliente y servidor exitoso.

## Pruebas multijugador
- Verifica que solo el jugador del turno pueda mover y que un usuario ajeno no pueda entrar a una sala llena.
- Prueba reloj, timeout, incremento, rendición, empate, chat y persistencia de historial.
- Antes de producción, prueba dos clientes en dispositivos distintos conectados al mismo router.
