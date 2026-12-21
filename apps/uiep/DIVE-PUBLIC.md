# Dive público: ejecución guiada local

Corte mínimo funcional para `#/dives`. No es OpenAI Skydive, no usa modelo visual, navegador remoto, control del DOM, shell ni proveedores. Acciones fijas tipadas sobre un workspace propio en memoria: `prepare` (JSON), `validate` (motor real UIEP), `preview` (generador real de ficheros), `package` (ZIP real con hashes). Dos familias: SkillPack y PromptSystem, presets editables. Límite entrada 16 KiB, archivos 32 y 256 KiB salida. No modifica el Registry global ni la sesión de agente; se pueden descargar ZIP y traza JSON, no se ejecutan los archivos exportados. Confirmación explícita de plan y click por cada paso; no automación de otros sitios. Detener/navegar descarta artefactos parciales e invalida resultados asíncronos; reset borra traza. La cancelación no puede interrumpir código JS sincrónico ya en curso y no se promete aislamiento de proceso; operaciones cortas acotadas sin efectos externos. No persistencia ni conexión privada.

## Integración pública

La sección `dive-lab` se abre por `#/dives`, desde Inicio o Laboratorio. Sin entrada adicional al menú lateral. `dive-core.mjs` usa el motor existente; `dive-public.mjs` controla el workspace y la navegación invalida un plan abierto. Sin cambios de CSP (`connect-src 'none'`), ni dependencias nuevas. Los datos no salen del navegador.

## QA

`node --test tools/dive-public.test.mjs`: 4/4. Chromium real 390px SkillPack y 1440px PromptSystem: confirmar, 4 acciones, ZIP con CRC correcto, huella ZIP igual a UI y todos los ficheros coinciden SHA256 de manifiesto; cancelar tras primer paso y contrato inválido bloquean exportación, cero requests externos y cero errores JS, sin overflow móvil. Run `python3 tools/dive-browser-smoke.py OUT_DIR` con Playwright. Manifiesto guarda traza hasta inicio de packaging; traza JSON separada incluye fin de packaging y descarga preparada; no se puede incluir recursivamente el hash del propio ZIP dentro de sí mismo.
