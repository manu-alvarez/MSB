/** App Generator public-only OpenRouter adapter. No personal session access. */
const KEY = "msb.app-generator.openrouter.session.v1";
const URL = "https://openrouter.ai/api/v1/chat/completions";
const MODEL = "openrouter/free";
const valid = value => typeof value === "string" && /^sk-or-v1-[A-Za-z0-9_-]{20,}$/.test(value);
export function readPublicKey(storage = globalThis.sessionStorage) {
  try { const key = storage.getItem(KEY); return valid(key) ? key : ""; } catch { return ""; }
}
export function savePublicKey(value, storage = globalThis.sessionStorage) {
  const key = typeof value === "string" ? value.trim() : "";
  if (key && !valid(key)) throw new Error("Introduce una clave de OpenRouter válida (sk-or-v1-…).");
  try { if (key) storage.setItem(KEY, key); else storage.removeItem(KEY); }
  catch { throw new Error("El navegador no permite guardar la clave durante esta sesión."); }
}
function completeHTML(value) {
  if (typeof value !== "string") return null;
  const html = value.trim().match(/^\x60\x60\x60html\s*\n([\s\S]+?)\n?\x60\x60\x60$/i)?.[1]?.trim();
  return html && /^\s*(?:<!doctype html\b|<html\b)/i.test(html) && /<\/html>\s*$/i.test(html) ? value : null;
}
export async function generatePublic({system, history, prompt, consent, mode}, {storage = globalThis.sessionStorage, request = globalThis.fetch} = {}) {
  if (mode !== "public" || consent !== true) throw new Error("Autoriza el envío de esta conversación pública a OpenRouter.");
  const key = readPublicKey(storage);
  if (!key) throw new Error("Configura tu clave OpenRouter Free en el botón de ajustes.");
  if (typeof system !== "string" || typeof prompt !== "string" || !prompt.trim() || !Array.isArray(history)) throw new Error("Consulta inválida.");
  const messages = [{role:"system",content:system}, ...history
    .filter(m => m && (m.role === "user" || (m.role === "assistant" && completeHTML(m.content))) && typeof m.content === "string")
    .map(({role,content})=>({role,content})), {role:"user",content:prompt}];
  let response;
  try {
    response = await request(URL, {
      method:"POST", headers:{"Authorization":"Bearer "+key,"Content-Type":"application/json"},
      credentials:"omit", cache:"no-store", redirect:"error", referrerPolicy:"no-referrer",
      body:JSON.stringify({model:MODEL,messages,stream:false,provider:{max_price:{prompt:0,completion:0,request:0,image:0}},plugins:[]})
    });
  } catch { throw new Error("OpenRouter Free no está disponible. No se utilizará otro proveedor."); }
  if (!response.ok) {
    if (response.status === 401 || response.status === 403) throw new Error("Clave OpenRouter no válida o acceso denegado. Revisa los ajustes.");
    if (response.status === 429) throw new Error("Cuota gratuita agotada. Inténtalo más tarde; no se usarán modelos de pago.");
    throw new Error("OpenRouter Free no respondió correctamente ("+response.status+"). No se usará otro proveedor.");
  }
  let result;
  try { result = await response.json(); } catch { throw new Error("Respuesta de OpenRouter no válida."); }
  if (typeof result?.model !== "string" || !(result.model === MODEL || result.model.endsWith(":free")) || (result?.usage?.cost != null && Number(result.usage.cost) !== 0))
    throw new Error("OpenRouter no confirmó un modelo gratuito. Respuesta descartada.");
  const html = completeHTML(result?.choices?.[0]?.message?.content);
  if (!html) throw new Error("La respuesta no incluye HTML completo. Prueba otra indicación.");
  return html;
}
