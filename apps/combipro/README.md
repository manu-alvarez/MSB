# CombiPro · generador de combinaciones informativas

Interfaz principal: `index.html`; agenda: `agenda.html`. Identidad naranja/cobre, diseño responsive accesible, datos reales sin ejemplos. Selección de Premier League, Serie A, LaLiga y Bundesliga; Champions/Europa League solo cuando figuran partidos en el calendario de siete días, Europe/Madrid. Sin pagos ni registro de apuestas.

## Datos y mercados

- `h2h`: 1X2; `totals`: más/menos 2,5 si el proveedor devuelve esa línea. `alternate_totals`: más/menos 0,5 y 1,5; `btts`: ambos marcan; `double_chance`: doble oportunidad; `draw_no_bet`: sin empate, con devolución condicional. Estos últimos se consultan por evento, según disponibilidad del proveedor. Mercado penalti no documentado por Odds API: deshabilitado, no se inventan precios.
- Calendario gratuito de The Odds API por servidor protegido. Cuotas del proveedor en instantáneas verificadas, no datos en vivo garantizados. Servidor compartido con máximo 100 créditos/mes, 24 por consulta y 8 eventos avanzados; caché 6 horas por mercado, liga/partido, reserva persistente antes de solicitar, no reintentos automáticos. Clave exclusivamente en servidor; alternativa personal temporal y voluntaria en navegador, sin persistencia. El acceso público no requiere introducir clave para consulta compartida.
- Monitorizar `x-requests-remaining` y `x-requests-last`; no contratar planes de pago. Fuentes: [documentación V4](https://the-odds-api.com/liveapi/guides/v4/), [mercados](https://the-odds-api.com/sports-odds-data/betting-markets.html), [condiciones](https://the-odds-api.com/terms-and-conditions.html), [ranking UEFA](https://www.uefa.com/nationalassociations/uefarankings/country/).

## Cálculo y explicaciones

Los perfiles son filtros de cuota implícita, no niveles de seguridad: Umbral implícito ≥60% (umbral implícito redondeado ≥60%, 2–3 selecciones), Intermedia (≥40%, 2–5), Pelotazo (≥20%, 2–8). **No representan probabilidades de victoria ni garantías.** Combinaciones hipotéticas sin ranking de supuesta rentabilidad, un partido distinto por selección, un mismo operador, cuota conjunta multiplicada y recíproco teórico sin redondeo intermedio. La hipótesis de independencia no está demostrada. Sin empate tiene devolución condicional; no se muestra probabilidad conjunta cuando hay anulación. No se tramitan apuestas. IA Workers AI opcional para explicar matemáticas (máximo cuatro veces/día), sin nombres de equipos ni datos personales ni recomendaciones; no genera pronósticos o números de acierto.

Además, cuando el propietario activa la sesión personal de MSB, dispone de un botón independiente para explicar el mismo cálculo con DeepSeek 1214. Conserva los cuatro campos acotados, el prompt aritmético y los filtros de salida del Worker público. Sin nombres, importes, predicciones, cuotas públicas nuevas o fallback automático: si falla, la aritmética calculada se mantiene.

## Investigación de fuentes extra

OpenFootball football.json declara dominio público, pero el snapshot d2e7f3a19cc33c927bc094a6206e6251475cfa20 (22/12/2026) carece de 424 resultados de partidos pasados 2026/27; 2025/26 faltan 90. Última temporada completa común 2023/24 (1446 partidos), demasiado antigua para afirmar condiciones actuales. Excluida del generador. [Football-data.org](https://www.football-data.org/coverage) tiene plan gratuito para cuatro ligas y Champions pero no Europa League, requiere token, y [API-Football](https://www.api-football.com/terms) no concede automáticamente derechos de publicación; no se conectan ni se prometen fuentes no verificadas. No se valida un sistema predictivo todavía.

## QA y despliegue

`node --test assets/engine.test.mjs assets/market-provider.test.mjs` (13 pruebas); server/quotes (10), server/calendar (4), server/explain (4); pruebas de navegador con tráfico de pruebas interceptado y sin datos ficticios en entrega. La prueba real 24/12 verificó 20 encuentros 1X2, 20 con totales y un partido con BTTS y alternativos, cuatro créditos consumidos, una reserva conservadora por un fallo previo sin consumo; 95 disponibles en el límite compartido de 100. No se han realizado apuestas ni compras. Worker Free.

Los secretos no se incluyen en el repositorio. Configure URLs de conexión mediante meta tags de index.html, CSP limitado, `wrangler secret put ODDS_API_KEY` por separado. Despliegue estático explícito en MSB. `server/quotes` depende del servicio interno `combipro-calendar`; no usar el endpoint como servicio de reventa de datos.
