# Nikolina Luxury en manuelalvarez.dev

La ruta pública `/MSB/apps/livekit-nikolina/` sirve el frontend Luxury. No redirige ni incrusta otro sitio.

- Referencia original: https://msbross.me/app/nikolina/publico
- Origen del frontend: compilación pública `index-eCrn-XzN.js` y `index-B2ZFNK5l.css`. Se adaptaron únicamente las rutas de imágenes y se optimizaron a WebP. La versión publicada queda en `luxury-v1/`.
- La voz sigue usando LiveKit y su agente original. Administración y Desarrollo siguen en el dominio protegido de gestión. Aquí no se guardan credenciales ni se copian registros.
- Para actualizar el frontend, usar una nueva carpeta versionada y comprobar carta, widget y enlaces protegidos antes de cambiar el HTML. No sustituir por el frontend anterior ni por una redirección.

## Voz reactivada (24/12/2026)

La acción «Hablar con Nikolina» abre `voz.html`, que usa exclusivamente el widget oficial del agente LiveKit Cloud de este proyecto. No se conecta al generador de tokens local; no transmite identidades ni datos de usuario. La voz arranca por elección del visitante (permiso explícito de micrófono). Las reservas y el menú son de muestra; el agente no tiene herramientas HTTP, cliente ni MCP, y no recoge datos personales. Los orígenes permitidos se mantienen en el dashboard, cámara/pantalla/chat desactivados, observabilidad deshabilitada y cuota Build gratuita. La disponibilidad queda limitada por el proveedor. Sin promesa de reserva real ni de latencia específica.

## Estado de disponibilidad (29/12/2026)
La pantalla no afirma conexión ni cifrado E2EE antes de establecer una llamada. La página de voz informa sobre carga/error y conserva el flujo del widget oficial; no se realizan reservas ni se envían datos de clientes. Se requiere autorización real de micrófono y cuota del servicio.
