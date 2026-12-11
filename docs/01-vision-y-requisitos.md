# 01. Visión y requisitos del producto

## Propósito

Construir una aplicación web de ajedrez sencilla de utilizar y preparada para crecer. El usuario crea una cuenta, registra partidas locales de dos jugadores y puede continuar una partida guardada desde otro momento.

## Usuarios objetivo

- Personas que quieren jugar una partida presencial usando el mismo equipo.
- Estudiantes que desean estudiar una arquitectura full-stack de un juego.
- Desarrolladores que añadirán posteriormente un rival IA o partidas online.

## Objetivo del MVP

Entregar una aplicación ejecutable en Visual Studio Code con autenticación, tablero reglamentario, guardado persistente y documentación técnica.

## Historias de usuario

| ID | Historia | Criterio de aceptación |
|---|---|---|
| HU-01 | Como visitante quiero registrarme | Cuenta única por nombre de usuario y correo; contraseña con mínimo 8 caracteres |
| HU-02 | Como usuario quiero iniciar sesión | Acceso con usuario/correo y contraseña; token válido |
| HU-03 | Como usuario quiero crear una partida | Puedo indicar los nombres de blancas y negras |
| HU-04 | Como jugador quiero mover piezas | Solo se ejecutan movimientos legales y se respeta el turno |
| HU-05 | Como jugador quiero ver la partida | Puedo ver el tablero, turno, jaque y notación SAN |
| HU-06 | Como jugador quiero deshacer | El último movimiento se elimina y el estado se reconstruye |
| HU-07 | Como usuario quiero retomar una partida | La lista muestra mis partidas y su estado guardado |
| HU-08 | Como jugador quiero rendirme | Se registra la rendición y el resultado correspondiente |
| HU-09 | Como usuario quiero eliminar una partida | La partida desaparece de mi historial |
| HU-10 | Como usuario quiero proteger mis datos | No puedo acceder a partidas de otra cuenta |

## Requisitos funcionales

1. Registro, login y consulta de sesión.
2. Crear, listar, consultar, actualizar mediante movimientos, deshacer, rendirse y eliminar partidas.
3. Reglas completas de ajedrez gestionadas por `chess.js`.
4. Historial de movimientos en notación SAN y almacenamiento de secuencia UCI.
5. Guardado en SQLite.
6. Interfaz adaptable a escritorio, tableta y móvil.

## Requisitos no funcionales

- Seguridad: hash de contraseñas, token firmado, validación de entradas y control de propiedad.
- Integridad: reconstrucción de la partida a partir del FEN inicial y la lista UCI.
- Mantenibilidad: capas separadas, TypeScript estricto y skills documentadas.
- Usabilidad: estados visibles, mensajes de error legibles, tablero con contraste y controles accesibles.
- Portabilidad: instrucciones para Windows, macOS y Linux.

## Fuera de alcance (primera versión)

- Rival de ajedrez con motor Stockfish o IA generativa.
- Partidas online en tiempo real, matchmaking y WebSocket.
- Relojes oficiales, torneos, ranking ELO, chat, análisis de aperturas y base pública de partidas.
- Aplicación móvil nativa.

## Métricas futuras

- Porcentaje de partidas completadas.
- Usuarios que regresan a una partida guardada.
- Duración media de partida.
- Errores de movimientos rechazados y fallos de API.
