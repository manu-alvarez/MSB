export interface ModelPrice {
  inUsdPerMTok: number;
  outUsdPerMTok: number;
}

export const PRICES: Record<string, ModelPrice> = {
  'openai:gpt-4o-mini': { inUsdPerMTok: 0.15, outUsdPerMTok: 0.6 },
  'openai:gpt-4o': { inUsdPerMTok: 2.5, outUsdPerMTok: 10 },
  'openai:gpt-4.1-mini': { inUsdPerMTok: 0.4, outUsdPerMTok: 1.6 },
  'openai:o1-mini': { inUsdPerMTok: 3.0, outUsdPerMTok: 12.0 },
  'openai:o3-mini': { inUsdPerMTok: 1.1, outUsdPerMTok: 4.4 },
  'anthropic:claude-sonnet-4-20250514': { inUsdPerMTok: 3, outUsdPerMTok: 15 },
  'anthropic:claude-3-5-haiku-20241022': { inUsdPerMTok: 0.8, outUsdPerMTok: 4 },
  'google:gemini-2.0-flash': { inUsdPerMTok: 0.1, outUsdPerMTok: 0.4 },
  'ollama:local': { inUsdPerMTok: 0, outUsdPerMTok: 0 },
};

export const RECOMMENDED_MODELS: string[] = [
  'openai:gpt-4o-mini',
  'anthropic:claude-3-5-haiku-20241022',
  'google:gemini-2.0-flash',
  'ollama:local',
];

const ZW_RE = /[\u200B-\u200D\uFEFF]/g;

// single-pass via codepoint ranges — evita 4 scans + Unicode property escape
function isCjk(cp: number): boolean {
  return (
    (cp >= 0x3000 && cp <= 0x303f) ||
    (cp >= 0x3040 && cp <= 0x309f) ||
    (cp >= 0x30a0 && cp <= 0x30ff) ||
    (cp >= 0x4e00 && cp <= 0x9fff) ||
    (cp >= 0xac00 && cp <= 0xd7af) ||
    (cp >= 0xf900 && cp <= 0xfaff) ||
    (cp >= 0x20000 && cp <= 0x2ffff)
  );
}
function isEmoji(cp: number): boolean {
  return (
    (cp >= 0x1f300 && cp <= 0x1f9ff) ||
    (cp >= 0x2600 && cp <= 0x27bf) ||
    (cp >= 0x2300 && cp <= 0x23ff) ||
    (cp >= 0xfe00 && cp <= 0xfe0f) ||
    (cp >= 0x1f1e6 && cp <= 0x1f1ff)
  );
}

const TOKEN_CACHE = new Map<string, number>();
const TOKEN_CACHE_MAX = 256;
function cacheKey(text: string): string {
  return text.length < 256 ? text : text.slice(0, 128) + '\u0000' + text.slice(-64) + '\u0000' + text.length;
}

export function estimateTokens(text: string): number {
  if (!text) return 0;
  const key = cacheKey(text);
  const hit = TOKEN_CACHE.get(key);
  if (hit !== undefined) return hit;

  // strip zero-width without regex alloc per call? keep one replace (unavoidable) but single-pass for counts
  const cleaned = ZW_RE.test(text) ? text.replace(ZW_RE, '') : text;
  // reset lastIndex for global regex reuse
  ZW_RE.lastIndex = 0;

  let cjk = 0;
  let emoji = 0;
  let other = 0;
  for (let i = 0; i < cleaned.length; ) {
    const cp = cleaned.codePointAt(i)!;
    const len = cp > 0xffff ? 2 : 1;
    if (isCjk(cp)) cjk++;
    else if (isEmoji(cp)) emoji++;
    else other++;
    i += len;
  }
  const result = Math.ceil(other / 3.6) + Math.ceil(cjk * 1.5) + emoji;

  if (TOKEN_CACHE.size >= TOKEN_CACHE_MAX) {
    const first = TOKEN_CACHE.keys().next().value as string;
    TOKEN_CACHE.delete(first);
  }
  TOKEN_CACHE.set(key, result);
  return result;
}

export function clearTokenCache(): void {
  TOKEN_CACHE.clear();
}

export function estimateCostUsd(model: string, tokensIn: number, tokensOut: number): number {
  const p = PRICES[model];
  if (!p) return 0;
  return (tokensIn / 1e6) * p.inUsdPerMTok + (tokensOut / 1e6) * p.outUsdPerMTok;
}

export function formatCostUsd(cost: number): string {
  if (cost === 0) return '$0.00';
  if (cost < 0.01) return `$${cost.toFixed(4)}`;
  return `$${cost.toFixed(2)}`;
}
