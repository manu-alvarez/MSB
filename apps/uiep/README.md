# UIEP · Universal Intelligence Engineering Platform

Laboratorio público de ingeniería IA (contratos UIEP P14, fuente 692962d). Cualquier visitante puede crear, validar, versionar, componer y exportar **20 familias de ingeniería** sin cuenta: 17 generadores de tipos nativos adaptados y 3 adaptadores nuevos de proyectos UES v1. Los tres últimos no son kinds independientes del registro/runtime nativo. El Studio determinista no se conecta a la consola privada, herramientas del propietario ni su Mac. El laboratorio ofrece inferencia experimental en navegador y un entorno separado de IA BYOK vía OpenRouter (clave del visitante, modelos gratuitos y consentimiento).

## OpenDive · Chromium remoto real

[Abre OpenDive](https://uiep-opendive-pilot.manuelalvarezdianez.workers.dev/) en una pestaña independiente, sin instalar extensión. Sesión del navegador gestionado Cloudflare Browser Run Free, captura JPEG periódica, navegación, desplazamiento y clic mediante controles supervisados o instrucciones de texto. Turnstile, máximo una sesión activa de 90 s, cuatro reservas/8 minutos al día y un turno por visitante/IP diario; sitios públicos HTTPS expresamente admitidos. No es streaming de vídeo ni control del sistema operativo. Dictado por voz depende del permiso y navegador; BYOK de texto con modelos gratuitos y consentimiento. La prueba pública abrió y cerró Chromium y mostró el portfolio; se corrigió la cola de acciones, verificada con pruebas unitarias, y desplazamiento real del backend Cloudflare de 0 a 400 px. La segunda prueba pública completa de la cola corregida permanece pendiente por cuota de visitante. Voz real e inferencia BYOK aún no certificadas. No se conecta a infraestructuras privadas ni se comparten claves.

## Dive BYOK y laboratorio de documentos

[Dive BYOK](dive-byok.html) consulta modelos de texto gratuitos publicados por OpenRouter con clave propia del visitante, propone una acción autorizable dentro de UIEP y permite recuperación léxica y evaluación local, con exportación/importación del corpus. Consulta [alcance y protocolo](DIVE-BYOK.md). No es control remoto del equipo. [Dive Companion](extension/) es una extensión opcional para navegación supervisada de la pestaña activa en Chromium. [Matriz de capacidades, REA y límites](CAPABILITIES.md).

## Qué puede hacer el visitante

| Familia | Salida pública |
|---|---|
| Agent | AgentSpec con identidad, instrucciones, perfil externo, memoria y límites |
| Workflow | DAG de agentes registrados en la sesión, con ramas verificadas |
| Multi-agent system | Sistema de miembros asociados a un Workflow real del registro local |
| Knowledge base | Contrato con identificadores de contenido y textos explícitos en ZIP; no embeddings |
| RAG | Configuración de referencias y CLI léxico que consulta documentos locales explícitos |
| Tool collection / MCP | Declaraciones de herramientas externas explícitas, no conectadas; MCP stdio portable para un endpoint autorizado |
| Evaluation | Dataset y puntuación léxica de outputs aportados, no evaluación semántica |
| Skill pack / Prompt system | Agent Skills portable, render y fixtures literales de prompts |
| Harness | Contrato de límites y CLI de comprobación de outputs capturados |
| Framework / Application / Agentic application / SaaS | Componentes declarativos, referencias de sesión, políticas y/o grafo de módulos; no provisioning |
| API platform | Contrato tipado y comprobación local de peticiones; no servicio expuesto |
| Enterprise architecture | Proyecto UES de matriz de roles y política deny-by-default; no aplica permisos en sistemas reales |
| Infrastructure stack | Proyecto UES y Compose declarativo con red interna, no root, sin pulls/ports/volumes y orden DAG |
| Deployment architecture | Proyecto UES y Deployment/NetworkPolicy Kubernetes con límites conservadores; no ejecuta apply ni pulls |
| Source project | API Contract Lab Node o extensión MV3 de notas/tareas local, ambos con código y tests; no generación arbitraria de lógica de negocio |

Crea primero los artefactos referenciados (por ejemplo, dos Agents distintos → Workflow → Multi-agent system; ApiPlatform → Application → SaaS; API→SourceProject). Carga un preset para ver la estructura editable, especifica los ID/versiones, valida y registra. Los presets son ejemplos de diseño, no respuestas generadas por IA. Las referencias sin versión se rechazan cuando son ambiguas. Cada nueva edición invalida la validación. El registro es efímero y las colisiones de contenido no sobrescriben versiones. La composición utiliza referencias exactas y topoSort; su formato público no equivale a despliegue. Los archivos ZIP tienen CRC y SHA-256 por archivo.

Los tres adaptadores de arquitectura utilizan el esquema nativo UES Project v1 y perfiles de configuración estrictos locales. No alteran el esquema ni añaden kinds al backend. Compose y Kubernetes se exportan como JSON/YAML válidos para revisión, sin desplegar. Los tags de imágenes son requisitos no verificados; para operar externamente, comprueba los digest y la compatibilidad con el runtime/CNI. Los perfiles de modelo y herramientas externos son requisitos declarados por el usuario, no conexiones verificadas. En el Studio determinista no se ejecuta inferencia, ToolRegistry, agentes, autenticación, provisioning, ingesta semántica ni el sandbox de la consola privada; tampoco se expone el runtime del propietario. Los CLI portables se ejecutan solamente si el visitante decide extraerlos y seguir sus instrucciones. No pegues datos personales o claves. Los borradores permanecen en la pestaña salvo el respaldo local explícito de versiones guiadas; no hay red exterior en el Studio principal (CSP connect-src none). Los respaldos se validan de nuevo al recuperar y no contienen sesiones ni claves. La página independiente de IA local permite únicamente descargar voluntariamente los pesos oficiales de Hugging Face; no envía prompts ni usa servicios de inferencia.

## Procedencia y reproducción

`engine.mjs` incluye contratos originales de `@uiep/agent-spec` (Zod 3.25.76), extractos de generadores y exportadores originales P14: Agent Skills, PromptRenderer, MCP stdio, RAG léxico, Harness offline, SourceProject Node y MV3. `engine-source.ts` y `public-families.ts` son la adaptación de construcción declarativa y referencias de sesión; `public-runtime-fixtures.mjs` es un subconjunto puro de comprobaciones de contrato y scoring léxico. `demo.mjs` contiene registro y ZIP STORED. El bundle no incluye servicios backend, URLs privadas o credenciales. Licencia de Zod: ZOD-LICENSE.txt.

Desde MSB con un checkout P14 de UIEP con dependencias ya instaladas (sin descargas):
```sh
python3 apps/uiep/tools/build-engine.py /ruta/al/checkout/UIEP/apps/uiep
node apps/uiep/tools/smoke-families.mjs
node --test apps/uiep/tools/public-runtime-fixtures.test.mjs apps/uiep/tools/architecture.test.mjs
EVIDENCE=/tmp/uiep-public-qa NODE_BIN=/ruta/a/node python3 apps/uiep/tools/smoke-public-all.py
python3 apps/uiep/tools/smoke.py --output /tmp/uiep-legacy-qa --node /ruta/a/node
```
Las pruebas Playwright levantan un servidor temporal solo en 127.0.0.1; verifican navegador, ZIP, esquema, huellas, versiones, composición y UI móvil, y ejecutan tests generados Node de los dos proyectos fuente. No usan proveedores, credenciales ni red externa.

## Ejecución local WASM

Además de los 17 generadores de contratos existe una mesa de ejecución numérica WebAssembly autónoma: crea módulos de suma/resta/multiplicación, importa módulos propios compatibles, valida y ejecuta exportaciones i32 en Worker efímero, con resultado y SHA-256 descargables. No admite imports, WASI, tablas, globals, start ni data; 256 KiB por módulo, memoria máxima explícita 64 MiB, 1,5 s de plazo por intento y botón de detención. No es terminal, ejecución de agentes, sandbox OS ni límite total del JIT. Consulta [WASM-PUBLIC.md](WASM-PUBLIC.md).

Para comprobar estructura Compose y Kubernetes contra esquemas oficiales obtenidos por separado (sin pull de imágenes, sin cluster):

```sh
python3 apps/uiep/tools/architecture-schema-check.py /tmp/uiep-public-qa /ruta/compose-spec.json /ruta/kubernetes-v1.34-swagger.json
```

## Control Center público · interfaz unificada

La edición pública adopta la identidad visual y navegación de la consola P14 (tema azul/cian de `theme.ts`, drawer 232 px, topbar, Home de tareas con aurora/retícula, nombres y rutas HashRouter de `Layout.tsx`/ `App.tsx`). Catálogo compacto en escritorio y tarjetas responsivas en móvil. Menú de cuatro entradas: Inicio, Crear, Mis proyectos y Laboratorio. Las vistas de Catálogo/Generador, Registry/Compositor/Export, Calidad/WASM/IA experimental se agrupan mediante navegación contextual. Las rutas históricas siguen resolviendo, pero los módulos no habilitados (conectores, administración privada, IA nube) no ocupan el menú ni muestran CTAs engañosos. No se incluye la API, login, servidor ni estado del entorno privado. Los iconos Material se reutilizan del paquete instalado (licencia en MATERIAL-ICONS-LICENSE.txt).

Verificación adicional de navegación y diseño: `EVIDENCE=/tmp/uiep-navigation-qa python3 apps/uiep/tools/smoke-navigation.py` (4 entradas principales, pestañas contextuales, 13 rutas históricas + Dive activo, drawer móvil y enlaces directos).

## IA local experimental · Laboratorio

La sección abre una pestaña independiente conservando los borradores del Studio. SmolLM2 135M Instruct q8 ejecuta inferencia real con Transformers.js/ONNX Runtime CPU/WASM; modelo pequeño principalmente inglés, salida no validada y máximo 64 tokens. Descarga opcional del peso oficial de 137 MB, revisión y SHA-256 fijados, o selección manual de archivo que no se sube. No se descargan pesos al abrir ni se persisten mediante la aplicación; runtime y tokenizador local de ~24 MB, sin binario ONNX en el repo. El Worker bloquea egress hacia otras fuentes y se detiene/libera por decisión del visitante. El modelo puede necesitar memoria sustancial adicional, Safari/iOS, GPU y Android no verificados. No sustituye a IA cloud (aún no conectada) ni al runtime de agentes. [Ficha y licencias](browser-ai/README.md).

Prueba integrada reproducible con peso oficial previamente descargado (sin solicitudes externas durante carga/inferencia):

```sh
EVIDENCE=/tmp/uiep-ai-qa WEIGHTS=/ruta/model_quantized.onnx python3 apps/uiep/tools/smoke-browser-ai.py
```

## Dive guiado y recorrido de inicio

Inicio ofrece cuatro objetivos claros: crear un agente, preparar un flujo, comprobar un resultado, ejecutar paso a paso. El catálogo conserva las 20 familias. El generador muestra ejemplos editables y lleva de comprobar a guardar y descargar, con indicaciones para crear referencias necesarias. Dive guiado (`#/dives`) se abre desde Inicio o Laboratorio: prepara, valida, genera y empaqueta un SkillPack o PromptSystem real en cuatro pasos confirmados. No controla otras páginas, dispositivos o software, no usa modelos ni ejecuta los artefactos generados. Ver [DIVE-PUBLIC.md](DIVE-PUBLIC.md).

QA: `node --test apps/uiep/tools/dive-public.test.mjs`, `python3 apps/uiep/tools/dive-browser-smoke.py /tmp/uiep-dive-qa` y `EVIDENCE=/tmp/uiep-visitor-qa python3 apps/uiep/tools/smoke-visitor.py` (Inicio → agente → comprobar/guardar/ZIP → flujo en 390 y 1440 px).

## Dive Web y selección de recursos
En Inicio, abre Dive Web para controlar acciones de UIEP con órdenes cortas, por voz o texto. Requiere confirmación por acción; no usa modelos ni claves, ni controla el equipo. La voz depende de las capacidades del navegador y puede funcionar con el dictado del teclado. El [catálogo de recursos IA](./index.html#/recursos) reúne 42 opciones clasificadas por función: uso en UIEP, habilidades y agentes, MCP y automatización, investigación/RAG/modelos y diseño/calidad/SEO. La búsqueda local insensible a acentos y los filtros se combinan sin red. Cada tarjeta declara uno de cinco estados: nativo, exportable, piloto/BYOK, entorno propio o externo. Sus enlaces oficiales no instalan ni conectan herramientas y no revelan información privada. Revisión 25/12/2026. La voz en Safari/iPhone y las respuestas con una clave BYOK real se deben comprobar por el visitante; consultar el catálogo de modelos no equivale a una inferencia.


### Ruta guiada pública

En Ingeniería, sigue Agente → Herramientas → Flujo → Composición. Los tres formularios generan las mismas entradas y se validan con el motor de contratos existente. Al registrar una versión guiada se incorpora al compositor; el flujo declara su dependencia del agente seleccionado. El grafo permite abrir las referencias exactas y detectar ciclos antes de descargar el ZIP. No ejecuta agentes ni conecta herramientas. Los 20 tipos siguen disponibles y el JSON avanzado se conserva.

En Mis artefactos, el respaldo local es voluntario, solo para contratos guiados y composición; no guarda borradores, credenciales, herramientas conectadas ni sesiones. Declara que no contiene datos sensibles antes de guardar. Recupera en una pestaña sin contratos; el motor reconstruye y valida los documentos y referencias, sin sobrescribir sesiones abiertas. Puedes borrar el respaldo sin afectar los artefactos abiertos. Descarga la sesión guiada en JSON para trasladarla entre Pages y Nominalia (el almacenamiento local es independiente por origen). Importa el archivo en la otra copia: se reconstruye y valida todo antes de reemplazar, y si hay una sesión activa se pide confirmación; un archivo inválido o cancelado no cambia nada. Límite 300.000 bytes UTF-8. Importar no modifica el respaldo local guardado. Conserva los ZIP de artefactos avanzados por separado. En Nominalia, el empaquetado estático adapta las extensiones a `.module.js` y referencias coherentes; las fuentes siguen siendo `.mjs`.

Prueba sin red ni inferencia: `node --test apps/uiep/guided-core.test.mjs`.

### Revisión pública Free opcional
El Studio principal mantiene `connect-src none`. Desde la versión registrada puedes copiar el JSON y abrir `assist.html` como página independiente. Pega solo un contrato no sensible; el envío requiere status habilitado, consentimiento y Turnstile. La respuesta es una explicación textual de diseño, no ejecuta recursos, ni modifica ni valida el contrato. Dive BYOK permanece intacto.

La página independiente de revisión también permite proponer un borrador Agent o ToolCollection. La salida JSON estricta se transforma mediante el editor guiado y se valida con el motor P14 real. Copia/descarga de la entrada y del contrato validado son opcionales; no se ejecuta ni modifica automáticamente el Studio.
