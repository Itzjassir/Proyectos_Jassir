# 07. Seguridad y privacidad

## Controles incluidos

- Contraseñas procesadas con bcryptjs (12 rondas) y nunca devueltas por la API.
- JWT firmado en servidor con vencimiento de 7 días.
- Endpoints de partidas protegidos con middleware de autenticación.
- Consultas de partidas filtradas por `owner_user_id`.
- Consultas SQLite parametrizadas.
- Validación de body con Zod.
- Límite de solicitudes en endpoints de autenticación.
- Helmet para cabeceras HTTP.
- CORS restringido a `CLIENT_URL`.
- Límite del body JSON.

## Recomendaciones antes de producción

1. Define `JWT_SECRET` mediante un gestor de secretos y rota la clave según política.
2. Sirve toda la app bajo HTTPS.
3. Cambia CORS a dominios explícitos de producción.
4. Considera almacenar sesión en cookie `HttpOnly`, `Secure`, `SameSite` en lugar de `localStorage`; añade protección CSRF acorde al diseño.
5. Añade verificación de correo, recuperación de contraseña y cierre/revocación de sesiones.
6. Añade MFA si las cuentas requieren mayor protección.
7. Configura copias de seguridad cifradas y una política de retención.
8. No registres contraseñas, tokens ni datos privados.
9. Actualiza dependencias y revisa avisos de seguridad.
10. Añade CSP y configuración de Helmet ajustadas a los recursos finales.

## Limitaciones de la versión de aprendizaje

- El token se guarda en `localStorage`; una vulnerabilidad XSS podría exponerlo.
- No hay recuperación de contraseña ni verificación de correo.
- No hay revocación individual de JWT; cerrar sesión elimina el token del navegador, pero un token copiado seguiría válido hasta vencer.
- El rate limit está en memoria del proceso y no reemplaza controles perimetrales.
- La aplicación está diseñada para aprendizaje/MVP, no se debe exponer directamente a Internet sin revisión de seguridad y despliegue.
