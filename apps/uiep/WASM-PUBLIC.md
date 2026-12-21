# UIEP · ejecución pública WebAssembly en navegador

Este corte es una capacidad real adicional **sin servidor, cuenta, API ni credenciales**: generar binarios core WASM `add`, `sub`, `mul` (dos i32 → i32), validar o subir un módulo propio compatible, seleccionar un export verificado, introducir argumentos numéricos, confirmar una ejecución, detener el Worker y descargar el `.wasm` más el resultado JSON con SHA-256. No es generación de código con IA ni ejecución de aplicaciones arbitrarias.

## Seguridad y alcance

- Archivo ≤256 KiB; cabecera core v1, no WAT, ZIP, módulos precompilados ni componentes. Parser de secciones acotado y luego validación real `WebAssembly.compile()` del navegador. Secciones admitidas: custom limitada, tipos/funciones, imports vacía, memoria, exports y código. Los exports seleccionables se limitan a `add`, `sub`, `mul`, `run`, `calculate`, con firma de hasta 8 parámetros i32 y resultado i32. No hay `start`, globals, tablas/elementos ni segmentos data; un módulo C/Rust general puede rechazarse.
- Cero imports, incluido WASI: se comprueba antes de compilar y se verifica `WebAssembly.Module.imports` después; se instancia con `{}`. El huésped no recibe funciones u objetos JS, red, DOM, archivos, almacenamiento, stdin o shell. Worker estático confiable y desechable por intento.
- Hasta 128 funciones, 64 tipos, 256 locales por función, 4096 totales; memoria opcional con máximo explícito ≤1024 páginas de 64 KiB (64 MiB), no compartida, no memory64. Se limita la memoria lineal, no la compilación, pila, GPU ni toda la RAM del navegador/JIT. No existe fuel medido en navegador; se termina el Worker al vencer 1,5 s o pulsar Detener. Planificación del OS/navegador puede retrasar el timer. No ejecutar código de dudosa confianza; un fallo del navegador puede escapar límites lógicos.
- CSP conserva `connect-src 'none'` y añade `worker-src 'self'` y `script-src 'wasm-unsafe-eval'` sin habilitar JS eval. Solamente assets estáticos propios. No hay llamada al backend UIEP, WASM privado, servidor de IA ni fallback host. Guardar resultado es voluntario y local; no hay persistencia.
- Funciona en HTTPS/localhost con Worker de módulo, `WebAssembly` y SHA-256, sin instaladores. Si falta soporte, muestra estado no disponible y no ejecuta nada. Chromium escritorio 1440 px y viewport móvil 390 px verificados; Safari/iOS real requiere comprobación independiente.

## QA

`node --test tools/wasm-public.test.mjs`: 4 tests (binarios reales de las 3 operaciones, rechazo imports/sections/memory/overflow, módulo de memoria explícita, i32). QA E2E Chromium: genera y ejecuta `20+22=42`, verifica SHA del archivo descargado y JSON, binario inválido rechazado, módulo con bucle infinito termina por timeout, nueva ejecución `20×22=440` recupera correctamente. Sin requests externos ni errores JS.

## Especificaciones

- WebAssembly 3.0 binary module sections: https://webassembly.github.io/spec/core/binary/modules.html
- WebAssembly Core Specification (imports, start, memory): https://webassembly.github.io/spec/core/bikeshed/
- Worker.terminate(): https://developer.mozilla.org/en-US/docs/Web/API/Worker/terminate
- WebAssembly.Module.imports(): https://developer.mozilla.org/en-US/docs/WebAssembly/Reference/JavaScript_interface/Module/imports_static
