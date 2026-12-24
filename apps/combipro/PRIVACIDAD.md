# CombiPro · corrección de privacidad del frontend

Base auditada: MSB main `06c25fe37427c366ab6b8d194e77939a19e53a82`.
Este ajuste de seguridad no certifica el proveedor de datos, no verifica contenido deportivo ni modifica el algoritmo existente.

- Retirados el selector IA heredado, su URL localhost y los atajos ocultos Modo Dios. No se usa un proxy compartido ni se solicita clave maestra.
- La clave de sesión se mantiene en memoria. Introducirla no inicia consultas, no se escribe ni en almacenamiento local ni de sesión ni en IndexedDB, no forma parte de la clave de caché, y el campo se borra al conectar. Una consulta existente requiere acción expresa del usuario después de introducir su propia clave; no hay refresco por reconectar la red, reenfocar, montar o introducir la clave; tampoco hay reintento automático. Al desconectar se limpia la caché y el estado temporal.
- La pantalla distingue datos no verificados de una consulta completada; mientras no exista una consulta verificada no habilita salidas. No muestra datos inventados.
- CSP bloquea conexiones a terceros distintos del proveedor ya existente, y no permite formularios, iframes, scripts remotos o URLs localhost. Se eliminaron fonts/preconnect remotos para que la mera apertura no emita tráfico a terceros; la tipografía usa los fallbacks CSS. Sin modificación de la normalización o algoritmo de cálculo.
- La persistencia de ajustes no secretos/historial se conserva. El merge no rehidrata la clave. Los antiguos nombres `msbross_*` son de origen compartido con otras apps, así que **no se leen, reutilizan ni borran globalmente** desde CombiPro; si anteriormente se guardó una clave, conviene revocarla y revisar/borrar la entrada antigua del navegador, con autorización específica para no afectar otras aplicaciones. No inspeccionar sus valores.
- Base del repo CombiPro independiente `375928163abcb2550795ec1cba0c0efcfc97d972` es diferente y más antigua que el bundle publicado por MSB; no sustituir el bundle por esa fuente sin resolver la discrepancia. Esta corrección no se propaga automáticamente a ese repositorio.
- QA aislada: Chrome móvil 390×844, todos los accesos externos bloqueados antes de red. Clave de prueba sintética sin persistencia, no acceso a IndexedDB, sin petición automática ni diálogo oculto; conexión/desconexión/recarga y pantalla no verificada sin salida; cero errores JS. No se hicieron llamadas de proveedor, no se accedió a credenciales reales, no se desplegó. La acción manual y la respuesta real del proveedor no forman parte de esta prueba.


## Agenda pública premium y revisión de cálculo — 24/12/2026

La portada consulta automáticamente el calendario real mediante el Worker compartido de Cloudflare, con la clave existente de The Odds API guardada como secreto en servidor. No se entrega al navegador. No se realizan consultas de cuotas con esa clave. Solo `/api/calendar`, sin parámetros; actualización global máxima una vez por hora, hasta 24 veces al día y sin reintentos automáticos. Una clave alternativa temporal se puede activar voluntariamente y solo se usa al pulsar consulta. No se conserva ni se transfiere al área de análisis. El área histórica requiere una clave propia y acción expresa para consultar cuotas; puede consumir sus créditos.

Premier League, Serie A, LaLiga y Bundesliga siempre disponibles; Champions y Europa League únicamente si sus eventos son válidos en la ventana de los próximos siete días Europe/Madrid. Estados de error y respuesta vacía separados. Los datos no son predicción ni horarios oficiales garantizados. No se inventan partidos ni resultados.

La primera comprobación real del 24/12 devolvió 20 eventos de Premier y cero de las otras cinco competiciones; el dato cambia con el tiempo. Consulta previa de proveedor HTTP 200, coste 0, 500 créditos restantes. Caché compartida, CORS y bloqueo de rutas comprobados. Los tests locales sintéticos no son datos reales.

El motor histórico ha sido auditado: cuotas del proveedor, porcentaje implícito no calibrado, combinaciones hipotéticas sin independencia demostrada, historia manual. Corrección del redondeo intermedio y de la terminología, sin cambiar selección ni ejecutar operaciones económicas. Véase [AUDITORIA.md](AUDITORIA.md).

## Generador naranja · edición vigente

La nueva portada integra consultas de cuotas con autorización expresa del visitante, límite compartido de 100 créditos gratuitos al mes, sin pago; clave servidor protegida y alternativa personal volátil. Calendario en `agenda.html`. Véase [README vigente](README.md). Las notas anteriores documentan versiones históricas.
