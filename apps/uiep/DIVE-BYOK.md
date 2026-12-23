# Dive BYOK · asistente público de ingeniería IA
Página estática independiente, sin backend compartido: `dive-byok.html`. La CSP del Studio principal sigue sin red exterior. La página BYOK solo autoriza conexiones salientes al origen exacto https://openrouter.ai, sin cookies ni redirecciones. No hay telemetría ni dependencias JavaScript externas. La clave la introduce el visitante: no se almacena, exporta ni comparte como parte de una consulta. Borra la clave al salir y mediante botón; cierra la pestaña al terminar.

## Operación
1. Consulta modelos sin clave; se admiten exclusivamente identificadores :free, texto entrada/salida y todos los precios publicados iguales a cero. Antes de cada consulta se actualiza el catálogo y se exige el coste máximo cero de entrada/salida/solicitud, respuesta con coste confirmado cero y ninguna alternativa de pago. Si no hay oferta gratuita, se bloquea. Nunca se reintenta automáticamente.
2. Introduce tu clave propia, selecciona modelo y confirma el envío a OpenRouter y al proveedor del modelo. La cuota y disponibilidad dependen del proveedor. Para máxima garantía, usa una clave dedicada con límite cero y sin fondos. No pegues datos privados.
3. Respuesta JSON estricta, texto renderizado sin HTML, navegación mediante lista fija y aprobación posterior. No hay ejecución de código, terminal, control de otras webs o sistema operativo. Dictado de consulta con reconocimiento local si está disponible; servicio remoto del navegador solo con consentimiento explícito. No envía automáticamente la transcripción; se confirma aparte. Dictado por el teclado como alternativa.
4. El laboratorio realiza recuperación léxica real con referencias de fragmentos, scoring por términos y evaluación local. No es evaluación semántica ni ejecución MCP. No envía los documentos a un modelo automáticamente. Exportación/importación voluntaria del corpus versionado. Los resultados no son datos simulados.

## Verificar
`node --test apps/uiep/tools/dive-byok.test.mjs`. Las pruebas de contrato usan respuestas HTTP de prueba; no son inferencias. Verificación de inferencia real requiere clave propia válida de un visitante y cuota gratuita confirmada; no se incluye credencial. No existe promesa absoluta de disponibilidad ni mantenimiento de precio externo.

Referencias: https://openrouter.ai/docs/api/reference/limits · https://openrouter.ai/docs/guides/routing/provider-selection · https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Same-origin_policy.
