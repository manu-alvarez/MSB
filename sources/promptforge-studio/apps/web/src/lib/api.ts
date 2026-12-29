import type { Artifact, AssertResult, GenOptions } from '@pgen/core';

export interface CompileResponse {
  mode: 'compiled';
  artifact: Artifact;
}

export interface GenerateJsonResponse {
  mode: 'maestro' | 'compiled' | 'compiled_fallback';
  artifact: Artifact;
  maestroText?: string;
  usage?: { inputTokens: number | null; outputTokens: number | null };
  latencyMs?: number;
  warning?: string;
}

export interface StreamEvent {
  type: 'start' | 'delta' | 'done' | 'error';
  title?: string;
  mode?: string;
  delta?: string;
  text?: string;
  artifact?: Artifact;
  maestroText?: string;
  usage?: { inputTokens: number | null; outputTokens: number | null };
  latencyMs?: number;
  message?: string;
}

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    let msg = `HTTP ${res.status}`;
    try {
      const j = (await res.json()) as { error?: string };
      if (j.error) msg = j.error;
    } catch {}
    throw new Error(msg);
  }
  return (await res.json()) as T;
}

export function compileRemote(
  directive: string,
  options: Partial<GenOptions>,
): Promise<CompileResponse> {
  return postJson<CompileResponse>('/api/v1/compile', { directive, options });
}

export interface GeneratePayload {
  directive: string;
  options: Partial<GenOptions>;
  mode: 'compile' | 'auto' | 'maestro';
  stream: boolean;
  provider?: string;
  model?: string;
  apiKey?: string;
}

export function generateJson(payload: GeneratePayload): Promise<GenerateJsonResponse> {
  return postJson<GenerateJsonResponse>('/api/v1/generate', payload);
}

export async function generateStream(
  payload: GeneratePayload,
  handlers: {
    onStart?: (ev: StreamEvent) => void;
    onDelta: (text: string) => void;
    onDone: (ev: StreamEvent) => void;
    onError: (ev: StreamEvent) => void;
  },
): Promise<void> {
  const res = await fetch('/api/v1/generate', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`);

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    let idx: number;
    while ((idx = buffer.indexOf('\n\n')) >= 0) {
      const frame = buffer.slice(0, idx);
      buffer = buffer.slice(idx + 2);
      for (const rawLine of frame.split('\n')) {
        const line = rawLine.replace(/\r$/, '');
        if (!line.startsWith('data:')) continue;
        try {
          const ev = JSON.parse(line.slice(5)) as StreamEvent;
          if (ev.type === 'start') handlers.onStart?.(ev);
          else if (ev.type === 'delta' && ev.text) handlers.onDelta(ev.text);
          else if (ev.type === 'done') handlers.onDone(ev);
          else if (ev.type === 'error') handlers.onError(ev);
        } catch {}
      }
    }
  }
}

export interface EvalCheckResponse {
  totalCases: number;
  runs: {
    caseIndex: number;
    outputLength: number;
    results: AssertResult[];
  }[];
}

export function evalCheck(
  prompt: string,
  asserts: unknown[],
  cases: { output: string; measuredLatencyMs?: number }[],
): Promise<EvalCheckResponse> {
  return postJson<EvalCheckResponse>('/api/v1/eval/check', { prompt, asserts, cases });
}

export interface EvalRunResponse {
  title: string;
  provider: string;
  model: string;
  promptFilled: string;
  runs: {
    caseIndex: number;
    error?: string;
    outputPreview?: string;
    latencyMs?: number;
    usage?: { inputTokens: number | null; outputTokens: number | null };
    results?: AssertResult[];
  }[];
}

export function evalRun(payload: {
  directive: string;
  casesCount: number;
  provider?: string;
  model?: string;
  apiKey?: string;
}): Promise<EvalRunResponse> {
  return postJson<EvalRunResponse>('/api/v1/eval/run', payload);
}

export interface HealthResponse {
  ok: boolean;
  providersAvailable: string[];
  uptimeSec: number;
}

export function fetchHealth(): Promise<HealthResponse> {
  return fetch('/api/v1/health').then(async (r) => {
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return (await r.json()) as HealthResponse;
  });
}
