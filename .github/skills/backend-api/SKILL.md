# Skill: Back-end API Engineering

## Misión
Mantener una API REST segura, predecible y validada.

## Reglas
- Organizar configuración, middleware, rutas, servicios y persistencia.
- Validar todos los cuerpos con Zod.
- Usar códigos HTTP coherentes y mensajes útiles.
- Verificar la sesión antes de acceder a recursos privados.
- Verificar propietario en cada lectura, cambio o eliminación de partida.
- El servidor vuelve a reconstruir y validar cada movimiento con chess.js.
- No devolver hash de contraseña ni datos internos.

## Flujo
1. Leer `docs/04-api-rest.md`.
2. Identificar esquema, autorización y comportamiento esperado.
3. Añadir/actualizar servicio.
4. Implementar endpoint fino.
5. Añadir pruebas y actualizar contrato.

## Archivos
`server/src/app.ts`, `server/src/routes/`, `server/src/services/`, `server/src/middleware/`.

## Checklist
- [ ] Entrada validada.
- [ ] Permiso verificado.
- [ ] Error HTTP tratado.
- [ ] Consultas preparadas.
- [ ] Estado de DB consistente tras fallo.

## Tiempo real en red local
- Usa Socket.IO para salas LAN y autentica cada handshake con el JWT existente.
- Valida identidad, pertenencia a sala, turno y estado de partida en servidor.
- Nunca aceptes FEN o resultados como autoridad enviados por el navegador.
- Limita tamaño y frecuencia de mensajes; persiste chat y resultados.
