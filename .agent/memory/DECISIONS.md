# Registro de decisiones (ADR simplificado)

## ADR-001 — React + TypeScript + Vite

**Estado:** Aceptada. **Motivo:** interfaz modular, tipado, recarga rápida y ecosistema conocido.

## ADR-002 — Express como API REST

**Estado:** Aceptada. **Motivo:** separar la lógica de negocio y exponer rutas claras al cliente.

## ADR-003 — SQLite para MVP

**Estado:** Aceptada. **Motivo:** instalación sencilla sin servidor de base de datos adicional. Para crecimiento online se evaluará PostgreSQL.

## ADR-004 — chess.js como autoridad de reglas

**Estado:** Aceptada. **Motivo:** evita errores de reglas y permite validar movimientos, jaque, mate, tablas, enroque, captura al paso y promoción.

## ADR-005 — Almacenar UCI y reconstruir SAN/FEN

**Estado:** Aceptada. **Motivo:** historial compacto y reproducible; el servidor recalcula la posición en vez de confiar en datos del navegador.

## ADR-006 — Partidas locales propiedad de una cuenta

**Estado:** Aceptada para el MVP. **Motivo:** permite turnos en el mismo dispositivo sin requerir dos cuentas. No representa multijugador en línea.

## ADR-007 — JWT + bcryptjs

**Estado:** Aceptada para aprendizaje/MVP. **Motivo:** autenticación stateless y hash seguro de contraseñas. Antes de producción se recomienda evaluar cookies HttpOnly, CSRF y revocación.

## D-004: Multijugador por red local
- Se elige Socket.IO para comunicación en tiempo real entre dos clientes de la misma LAN.
- El servidor es autoritativo para movimientos y reloj; `chess.js` valida las jugadas.
- Los usuarios se autentican en el handshake con el JWT existente.
- El primer alcance LAN usa salas por código, blancas para quien crea y negras para quien se une.
- Las partidas, mensajes y resultados se guardan en SQLite; el estado activo de sala vive en memoria durante el proceso.
- No se habilita acceso desde Internet en esta fase.
