const GATEWAY = 'https://personal-ai-gateway.manuelalvarezdianez.workers.dev';
const MODEL = 'deepseek/deepseek-v4.1-flash-1214';
const SESSION_KEY = 'msb.personal.ai.session.v1';
const SITE_ORIGIN = 'https://manuelalvarez.dev';

type TextMessage = { role: 'user' | 'assistant'; content: string };

export function personalSession(): string | null {
  try {
    if (window.location.origin !== SITE_ORIGIN) return null;
    return window.localStorage.getItem(SESSION_KEY)?.trim() || null;
  } catch { return null; }
}

export function personalHtml(text: string): string | null {
  const match = text.trim().match(/^```html\s*\n([\s\S]+?)\n?```$/i);
  const html = match?.[1]?.trim() || null;
  return html && /^\s*(?:<!doctype html\b|<html\b)/i.test(html) ? html : null;
}

export async function requestPersonalApp(system: string, history: TextMessage[], prompt: string): Promise<string> {
  const token = personalSession();
  if (!token) throw new Error('DeepSeek personal: sesión no disponible. Vincula este dispositivo en Acceso personal MSB.');
  const headers = { Authorization: `Bearer ${token}` };
  const catalog = await fetch(`${GATEWAY}/v1/models`, { headers, cache: 'no-store', credentials: 'omit', redirect: 'error' });
  if (!catalog.ok) throw new Error(`DeepSeek personal: sesión o catálogo no disponibles (${catalog.status}). No se usará otro proveedor.`);
  const models = await catalog.json();
  if (!Array.isArray(models?.data) || !models.data.some((item: { id?: string }) => item?.id === MODEL)) {
    throw new Error('DeepSeek personal: el modelo solicitado no está disponible. No se usará otro proveedor.');
  }
  const response = await fetch(`${GATEWAY}/v1/chat/completions`, {
    method: 'POST', headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: MODEL, stream: false, messages: [{ role: 'system', content: system }, ...history, { role: 'user', content: prompt }] }),
    cache: 'no-store', credentials: 'omit', redirect: 'error',
  });
  if (!response.ok) throw new Error(`DeepSeek personal: consulta no disponible (${response.status}). No se usará otro proveedor.`);
  const data = await response.json();
  const text = data?.choices?.[0]?.message?.content;
  if (data?.model !== MODEL || typeof text !== 'string' || !personalHtml(text)) {
    throw new Error('DeepSeek personal: la respuesta no incluye HTML completo y válido para el sandbox. No se usará otro proveedor.');
  }
  return text;
}
