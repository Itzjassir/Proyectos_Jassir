# Skill: Chess Rules & Game State

## Misión
Asegurar que cada partida respete las reglas del ajedrez y sea reproducible.

## Regla crítica
No escribir un generador propio de movimientos. Utilizar `chess.js` para legalidad, turnos, jaque, jaque mate, ahogado, enroque, captura al paso, promoción, repetición y tablas.

## Modelo de movimiento
- El front-end envía UCI, por ejemplo `e2e4` o `a7a8q`.
- El servidor carga FEN inicial y reproduce la secuencia UCI.
- El movimiento se aplica con chess.js.
- Se guarda el nuevo historial, FEN, estado y resultado.
- SAN se genera a partir de la partida reconstruida.

## Casos obligatorios al cambiar lógica
- Apertura con 20 movimientos legales.
- Movimiento ilegal rechazado.
- Jaque/jaque mate.
- Ahogado.
- Enroque corto y largo.
- Captura al paso.
- Promoción a las cuatro piezas.
- Triple repetición/material insuficiente.
- Deshacer restaura el mismo estado y turno.

## Checklist
- [ ] Mismo historial produce mismo FEN.
- [ ] Backend valida movimiento.
- [ ] Partida terminada no acepta movimientos.
- [ ] Resultado corresponde al lado ganador.

## Partidas en red
- La autoridad de reglas siempre es `chess.js` ejecutado en el servidor.
- Cada movimiento remoto se valida contra el turno y estado actual antes de difundirlo.
