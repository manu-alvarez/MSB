export const reviewed='2026-12-25';
export const categories=Object.freeze({
 uiep:'Empezar en UIEP', skills:'Habilidades y agentes', workflows:'MCP y automatización',
 research:'Investigación, RAG y modelos', quality:'Diseño, calidad y SEO'
});
export const states=Object.freeze({
 native:['Nativo','Funciona en el navegador; no implica inferencia externa.'],
 export:['Exportable','Genera un artefacto portable, no un agente conectado.'],
 conditional:['Piloto / BYOK','Ejecución sujeta a requisitos, cuota y consentimiento.'],
 own:['Entorno propio','Necesita instalación o configuración independiente; no está conectado aquí.'],
 external:['Externo','Referencia oficial; puede requerir cuenta o pago.']
});
const gen=type=>'#/engineering/generar?type='+type;
const e=(id,name,category,state,description,url,tags)=>Object.freeze({id,name,category,state,description,url,tags});
export const resources=Object.freeze([
 e('dive','Dive guiado','uiep','native','Convierte comandos admitidos en navegación y acciones guiadas con confirmación. No controla otras pestañas.','#/dives','voz texto comandos'),
 e('opendive','OpenDive · Chromium remoto','uiep','conditional','Abre un navegador remoto independiente. Piloto de 90 segundos con aforo y destinos limitados; no accede a tu equipo.','https://uiep-opendive-pilot.manuelalvarezdianez.workers.dev/','sandbox navegador voz'),
 e('byok','Dive BYOK','uiep','conditional','Interpreta consultas con tu clave OpenRouter y modelos gratuitos admitidos; propone navegación, sin controlar el ordenador.','./dive-byok.html','voz texto ia clave api'),
 e('wasm','Laboratorio WASM','uiep','native','Ejecuta operaciones aisladas de cálculo y comprobación en un worker local.','#/engineering/wasm-lab','sandbox cálculo aislamiento'),
 e('browser-ai','IA en navegador','uiep','conditional','Inferencia experimental con descarga voluntaria de modelo y requisitos de dispositivo.','./browser-ai/','webgpu modelo local'),
 e('opendive-desktop','OpenDive · proyecto original de escritorio','uiep','external','Referencia externa de voz y pantalla para macOS; es distinta del piloto Chromium de UIEP.','https://opendive.sh/','voz pantalla escritorio'),
 e('dive-makeup','Dive Makeup','uiep','external','Proyecto abierto de voz y anotación de pantalla con claves propias, candidato para evaluación independiente.','https://github.com/web-casa/divemakeup','voz pantalla mcp byok'),
 e('skillpack','SkillPack UIEP','skills','export','Crea instrucciones y habilidades portables, valida y descarga ZIP.',gen('skill-pack'),'skills habilidades instrucciones'),
 e('agent','Agent UIEP','skills','export','Define identidad, herramientas declaradas y límites de un agente. No ejecuta un LLM.',gen('agent'),'agentes instrucciones contrato'),
 e('multi','MultiAgent UIEP','skills','export','Define equipos con un workflow ya registrado y referencias de agentes verificables.',gen('multi-agent-system'),'subagentes equipos coordinación'),
 e('agent-skills','Agent Skills','skills','external','Especificación portable de habilidades con SKILL.md, instrucciones y recursos.','https://agentskills.io/specification','estándar skill'),
 e('superpowers','Superpowers','skills','external','Habilidades de planificación, depuración, desarrollo y revisión para agentes de código.','https://github.com/obra/superpowers','tdd coding ingeniería'),
 e('karpathy','Karpathy Guidelines','skills','external','Reglas comunitarias inspiradas en las observaciones de Andrej Karpathy: cambios precisos, simplicidad y objetivos verificables.','https://github.com/multica-ai/andrej-karpathy-skills','código revisión'),
 e('vercel','Vercel Agent Skills','skills','external','Recetas para React, diseño y desarrollo web; consulta sus requisitos de instalación.','https://github.com/vercel-labs/agent-skills','react frontend ui ux'),
 e('anthropic','Anthropic Skills','skills','external','Ejemplos oficiales de habilidades y paquetes de instrucciones para agentes compatibles.','https://github.com/anthropics/skills','claude skills'),
 e('agents-sdk','OpenAI Agents SDK','skills','own','Implementa agentes con herramientas, traspasos y trazas desde tu propia aplicación.','https://openai.github.io/openai-agents-python/','python multiagente sdk'),
 e('opencode','OpenCode','skills','own','Agente de código que usa proveedores configurados por ti; trabaja en repositorios autorizados.','https://opencode.ai/docs/','coding cli terminal'),
 e('openhands','OpenHands','skills','own','Agente de desarrollo que necesita un entorno de trabajo aislado y permisos limitados.','https://docs.openhands.dev/overview/introduction','coding sandbox'),
 e('workflow','Workflow UIEP','workflows','export','Diseña un flujo con dependencias y agentes previamente registrados; descarga su contrato.',gen('workflow'),'automatización dag'),
 e('mcp-export','Servidor MCP UIEP','workflows','export','Genera un manifiesto y archivos de servidor MCP para ejecutar en un entorno autorizado.',gen('mcp-server'),'mcp stdio'),
 e('mcp','Model Context Protocol','workflows','external','Estándar de conexión de agentes con herramientas y recursos; no es un runtime.','https://modelcontextprotocol.io/','mcp protocolo'),
 e('github-mcp','GitHub MCP Server','workflows','own','Conecta repositorios, issues y pull requests mediante credenciales y permisos propios.','https://github.com/github/github-mcp-server','git código repositorios'),
 e('playwright-mcp','Playwright MCP','workflows','own','Control de navegador mediante herramientas MCP en un contexto autorizado.','https://github.com/microsoft/playwright-mcp','browser navegador pruebas'),
 e('n8n','n8n','workflows','own','Flujos visuales con disparadores, APIs y revisiones. Consulta su licencia y costes de alojamiento.','https://docs.n8n.io/','automatización workflow'),
 e('langgraph','LangGraph','workflows','own','Orquestación de agentes con estado, pasos recuperables y control de flujo.','https://github.com/langchain-ai/langgraph','python multiagente'),
 e('rag','RAG UIEP','research','export','Genera contrato y recursos de recuperación léxica local; no es una base vectorial conectada.',gen('rag-system'),'documentos búsqueda conocimiento'),
 e('ollama','Ollama','research','own','Servidor para ejecutar modelos en tu equipo y conectarlos mediante API propia.','https://docs.ollama.com/','local llm'),
 e('llamacpp','llama.cpp','research','own','Inferencia local GGUF y servidor compatible con API OpenAI en hardware compatible.','https://github.com/ggml-org/llama.cpp','local gguf cuantización'),
 e('litellm','LiteLLM','research','own','Gateway de modelos para unificar proveedores y configurar rutas y presupuestos.','https://docs.litellm.ai/','api proxy'),
 e('openrouter','OpenRouter','research','external','Acceso unificado a modelos; verifica precios, cuotas y condiciones de cada proveedor.','https://openrouter.ai/docs/','api modelos byok'),
 e('openwebui','Open WebUI','research','own','Interfaz autohospedada para conversar con modelos y consultar documentos.','https://docs.openwebui.com/','rag chat interfaz'),
 e('anythingllm','AnythingLLM','research','own','Espacios para consultar documentos con recuperación de contexto y modelos configurados.','https://docs.anythingllm.com/','rag chat documentos'),
 e('exa','Exa','research','external','Búsqueda y recuperación web mediante API propia; comprueba el plan y costes.','https://exa.ai/docs','research investigación web'),
 e('parallel','Parallel','research','external','APIs de búsqueda, extracción e investigación web; requieren configuración y pueden generar costes.','https://docs.parallel.ai/','research deep research'),
 e('google','Google Search grounding','research','external','Fundamenta respuestas Gemini con búsquedas; disponibilidad y tarifas dependen del servicio.','https://aistudio.google.com/docs/google-search','google gemini búsqueda'),
 e('quality','Quality Engine UIEP','quality','native','Valida contratos y evalúa salidas que tú aportas; no invoca modelos.','#/engineering/calidad','evaluación api calidad'),
 e('playwright','Playwright','quality','own','Pruebas reproducibles de navegación y regresión en una web.','https://playwright.dev/','testing e2e frontend'),
 e('promptfoo','Promptfoo','quality','own','Evalúa prompts, modelos y agentes con casos repetibles y verifica resultados.','https://www.promptfoo.dev/docs/','eval pruebas'),
 e('wcag','WCAG','quality','external','Guías W3C para accesibilidad; combina auditoría técnica y revisión humana.','https://www.w3.org/WAI/standards-guidelines/wcag/','accesibilidad contraste ux'),
 e('lighthouse','Lighthouse','quality','external','Audita rendimiento, accesibilidad y buenas prácticas; un resultado no certifica toda la web.','https://developer.chrome.com/docs/lighthouse/overview/','performance seo'),
 e('search-central','Google Search Central','quality','external','Documentación de descubrimiento, indexación y SEO técnico.','https://developers.google.com/search/docs','seo búsqueda posicionamiento'),
 e('figma','Figma MCP Server','quality','own','Aporta contexto de diseño a herramientas compatibles con permisos propios.','https://developers.figma.com/docs/figma-mcp-server/','ui ux frontend diseño')
]);
const normalize=value=>String(value??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
export function filterResources({query='',category='',state=''}={}){
 const words=normalize(query).trim().split(/\s+/).filter(Boolean);
 return resources.filter(r=>(!category||r.category===category)&&(!state||r.state===state)&&words.every(w=>normalize([r.name,r.description,r.tags].join(' ')).includes(w)));
}
