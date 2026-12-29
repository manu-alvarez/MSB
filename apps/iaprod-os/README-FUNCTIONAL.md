# IAProd OS · chat textual público

Interfaz orbital original recuperada para conversación real mediante IA pública Free con Turnstile o clave propia OpenRouter Free. Los historiales de ambos proveedores no se mezclan en las consultas. Se exportan solo con acción explícita y viven en memoria de esta página. No se guarda la clave, no se usa el backend PHP legado ni código privado, no hay voz, visión o herramientas remotas verificadas. No se realizan inferencias automáticas ni fallback de pago. Pruebas: `node --test *.test.mjs`.

## Fusión funcional IAPuta OS → IAProd OS

Fuente pública auditada: IAPutaOS `95907b6331a5b7eedff482f0ef66a9c8b79fd7d9`. Se mantiene el nombre y la URL IAProd OS, interfaz orbital y conversación separada por proveedor.

- Voz: reconocimiento Web Speech del navegador con consentimiento explícito; añade texto editable, nunca lo envía automáticamente. Lectura TTS previa selección de una voz local si existe; si no, requiere consentimiento del servicio del navegador. La compatibilidad física depende del dispositivo. No se conecta a Groq STT, Edge TTS ni al backend autenticado anterior.
- Visión: selección JPG/PNG/WebP, cámara o pantalla si el navegador dispone de la función. Reduce la imagen a un máximo de 1024 px en memoria y detiene tracks después de capturar. Vista previa local; análisis solo con clave OpenRouter propia, consentimiento e identificador exacto gratuito de texto+imagen comprobado de nuevo en el catálogo, precio máximo cero. No se usa el gateway público de texto para imágenes.
- Repositorios: consulta real de metadatos GitHub, commit y árbol raíz público sin credenciales, descarga ZIP oficial fijada al SHA, plan de desarrollo Markdown y revisión IA pública opcional sobre metadatos seleccionados. No se leen archivos, clonan repositorios ni ejecutan/installan scripts desde el navegador.
- No se migra memoria del servidor, claves, conectores de correo/Google/Telegram ni herramientas privadas. El protocolo antiguo exige X-API-Key y autenticación perimetral; su funcionamiento público no está acreditado.
- Pruebas sin inferencia: `node --test free-text.test.mjs fusion.test.mjs`. Consulta de IAPutaOS con commit fijado y dieciséis entradas raíz, y catálogo de visión (cinco variantes gratuitas al comprobar) realizadas con GET públicos. No se certifica el micrófono/cámara física ni la respuesta remota real.
- Alias reversible: `legacy-iaputa.html` puede usarse como contenido de la ruta anterior `/iaputa-os/` en el catálogo y despliegues autorizados. No eliminar IAPutaOS ni su backend o memoria; conservar repositorios y archivos originales hasta autorización y validación específicas. Si la ruta anterior es un servidor protegido, conservarlo sin cambios y usar el alias solo en la ficha pública.
