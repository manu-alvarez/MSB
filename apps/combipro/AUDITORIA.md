# CombiPro · auditoría de la herramienta histórica de cálculo

Base: HTML y bundle publicados de CombiPro, recuperados en el árbol aislado de la agenda. No se consultaron proveedores ni se introdujeron claves reales.

## Diagnóstico

- La cuota decimal es publicada por The Odds API. El motor calcula `round(100/o)` como porcentaje implícito, no una probabilidad real. El margen de la casa no se elimina. No hay modelo predictivo calibrado ni resultados deportivos verificados.
- Se construyen seis grupos aleatorios, con una selección por partido, y se devuelven hasta tres por retorno bruto. Los umbrales de 60/40/20 son filtros de cuota, no estimaciones de riesgo comprobado. No se optimiza la selección en esta revisión.
- El proveedor toma la primera casa con mercado 1X2 completo, no conserva la última actualización por mercado ni impone una única casa a una combinación. El producto de cuotas es un cálculo teórico, no una oferta ejecutable de una casa. Doble oportunidad/sin empate no están disponibles en el adaptador y se descartan sus precios nulos.
- El módulo histórico consulta como máximo tres competiciones por acción, con mercados h2h + totals; la agenda independiente consulta eventos de las cuatro ligas principales y UEFA si procede. La consulta de cuotas está sujeta al límite de créditos de la API; no es equivalente a la de eventos.
- El historial almacena cálculos creados localmente; los resultados favorables/desfavorables se anotan manualmente y los importes son hipotéticos. No existe enlace a apuestas reales, liquidaciones, anulaciones ni resultados oficiales. No se presenta como rendimiento comprobado.

## Cambios mínimos y verificables

1. `legacy.html`: aviso permanente de alcance, margen, independencia, retorno bruto teórico, casas distintas, historial local/manual y coste de cuota. Únicamente cambia el identificador de caché de script.
2. `assets/index-V1VRWqsC.js`: 25 sustituciones textuales exactas y guardadas para corregir lenguaje de garantía, clasificación, retorno e historial; calcula el producto de recíprocas sin redondearlas previamente y conserva el redondeo final del porcentaje almacenado. Filtros, muestra de candidatos, número de consultas, importes y selección aleatoria permanecen intactos.
3. Adaptador de cuotas y agenda no modificados. No se despliega desde este directorio.

## Verificación aislada

- Node 22: comprobación sintáctica del bundle superada.
- `verify.mjs`: 15 pares de escenarios sintéticos (tres perfiles × cinco mercados) comparan antes/después, mismos candidatos, orden, importes y retornos. Producto implícito exacto y textos comprobados. Los escenarios no representan partidos ni resultados reales.
- `browser-smoke.cjs`: viewport 390×844, recursos locales y todas las solicitudes externas interceptadas, sin audio, sin provider real. No se produce tráfico de cuotas hasta pulsar consulta, tres consultas sintéticas exactas, correctos textos y anotaciones manuales, cero errores JS y clave sintética ausente en almacenamiento. Adaptador byte-idéntico a base.

SHA-256 `legacy.html`: `beced8f0742e18dffc168902c6bf77bd7364814d9665ce9b23d718a404059faf`

SHA-256 `assets/index-V1VRWqsC.js`: `f7f6369750f83ea26b0acbdc56fcc985b04ea4550d084de4de6c2cb1d0bf8dd4`

Esta corrección no certifica predicciones ni ganancias reales y no amplía consultas, mercados, recomendaciones, automatización ni acciones económicas.
