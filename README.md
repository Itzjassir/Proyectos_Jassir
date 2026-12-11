# Ajedrez Studio ♟

Aplicación web full-stack de ajedrez con modo local por turnos y multijugador en red local (LAN). Incluye registro, salas con código, sincronización en tiempo real, reloj, chat, ranking ELO e historial de enfrentamientos.

> **Alcance actual:** juego local de dos jugadores y partidas multijugador en red local (LAN), con reloj, chat, ranking e historial. No incluye todavía rival IA ni partidas por Internet.

## 1. Tecnologías

| Capa | Tecnología | Responsabilidad |
|---|---|---|
| Front-end | React + TypeScript + Vite | Pantallas, tablero y experiencia de juego |
| Reglas de ajedrez | chess.js | Movimientos legales, jaque, mate, enroque, captura al paso, promoción y tablas |
| Tiempo real LAN | Socket.IO | Salas, sincronización de jugadas, chat y relojes |
| Back-end | Node.js + Express + TypeScript | API REST, autenticación y reglas de negocio |
| Base de datos | SQLite + better-sqlite3 | Usuarios y partidas persistentes |
| Seguridad | bcryptjs, JWT, Helmet, CORS y limitación de solicitudes | Contraseñas, sesiones y protección básica de API |
| Calidad | Vitest/Node test runner, TypeScript | Pruebas y verificación estática |

Las versiones de referencia se declaran en los `package.json`. Se recomienda Node.js 26 LTS. Consulta la página oficial de descargas: https://nodejs.org/en/download/.

## 2. Requisitos previos

- Windows 10/11, macOS o Linux.
- Visual Studio Code.
- Node.js 26 LTS y npm.
- Conexión a Internet durante la primera instalación de dependencias.

## 3. Abrir el proyecto en Visual Studio Code

1. Descomprime la carpeta `ajedrez-studio`.
2. Abre Visual Studio Code.
3. Selecciona **Archivo → Abrir carpeta** y elige `ajedrez-studio`.
4. Abre la terminal integrada con **Terminal → Nuevo terminal**.

## 4. Instalar y configurar

Desde la raíz del proyecto ejecuta:

```bash
npm install
```

Crea el archivo de configuración local del servidor:

**Windows PowerShell:**

```powershell
Copy-Item server/.env.example server/.env
```

**macOS/Linux:**

```bash
cp server/.env.example server/.env
```

Abre `server/.env` y cambia `JWT_SECRET` por una clave privada de al menos 32 caracteres. Para desarrollo se incluye un valor de ejemplo, pero no debe usarse en producción.

No necesitas instalar ni configurar SQLite manualmente. La base de datos `server/data/chess.db` y sus tablas se crean automáticamente al iniciar la API.

## 5. Ejecutar el juego

Desde la raíz:

```bash
npm run dev
```

Se iniciarán dos servicios:

- Front-end: http://localhost:5173
- API: http://localhost:3000
- Socket.IO: ws://localhost:3000
- Comprobación de API: http://localhost:3000/api/health

Abre http://localhost:5173 en el navegador y crea una cuenta. Para multijugador LAN, abre **Multijugador local**, crea una sala y comparte el código con otro dispositivo conectado al mismo Wi-Fi. Los dos nombres corresponden a los jugadores que usarán el mismo tablero alternando turnos.

Para detener los servicios, pulsa `Ctrl + C` en la terminal.

## 6. Comandos disponibles

| Comando | Uso |
|---|---|
| `npm install` | Instala dependencias de ambos espacios de trabajo |
| `npm run dev` | Inicia front-end y back-end en modo desarrollo |
| `npm run build` | Compila servidor y cliente para producción |
| `npm test` | Ejecuta las pruebas automatizadas del servicio de ajedrez |
| `npm run dev:client` | Inicia solamente Vite |
| `npm run dev:server` | Inicia solamente Express |

## 7. Estructura del proyecto

```text
ajedrez-studio/
├── client/                  # Aplicación React
│   ├── src/
│   │   ├── api/              # Comunicación con la API
│   │   ├── components/       # Tablero, login y panel de partida
│   │   ├── styles/           # Estilos globales
│   │   ├── types/            # Tipos compartidos del cliente
│   │   ├── App.tsx
│   │   └── main.tsx
│   └── vite.config.ts
├── server/                  # API Node/Express
│   ├── src/
│   │   ├── config/           # Variables de entorno
│   │   ├── db/               # Inicialización SQLite
│   │   ├── middleware/       # Autenticación y errores
│   │   ├── routes/           # Endpoints REST
│   │   ├── services/         # Reglas de negocio y ajedrez
│   │   └── server.ts
│   └── data/                 # Archivo SQLite generado al ejecutar
├── database/schema.sql      # Esquema documentado de la BD
├── docs/                    # Documentación técnica y funcional
├── .github/                 # Instrucciones y skills para el agente de IA
├── .agent/memory/            # Memoria persistente del proyecto
├── AGENTS.md                 # Agente principal del proyecto
└── README.md
```

## 8. Reglas de negocio implementadas

- Solo se aceptan movimientos legales según las reglas oficiales del ajedrez.
- El servidor vuelve a validar cada movimiento; el navegador no es una fuente confiable.
- Se detectan jaque, jaque mate, ahogado, tablas, repetición y material insuficiente mediante `chess.js`.
- El movimiento de peón permite doble avance inicial, captura, captura al paso y promoción a dama, torre, alfil o caballo.
- Se admite el enroque cuando las condiciones reglamentarias se cumplen.
- Las partidas y movimientos permanecen guardados después de cerrar el navegador.
- Un usuario solo puede consultar, modificar o borrar sus propias partidas.
- El botón **Deshacer** revierte el último movimiento y el servidor reconstruye la partida antes de guardar el estado actualizado.

## 9. Multijugador en red local (LAN)

1. Ambos dispositivos deben estar conectados al mismo router/Wi-Fi.
2. Ejecuta `npm run dev` en el equipo anfitrión. La terminal muestra la URL LAN, por ejemplo `http://192.168.1.20:5173`.
3. En el firewall de Windows permite Node.js en redes privadas.
4. Abre esa URL LAN en ambos equipos e inicia sesión con cuentas diferentes.
5. Un jugador crea una sala y comparte el código de seis dígitos; el otro se une.
6. El reloj, los movimientos y el chat se sincronizan mediante Socket.IO. El servidor valida cada movimiento con `chess.js`.

**Importante:** el anfitrión debe mantener el servidor encendido y la misma red activa. Las salas activas viven en memoria; si se reinicia el proceso del servidor, las salas en curso no se restauran automáticamente, aunque los resultados e historial guardados permanecen en SQLite. El modo LAN no requiere publicar el servidor en Internet.

## 10. Documentación adicional

- [Visión y requisitos](docs/01-vision-y-requisitos.md)
- [Arquitectura](docs/02-arquitectura.md)
- [Modelo de datos](docs/03-base-de-datos.md)
- [Contrato de API](docs/04-api-rest.md)
- [Diseño UX/UI](docs/05-ux-ui.md)
- [Pruebas y calidad](docs/06-pruebas.md)
- [Seguridad](docs/07-seguridad.md)
- [Despliegue y evolución](docs/08-despliegue-y-roadmap.md)
- [Multijugador LAN](docs/10-multijugador-lan.md)
- [Skills del agente](.github/skills/)
- [Memoria del proyecto](.agent/memory/PROJECT_MEMORY.md)

## 10. Solución de problemas

**`npm` no se reconoce:** instala Node.js LTS y cierra/abre nuevamente Visual Studio Code.

**Error al instalar `better-sqlite3`:** confirma que usas una versión LTS reciente de Node.js. En Windows puede ser necesario instalar las herramientas de compilación de C++ de Visual Studio si npm no encuentra un binario precompilado para tu versión/arquitectura.

**El front-end carga, pero no conecta:** confirma que el proceso del servidor está activo en el puerto 3000 y que Vite está en el puerto 5173.

**Error de JWT:** confirma que `server/.env` existe y que `JWT_SECRET` tiene al menos 32 caracteres. Reinicia el servidor después de editarlo.

**Quiero reiniciar la base de datos de desarrollo:** detén el servidor y elimina `server/data/chess.db`. Al volver a iniciar, SQLite crea una base de datos vacía. Esto elimina usuarios y partidas locales.

## 11. Nota de producción

Antes de publicar el sistema configura una clave JWT segura, HTTPS, un origen CORS específico, copias de seguridad de SQLite, registros, monitoreo, política de privacidad y pruebas de carga. Para crecimiento multiusuario con alto tráfico o partidas online, evalúa PostgreSQL y WebSocket.

### Ajustes de tablero (v1.0.1)

- Las 64 casillas mantienen el mismo tamaño.
- Coordenadas alineadas con filas y columnas.
- Animación de deslizamiento breve al mover una pieza.

### Multijugador LAN (v1.1.0)

- Salas privadas por código de seis dígitos mediante Socket.IO.
- Autenticación de sockets con el JWT de la sesión.
- Reloj autoritativo del servidor con controles de tiempo e incremento.
- Chat persistente por partida, historial y ranking ELO simplificado.
- API de ranking e historial multijugador.
