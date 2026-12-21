# UIEP · IA local experimental

Edición independiente en `apps/uiep/browser-ai/` en portfolio público. No pide cuenta, API ni claves. No usa el gateway privado o servicios de inferencia. Modelo pequeño inglés, apto solo para borradores breves, no para agentes expertos ni promesas de calidad en español. La salida es texto inerte y se etiqueta no validada/no ejecutada. Usa siempre generación determinista del Studio para validar/registrar artefactos.

## Uso

Abre el enlace a esta página independiente. No descarga modelo al abrir. Consentimiento explícito y botón **Descargar modelo y activar**: GET del archivo oficial fijado, progreso, tope exacto de tamaño y SHA256 antes de construir pipeline. Si CORS, CDN, navegador o hardware fallan, se puede descargar el enlace manualmente y elegir `.onnx`; la selección no sube archivo. Modelo no persistido por la app, runtime local; cada recarga puede requerir volver a cargar el modelo. Stop destruye Worker y aborta descarga; cerrar página también. Safari/iOS, GPU y Chrome Android no verificados. El límite de 64 tokens es un máximo, no calidad garantizada; incluso una instrucción simple de dos puntos puede devolver tres.

### Proveniencia, licencias y tamaño

- Modelo `HuggingFaceTB/SmolLM2-135M-Instruct`, licencia Apache-2.0, autor Hugging Face Smol Models Research, revisión `12fd25f77366fa6b3b4b768ec3050bf629380bac`: https://huggingface.co/HuggingFaceTB/SmolLM2-135M-Instruct . Archivo `onnx/model_quantized.onnx` q8: 137147981 bytes, SHA256 `ecc1a19eece6494e2963cf74f78ace35916e8d0b803168ddd41db00979f18e39`; **no incluido en Git**. Los JSON del tokenizer/config sí son de la misma revisión. Archivo oficial se descarga solo voluntariamente.
- Runtime Transformers.js `3.8.1` Apache-2.0, distribución autónoma oficial; ONNX Runtime Web `1.22.0-dev.20250409-89f8206ba4` MIT más avisos de terceros, Hugging Face Jinja 0.5.3 MIT (dependencia señalada por paquete). Licencias y NOTICE acompañan la distribución. Fuentes: https://github.com/huggingface/transformers.js/tree/3.8.1 , https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1/ , https://github.com/microsoft/onnxruntime/tree/89f8206ba4 .
- Sólo runtime local (WASM ~21.6 MB, JS ~0.89 MB), tokenizer ~2.1 MB y textos, sin binario del modelo. Versiones fijas y manifiesto SHA256. No introducir `unsafe-eval`, CDN scripts o ejecución externa.
- CSP exclusiva de esta **página**: `script-src 'self' 'wasm-unsafe-eval'`, `worker-src 'self'`, `connect-src 'self' https://huggingface.co https://us.aws.cdn.hf.co`; solo esos origins por descarga voluntaria, no cambiar CSP del Studio principal. Worker deniega solicitudes a otros orígenes, modelo remoto deshabilitado y SHA válido requerido; script main descarga GET fijo sin credenciales, no-store, sin referrer. Si plataforma envía header CSP más estricto, se conserva manual o no se habilita descarga automática sin validación.

## Integración pública

Enlazada desde Laboratorio del Control Center (los enlaces profundos Conversar y Modelos siguen disponibles) en `apps/uiep/browser-ai/`. Se abre en una nueva pestaña para conservar el estudio original y sus registros efímeros. La navegación de vuelta abre otra vista pública, sin trasladar datos. No incorporar pesos, ni habilitar remoteModels, ni montar endpoint privado. Asegurar MIME `application/wasm`, JS `text/javascript`, y verificar en preview HTTPS producción una única prueba sintética sin red durante generación. No cachear modelo por defecto. No confundir página experimental con IA cloud, ni dar uso profesional a la respuesta sin revisión.

## QA observada (21-12-2026)

Chromium headless Intel macOS, 390 px, WASM CPU 1 hilo; real. Descarga directa desde el origen HF oficial con redirect a `us.aws.cdn.hf.co`: 6.07 s de descarga + SHA + carga local; 1.21 s de generación de 24 tokens (primera iteración). Ruta manual final 64 tokens: carga/validación 3.04 s y generación 2.66 s. Borrador real de revisión de texto, cero requests en span de generación y cero errores JS; después se probó archivo malformado y se rechazó, fallback al bloquear red de descarga, stop, sin overflow móvil. Esto no es un benchmark de calidad. Reportes y captura en el directorio QA privado de desarrollo, no publicar sus datos/logs.
