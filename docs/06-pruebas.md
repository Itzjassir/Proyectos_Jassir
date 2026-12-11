# 06. Pruebas y calidad

## Estrategia

### Unitarias

El servicio de ajedrez comprueba:

- La posición inicial produce 20 movimientos legales.
- Se reconstruye correctamente una secuencia UCI válida.
- Los movimientos ilegales son rechazados.
- Se detecta jaque mate con el resultado correcto.
- Se permite el enroque cuando corresponde.

### Integración (siguientes casos recomendados)

- Registro correcto y rechazo de nombre/correo duplicado.
- Login correcto e incorrecto.
- Token vencido o ausente.
- Usuario A no puede leer ni modificar partida de usuario B.
- Movimiento legal se persiste y vuelve a aparecer tras reiniciar API.
- Movimiento ilegal no cambia el estado de SQLite.
- Deshacer restaura FEN, turno e historial anteriores.
- Promoción genera movimientos UCI con sufijo de pieza.
- Rendición guarda ganador y motivo.

### E2E (siguiente fase)

Automatizar con Playwright el recorrido de registro, creación, partida, refresh del navegador y reanudación.

## Ejecutar pruebas

Desde la raíz:

```bash
npm test
```

Compilar:

```bash
npm run build
```

## Prueba manual de aceptación

1. Crear cuenta desde la interfaz.
2. Crear partida con dos nombres.
3. Mover `e2` a `e4` y comprobar que el turno cambia a negras.
4. Intentar una jugada imposible y confirmar que no cambia el tablero.
5. Recargar el navegador y abrir la partida guardada.
6. Deshacer un movimiento y comprobar el retorno de turno.
7. Ejecutar una secuencia que incluya enroque, promoción o mate para validar las reglas.
8. Cerrar sesión e iniciar con otra cuenta; no debe verse la partida anterior.

## Política de calidad

- Build de cliente y servidor sin errores.
- TypeScript estricto.
- Pruebas de regresión para cualquier cambio del servicio de ajedrez.
- Revisión de errores y entradas inválidas antes de mezclar cambios.
