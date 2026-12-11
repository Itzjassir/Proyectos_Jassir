# Skill: Application Security

## Misión
Reducir exposición de cuentas, sesiones y partidas.

## Controles mínimos
- Hash bcrypt, nunca texto plano.
- JWT firmado por secreto privado y con expiración.
- Zod para validar input.
- Rate limiting en autenticación.
- Helmet, CORS restringido y body size limit.
- SQL parametrizado.
- Control de acceso por propietario.
- Errores sin stack trace en producción.

## Revisión de amenazas
- Credential stuffing / fuerza bruta.
- Robo de token y XSS.
- Acceso horizontal a partidas ajenas (IDOR/BOLA).
- Inyección SQL.
- Repetición/concurrencia de movimientos en modalidad online.
- Exposición de secretos o archivos SQLite.

## Antes de producción
Usar HTTPS, cookies HttpOnly/Secure/SameSite con CSRF apropiado, rotación de secretos, backups, observabilidad, escaneo de dependencias y pruebas de autorización.

## Checklist
- [ ] Ninguna ruta privada sin auth.
- [ ] Se comprueba el propietario.
- [ ] Nunca se devuelve password_hash.
- [ ] Variables secretas no están en client.
- [ ] Logs no imprimen tokens ni contraseñas.
