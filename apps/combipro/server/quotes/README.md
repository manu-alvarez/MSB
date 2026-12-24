# CombiPro · Worker de cuotas protegidas

Despliegue verificado el 24/12/2026 en Worker Free; version 20a557a9-00fa-4898-ac02-5c349809d621. Usa el enlace interno CALENDAR_SERVICE hacia combipro-calendar. Solo el adaptador de la experiencia web CombiPro, no un API de redistribución general. Único endpoint `POST /api/quotes` (sin parámetros URL). CORS para `https://manuelalvarez.dev` y `https://manu-alvarez.github.io` exclusivamente. La clave se configura mediante secreto Worker `ODDS_API_KEY` y viaja solo en cabecera de la API oficial. Nunca se registra ni se devuelve.

## Contrato

`{"leagues":["soccer_epl"],"markets":["1x2","over25","btts_yes"],"eventIds":["<id real de calendario>"]}`

Respuesta: `{ rows, checked, credits: {limit:100,used,reserved,remaining}, errors }`. `rows` conserva el esquema necesario para el motor (eventos, equipos, competencia, fecha, casa, mercado, última actualización, nombres/cuotas/punto). Se descartan enlaces, otros eventos, campos superfluos y mercados/puntos no imprescindibles. Sin penalti: mercado no documentado por el proveedor. `checked` es la marca temporal más antigua de las consultas en caché utilizadas; la hora de actualización del mercado se muestra separadamente. No son cuotas en tiempo real; instantáneas de hasta seis horas de caché y posibles datos parciales/ausentes.

## Presupuesto y control

- Catálogo fijo: cuatro ligas principales, Champions y Europa League. Calendario oficial independiente existente `https://combipro-calendar.manuelalvarezdianez.workers.dev/api/calendar`, con una sola GET y exclusión de eventos pasados / desconocidos / de otra liga.
- 1X2 y totales 2,5: consulta global por liga; alternativos 0,5/1,5, ambos marcan, doble oportunidad y sin empate: por evento. Solo región UE, máximo ocho eventos avanzados y 24 créditos potenciales por petición. Los mercados se deduplican y agrupan.
- Único Durable Object SQLite, presupuesto agregado de 100 créditos/mes UTC. Antes de toda petición externa se reservan y persisten los costes máximos pendientes en transacción síncrona. Cabeceras verificadas `x-requests-last` y `x-requests-remaining` determinan liquidación exacta y detienen solicitudes restantes si no hay suficiente crédito. Ante fallo, respuesta incierta o cabeceras inválidas, se conserva la reserva; no se reintenta automáticamente. Se cachean además las consultas fallidas durante seis horas para impedir repeticiones inmediatas. Se pausa alrededor del cambio mensual. La cuota del plan debe seguir siendo gratuita y verificada por el titular.
- Caché compartida por liga/evento y mercado durante seis horas; en la respuesta se vuelve a filtrar contra el calendario actual. No renovación automática ni API de cuotas arbitrarias. `remaining` no expresa el total del plan del proveedor: es el menor margen entre presupuesto compartido local y último máximo conocido del proveedor. CORS no autentica clientes directos, pero el presupuesto persistente fuerza el límite global incluso ante peticiones falsificadas.
- Concurrencia: 409 cuando una consulta está en curso. El singleton y las reservas durables evitan carreras y límites excedidos. Verificación de la clave y la aplicación de reglas de licenciamiento son responsabilidad del despliegue. Ninguna apuesta, enlace de casa o predicción se ejecuta.

## Pruebas

`node --test worker.test.mjs`: 10/10 offline. Validación estricta, calendario, sanitización, caché y TTL, máximos, respuesta incierta persistente, cabecera de cuota baja, CORS y validación efectiva de las sentencias SQL usando SQLite de Node. Verificación real separada: Premier 1X2 y totales, 20 encuentros cada uno; BTTS y alternativos en un partido, 4 créditos consumidos, una reserva conservadora mantenida, saldo del límite compartido 95. No se realizaron apuestas.

Fuentes oficiales:
- [The Odds API v4](https://the-odds-api.com/liveapi/guides/v4/)
- [Mercados](https://the-odds-api.com/sports-odds-data/betting-markets.html)
- [Cloudflare SQLite Durable Objects / transactionSync](https://developers.cloudflare.com/durable-objects/api/sqlite-storage-api/)
