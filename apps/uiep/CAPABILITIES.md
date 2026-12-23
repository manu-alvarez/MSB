# UIEP · Capacidades y alcance

La edición pública es una plataforma de ingeniería IA accesible desde el navegador. Sus acciones operan sobre los datos que la persona aporta, no sobre sistemas privados del autor. El catálogo distingue cuatro estados: **ejecución real local** (la web realiza la operación), **artefacto exportable** (produce ficheros concretos para un entorno propio), **experimental** (requiere compatibilidad y validación adicional) y **recurso externo** (referencia, no integración).

## Matriz de capacidades

| Capacidad | Estado y resultado | Límites |
|---|---|---|
| Generador de 20 familias | Real local: genera y valida contratos estructurados, guarda versión en sesión, exporta JSON/ZIP y huellas SHA-256. | No equivale a ejecutar agentes, desplegar aplicaciones ni aprovisionar infraestructura. |
| Agents, equipos, flujos y aplicaciones agénticas | Exportable: identidad, instrucciones, límites, capacidades, dependencias y contratos de ejecución. | Requiere un motor y proveedor de modelos propios para funcionar como agente externo. |
| Skills, prompts, frameworks y guardarraíles | Exportable: paquetes portables y documentación. | Validación estructural no certifica seguridad, calidad de una respuesta del modelo ni instalación externa. |
| MCP y colección de herramientas | Exportable: configuración y contratos compatibles con herramientas externas. | No arranca servidores MCP ni instala herramientas en el equipo. |
| Base de conocimiento y RAG | Exportable: corpus/configuración y, en el proyecto RAG, recuperación léxica según el entorno exportado. | No afirmar embeddings, indexación remota, acceso a archivos ajenos ni inferencia por defecto. |
| Aplicaciones, API, arquitectura SaaS, código fuente | Exportable: arquitectura, contratos y plantillas de código acotadas (API Node y extensión MV3). | No es un generador arbitrario de aplicaciones finalizadas ni una ejecución de código nativo. |
| Arquitectura empresarial, infraestructura y despliegue | Exportable: reglas, roles y manifiestos Compose/Kubernetes. | No provisiona servidores, ejecuta contenedores ni publica servicios. |
| Registro, composición y validación | Real local: versiones, relaciones, manifiestos y comprobación estructural; evaluación de resultados aportados. | Registro efímero en pestaña; descargar para conservar. No certifica comportamiento de terceros. |
| Laboratorio WASM | Real local: ejecución numérica confinada a worker, sin importaciones ni servicios del dispositivo; tiempo y tamaño acotados. | No es un sandbox del SO ni ejecutor universal de código. |
| Dive Web | Real local: navegación por órdenes previstas con previsualización, confirmación y paso a paso para SkillPack/PromptSystem hasta generar ZIP y registro. | Solo acciones dentro de esta web; no gestiona otras pestañas, macOS ni aplicaciones nativas. La voz depende de capacidades/permisos del navegador; entrada escrita como alternativa. |
| OpenDive | Piloto remoto real [Cloudflare Browser Run](https://uiep-opendive-pilot.manuelalvarezdianez.workers.dev/): navegador Chromium independiente, captura JPEG periódica, navegación/scroll/clic supervisado, apertura y cierre públicos comprobados. | Sesiones 90 s; cuatro reservas/8 min diarias; Turnstile, un turno por visitante/IP, allowlist HTTPS. Cola de acciones corregida y backend real verificado (scroll 0→400 px), segunda prueba pública pendiente. Voz/IA BYOK real sin certificar. No controla OS ni otras pestañas del visitante. |
| Dive BYOK | Conexión opcional con OpenRouter: selección de modelos :free según tarifas publicadas y propuesta de acción interna confirmada por el visitante. | Requiere clave propia y cuota; la comprobación de respuestas HTTP con fixtures no certifica inferencia real. No controla otras webs. |
| Dive Companion MV3 | Extensión independiente Chromium de escritorio, preparada para inspeccionar encabezados, desplazar y localizar un encabezado único en una pestaña HTTPS activa, siempre tras confirmación. | Instalación manual; fuera de la web. Permisos activeTab/scripting; no Safari/iOS, acciones arbitrarias ni integración automática. La prueba de contrato no equivale a instalación end-to-end. |
| Laboratorio BYOK | Recuperación léxica local de documentos aportados y scoring por términos; fragmentos con referencias; exportación/importación voluntaria. | Sin embeddings, evaluación semántica, ejecución MCP ni envío automático al modelo. |
| IA local | Experimental: modelo opcional SmolLM2 135M, descarga explícita de pesos y ejecución local en navegador compatible. | No constituye una inferencia garantizada en todos los dispositivos, ni un motor externo; Safari/iPhone requiere verificación específica. |
| Catálogo IA | Recurso externo: herramientas, utilidades y documentación seleccionadas. | Enlazar no implica integración, instalación, cuenta o acceso a dichos servicios. |
| REA | Referencia y preparación de análisis autorizado. Véase sección siguiente. | El motor REA real es CLI/MCP local; esta web no ejecuta Ghidra ni Hopper. |

## REA · Ingeniería inversa autorizada

La referencia acordada es [morluto/rea](https://github.com/morluto/rea), paquete rea-agents. La versión 7.1.0 documenta un MCP local por stdio y trabajo sobre binarios para los que existe autorización. La [licencia MIT upstream](https://github.com/morluto/rea/blob/main/LICENSE) corresponde a REA, no a UIEP ni a los programas analizados. [Plataformas y herramientas](https://github.com/morluto/rea/blob/main/docs/reference/supported-targets.md) y [restricciones](https://github.com/morluto/rea/blob/main/DISCLAIMER.md). Un análisis requiere controlar derechos y autorización sobre el objetivo; no habilita eludir DRM, licencias, controles de acceso o antitrampas ni apropiarse de código propietario. Cualquier conector local debe fijar versión, auditar dependencias, validar requisitos del SO y aislar archivos/procesos. No se instala automáticamente desde la edición pública. Un inspector web de archivos (si disponible) es distinto de REA y no sustituye al desensamblador.

## Seguridad y privacidad

- El sitio no necesita credenciales para crear, validar o descargar artefactos locales. No incluir secretos ni datos personales en contratos, ejemplos o exportaciones.
- El usuario confirma las acciones de Dive. No hay acceso implícito a archivos, pestañas, servicios privados o sistema operativo.
- La conexión externa BYOK se aísla en una página separada con HTTPS limitado a OpenRouter y consentimiento por consulta. La clave propia del visitante debe permanecer en memoria volátil, nunca en URL, almacenamiento, resultado, logs ni ZIP. Informar destino y contenido antes de cada envío; si no hay tarifas gratuitas verificables, bloquear sin recurrir a modelos de pago. No se incluye crédito del proveedor; las cuotas y las tarifas externas pueden cambiar.
- Micrófono únicamente tras permiso; reconocimiento remoto solo por consentimiento explícito. No permitir salida de voz/imagen sin informar del destino y la privacidad.
- No se ejecutan acciones destructivas según texto arbitrario, HTML libre o instrucciones devueltas por modelos. Tipar y validar operaciones, limitar tiempo, tamaño, cantidad y rutas; requerir confirmación.

## Validación de publicación

1. Crear contrato, editar JSON inválido y comprobar que bloquea registro/exportación. Corregir, validar, registrar, exportar ZIP y comprobar hashes, archivos y ausencia de claves. Verificar composición válida y dependencias inválidas.
2. Dive: orden escrita conocida → previsualización sin efecto → confirmación/efecto; rechazar desconocida/inyección; probar cancelación, edición, reintentos, cuatro pasos y exportación. Micrófono: denegado y no disponible deben conservar texto funcional; confirmar caída a dictado/sistema.
3. WASM: prueba numérica válida y errores de importación, memoria, tamaño y timeout. La interfaz debe permanecer operativa. Verificar ausencia de llamadas al SO.
4. Safari macOS y un iPhone real: navegar a 390×844, probar menú, botones, teclado, scroll, VoiceOver y contraste; dictado de teclado, denegación del micrófono, descarga a Archivos y apertura del ZIP. WebKit automatizado no sustituye al dispositivo. IA local y permisos tienen aceptación independiente.
5. Conexión externa (solo si está habilitada): validar endpoint y modo de coste antes de llamada; simular 400/401/402/429/timeout y ausencia de modelos gratuitos, asegurar que no expone secretos, no encadena llamadas ni usa modelos de pago. Solo certificar inferencia si hubo una llamada real autorizada y comprobada.
6. Extensión: comprobar permisos de manifest, validar las tres operaciones, límites de URL, vínculo de pestaña/URL y rechazo de cambio de destino. Revisión e2e independiente en perfil Chromium aislado con instalación manual, sitio público de ensayo y cancelación; nunca instalarla silenciosamente ni pedir acceso a toda la navegación.
7. Ejecutar las pruebas unitarias, validadores de contratos, navegación y generación de las 20 familias documentadas en README; probar en navegador la versión publicada y anotar commit y evidencia. Un workflow de Pages verde certifica la publicación, no por sí solo las pruebas funcionales.
8. Auditoría de licencias: en la revisión no se encontró LICENSE general de MSB ni de apps/uiep en las rutas habituales. El acceso al repositorio no significa que exista licencia de redistribución general. Se conservan las licencias y avisos de cada dependencia vendorizada (Zod MIT, Material Icons MIT, Transformers.js Apache-2.0, ONNX Runtime MIT con avisos y Jinja MIT). No asignar una licencia al código del autor sin su decisión y revisión de derechos de las fuentes.

## Texto de portfolio

**UIEP · Plataforma Universal de Ingeniería IA.** Diseña, valida, compone y versiona contratos y artefactos de agentes, Skills, MCP, RAG, prompts, aplicaciones e infraestructura, con exportación portátil y trazabilidad. Incorpora Dive guiado para resolver tareas de ingeniería dentro de la web. Las integraciones externas necesitan su propio entorno.
