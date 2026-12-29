# Intercompiler 3D · revisión de arquitectura
Los datasets de ejemplo son ilustrativos. La importación local usa patrones de imports de archivos JS/TS elegidos por el usuario, no un parser AST completo. El grafo, inspección y exportación original permanecen locales.

La revisión IA pública Free es voluntaria (estado habilitado, consentimiento, Turnstile). Se envían únicamente identificadores N001…, contadores y una muestra de aristas anónimas; nunca nombres/rutas de archivos, código, descripciones, imports, claves o credenciales. La relación de IDs con archivos se muestra solo localmente. Los ciclos y recuentos se calculan localmente, y si hay más de 120 conexiones, la muestra se marca parcial. La salida requiere contrato JSON estricto con referencias a IDs existentes antes de ofrecer descarga. No se ejecuta código, ni se afirma diagnóstico de contenido o despliegue. Si el gateway no habilita intercompiler-3d, se conserva la funcionalidad local.

Prueba: `node --test graph-review.test.mjs`, sin llamadas de IA.
