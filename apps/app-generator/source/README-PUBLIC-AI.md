# App Generator — proveedor público gratuito

Esta revisión parte de la fuente canónica `apps/app-generator/source` de MSB, identificada en SERVER-DEV/docs/MAPA-FUENTES-PROYECTOS.md. La fuente y el build distribuido en `../index.html` se actualizan juntos. El modo personal DeepSeek existente y su sesión canónica no se alteran.

## Uso público
1. Genera una clave propia en https://openrouter.ai/keys.
2. En Ajustes introduce la nueva clave OpenRouter. Se guarda únicamente durante la sesión de la pestaña con la clave de almacenamiento exclusiva de esta aplicación. Vacía el campo y guarda para eliminarla. No se leen credenciales antiguas, ni el token privado de MSB, ni las almacenadas por otras apps.
3. Selecciona OpenRouter Free y autoriza explícitamente el envío de las indicaciones y el historial de esta conversación pública. No se envían los borradores ni los mensajes personales. El selector limpia la entrada al cambiar de modo.
4. Si no hay cuota o modelo compatible, aparece un error. No hay reintento con otros proveedores ni modelos de pago. La respuesta se valida como HTML completo y solo se muestra en el sandbox aislado.

El único endpoint público es https://openrouter.ai/api/v1/chat/completions, modelo `openrouter/free`, con `provider.max_price` igual a 0 para prompt, completion, request e image, sin plugins. El router elige modelos gratuitos en función de disponibilidad; las cuotas del proveedor varían.
Documentación oficial: https://openrouter.ai/docs/guides/routing/routers/free-router y https://openrouter.ai/docs/guides/routing/provider-selection.
CORS preflight de OpenRouter desde manuelalvarez.dev verificado HTTP 204 sin clave. La generación real de IA no se ejecutó ni se usó una clave real.

## Desarrollo y pruebas
Desde `source/`: `npm ci --ignore-scripts --no-audit --no-fund`, `node --test tests/openrouter-public.test.mjs`, `npx tsc --noEmit`, `npm run build`. En una copia limpia, el build genera URLs relativas; copia solo `dist/index.html` y los assets referenciados al directorio padre.
Cuatro pruebas mock pasaron; validación TypeScript y compilación Vite 8.0.14 correctas, JS compilado verificado con node --check. El intento de smoke Chromium local no pudo arrancar porque el binario no estaba instalado. No se certifica una generación real ni un despliegue. El antiguo acceso de Modo Dios y las opciones de proveedores sin verificar se deshabilitan en esta app.

## Edición local y asistencia pública
La plantilla del tablero funciona sin modelo. Puedes editar el HTML completo, aplicar una vista previa con sandbox opaco y CSP restrictiva, y descargar el documento. La salida de IA no se ejecuta automáticamente: pulsa Ejecutar vista previa después de revisar. La generación BYOK y la conversación personal permanecen separadas. El nuevo servicio público Free es solo para preparar un brief corto sin clave propia; no promete generar HTML completo con un presupuesto de respuesta de 640 tokens. Consulta `/v1/status`, requiere autorización y Turnstile; no hay envío automático ni fallback. Pruebas sin inferencia: `node --test tests/*.test.mjs`.

El modo público «Tablero funcional editable» solicita solo JSON con título, descripción y tareas iniciales, valida su estructura y construye un HTML interactivo mediante código local conocido. Se escapan los valores de IA, no se acepta código arbitrario remoto. Se carga como borrador para revisión y ejecución explícita. Sigue disponible el brief libre y la generación HTML arbitraria BYOK; no se promete generar cualquier app con la respuesta pública corta.
