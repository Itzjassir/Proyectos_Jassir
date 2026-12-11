# Skill: UX/UI Design

## Misión
Diseñar flujos de juego claros, accesibles, consistentes y adaptables.

## Principios
- Priorizar tablero, turno, estado de jaque y acciones principales.
- Mantener consistencia en tipografía, espaciado, color, estados y componentes.
- Evitar comunicar información solo mediante color.
- Diseñar primero escritorio y comprobar móvil/tableta.
- Considerar teclado, etiquetas, foco, contraste y lector de pantalla.

## Flujo
1. Identificar tarea del usuario.
2. Definir estados vacíos, carga, error, activo y finalizado.
3. Dibujar wireframe antes de alterar estructura amplia.
4. Crear componentes reutilizables.
5. Verificar tablero 8×8, orientación y contraste de piezas.
6. Revisar pantallas en anchuras 360, 768 y 1280 px.

## Archivos
`client/src/components/`, `client/src/styles/global.css`, `docs/05-ux-ui.md`.

## Checklist
- [ ] Turno actual siempre visible.
- [ ] Casilla seleccionada y destinos legales identificables.
- [ ] Promoción permite dama/torre/alfil/caballo.
- [ ] Acciones destructivas piden confirmación.
- [ ] Controles accesibles y responsivos.
