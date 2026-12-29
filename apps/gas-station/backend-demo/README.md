# Gas Station – backend de práctica separado

La aplicación pública es una demostración. No conecta ni comparte credenciales o base de datos con el FastAPI de negocio. La sincronización sólo se activa con consentimiento explícito; los datos locales siguen siendo útiles sin red. No usar información personal, datos de negocio ni fotos.

Worker con base D1 nueva y exclusiva `gas-station-demo` (plan Free confirmado por el titular). Aplicar `schema.sql` antes de desplegar; binding `DEMO_DB`. Publicar sólo `worker.mjs`, nunca el backend privado. Nombre previsto `gas-station-demo`, workers.dev. Programación diaria `17 3 * * *` para limpiar sesiones caducadas. Sin IA ni servicios de pago. Configurar el ID de la base ya creada, no incluir credenciales. Límites: 500 sesiones activas, 128 KiB y 300 registros por colección; las cuotas reales de plataforma se mantienen. Token aleatorio 256 bits en navegador, SHA-256 en D1, revisión CAS, 30 días de inactividad. No es una cuenta ni sincronización entre dispositivos; exportar/importe o recuperar desde mismo navegador. Borrar copia remota es una acción explícita. Los campos adicionales o fotos no se admiten para evitar pérdida silenciosa.

`GET /v1/status`, `GET/PUT/DELETE /v1/state` con Bearer anónimo. CORS restringido a los cuatro orígenes públicos del catálogo. La aplicación conserva una copia local primero, utiliza la API para persistir una instantánea completa de operaciones CRUD con revisión, no anuncia conexión hasta respuesta válida y no sobrescribe remotamente si hay conflicto. Ante caídas debe pulsarse sincronizar después; el servidor no comparte sesiones.

Pruebas: `node --test tests/*.test.mjs` (Node 22 para SQLite temporal, sin red/credenciales/cuota). No desplegar sin confirmación y coordinación del propietario.
