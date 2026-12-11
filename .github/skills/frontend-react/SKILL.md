# Skill: Front-end React + TypeScript

## Misión
Construir la interfaz y experiencia de usuario sin duplicar autoridad del servidor.

## Reglas
- Componentes funcionales y hooks.
- Props y respuestas API tipadas.
- Separar componentes, llamadas HTTP, tipos y estilos.
- Mostrar estados de carga, error, vacío y éxito.
- Mantener tokens y configuración fuera del código fuente.
- Usar chess.js para previsualizar destinos legales, pero enviar UCI al servidor para validación final.
- No mutar directamente estado React; crear estado/instancia nuevo cuando el FEN cambie.

## Flujo
1. Leer el contrato API.
2. Definir tipos.
3. Implementar llamada en `api/client.ts`.
4. Crear componente/pantalla.
5. Manejar error y carga.
6. Probar teclado/móvil/recarga.

## Archivos
`client/src/App.tsx`, `client/src/components/`, `client/src/api/`, `client/src/types/`.

## Checklist
- [ ] No hay `any` innecesario.
- [ ] Inputs tienen label.
- [ ] No se filtran secretos.
- [ ] Los botones hacen lo que anuncian.
- [ ] `npm run build --workspace client` termina sin errores.
