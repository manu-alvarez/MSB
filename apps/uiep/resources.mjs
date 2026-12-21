const groups=[
 ['Conectar y automatizar',[
  ['MCP','https://modelcontextprotocol.io/','Estándar para conectar agentes a herramientas y fuentes de datos. No ejecuta agentes por sí solo.'],
  ['n8n','https://docs.n8n.io/','Construye flujos visuales con disparadores, APIs y pasos de revisión. Licencia fair-code.'],
  ['LangGraph','https://github.com/langchain-ai/langgraph','Orquesta agentes con estado y pasos recuperables cuando un flujo necesita más control.'],
  ['OpenAI Agents SDK','https://openai.github.io/openai-agents-python/','Construye agentes con herramientas, traspasos y trazas desde tu propia aplicación.']]],
 ['Construir y probar',[
  ['OpenHands','https://docs.openhands.dev/overview/introduction','Agente de desarrollo para trabajar sobre repositorios en un entorno autorizado y separado.'],
  ['Playwright','https://playwright.dev/','Prueba que una web realmente funciona; útil para flujos, pantallas y regresiones.'],
  ['Promptfoo','https://github.com/promptfoo/promptfoo','Compara prompts y modelos con casos de prueba repetibles antes de publicar.']]],
 ['Modelos, datos e interfaces',[
  ['Ollama','https://docs.ollama.com/','Ejecuta modelos en tu equipo para pruebas sin enviar el prompt a un proveedor de IA.'],
  ['OpenRouter','https://openrouter.ai/developers','API común para distintos modelos. Revisa precios y límites antes de usarlo.'],
  ['Open WebUI','https://docs.openwebui.com/','Interfaz de chat autohospedada para modelos y documentos propios.'],
  ['AnythingLLM','https://docs.anythingllm.com/','Consulta tus documentos en espacios de trabajo con recuperación de contexto (RAG).']]],
 ['Voz y pantalla',[
  ['OpenDive','https://opendive.sh/','Aplicación de escritorio para macOS. No está integrada ni se ejecuta en esta web.'],
  ['Dive Makeup','https://github.com/web-casa/divemakeup','Proyecto reciente de voz y pantalla con claves propias (BYOK). Candidato a evaluar, no instalado ni auditado por UIEP.']]]
];
const root=document.getElementById('resource-content');
function make(tag,t){const e=document.createElement(tag);if(t)e.textContent=t;return e;}
for (const [title,entries] of groups){
 const section=make('section');section.append(make('h3',title));
 const list=make('ul');list.className='resource-list';
 for(const [name,url,desc] of entries){
  const item=make('li'), a=make('a',name);a.href=url;a.target='_blank';a.rel='noopener noreferrer';
  item.append(a,make('p',desc));list.append(item);
 }
 section.append(list);root.append(section);
}
const examples=make('section');examples.append(make('h3','Flujos para empezar'));
const list=make('ol');
for(const item of [
 'Documentos → recuperación de contexto (RAG) → respuesta que cite sus fuentes.',
 'Petición de un usuario → borrador de ticket en n8n → revisión humana antes del envío.',
 'Cambio en una web → pruebas con Playwright → comparación de resultados con la versión anterior.'
])list.append(make('li',item));
examples.append(list);root.append(examples);
