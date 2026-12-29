import Dexie, { type Table } from 'dexie';
import type { Artifact } from '@pgen/core';

export interface StoredVersion {
  v: number;
  createdAtIso: string;
  changelog: string;
  artifact: Artifact;
}

export interface StoredPrompt {
  id: string;
  title: string;
  directive: string;
  createdAtIso: string;
  updatedAtIso: string;
  favorite: boolean;
  tags: string[];
  mode: 'compiled' | 'maestro' | 'compiled_fallback';
  maestroText?: string;
  versions: StoredVersion[];
  seed?: boolean;
}

export interface OutboxJob {
  seq?: number;
  kind: 'generate';
  payload: unknown;
  status: 'queued' | 'running' | 'done' | 'error';
  attempts: number;
  createdAtIso: string;
  updatedAtIso: string;
  targetPromptId?: string;
}

class PromptForgeDb extends Dexie {
  prompts!: Table<StoredPrompt, string>;
  jobs!: Table<OutboxJob, number>;

  constructor() {
    super('promptforge');
    this.version(1).stores({
      prompts: 'id, updatedAtIso, favorite',
      jobs: '++seq, status, kind',
    });
    this.version(2).stores({
      prompts: 'id, directive, updatedAtIso, favorite, *tags',
      jobs: '++seq, status, kind',
    });
  }
}

export const db = new PromptForgeDb();

export function uid(): string {
  return crypto.randomUUID();
}

export async function upsertGeneration(input: {
  directive: string;
  artifact: Artifact;
  mode: StoredPrompt['mode'];
  maestroText?: string;
}): Promise<StoredPrompt> {
  const now = new Date().toISOString();
  const existing = await db.prompts.where('directive').equals(input.directive).first();

  if (!existing) {
    const record: StoredPrompt = {
      id: uid(),
      title: input.artifact.title,
      directive: input.directive,
      createdAtIso: now,
      updatedAtIso: now,
      favorite: false,
      tags: inferTags(input.artifact),
      mode: input.mode,
      maestroText: input.maestroText,
      versions: [
        { v: 1, createdAtIso: now, changelog: 'Compilación inicial', artifact: input.artifact },
      ],
    };
    await db.prompts.put(record);
    return record;
  }

  const lastVersion = existing.versions[existing.versions.length - 1];
  let versions = existing.versions;

  if (lastVersion && lastVersion.artifact.promptMarkdown !== input.artifact.promptMarkdown) {
    versions = [
      ...existing.versions,
      {
        v: existing.versions.length + 1,
        createdAtIso: now,
        changelog: describeChange(lastVersion.artifact, input.artifact),
        artifact: input.artifact,
      },
    ].slice(-12);
  } else if (lastVersion) {
    versions = [...existing.versions.slice(0, -1), { ...lastVersion, artifact: input.artifact }];
  }

  const updated: StoredPrompt = {
    ...existing,
    title: input.artifact.title,
    mode: input.mode,
    maestroText: input.maestroText ?? existing.maestroText,
    versions,
    updatedAtIso: now,
  };
  await db.prompts.put(updated);
  return updated;
}

function describeChange(prev: Artifact, next: Artifact): string {
  const diffs: string[] = [];
  const prevTech = prev.techniques.join(',');
  const nextTech = next.techniques.join(',');
  if (prevTech !== nextTech) diffs.push('técnicas');
  if (prev.tokens.promptEstimate !== next.tokens.promptEstimate) diffs.push('tokens');
  if (prev.optionsUsed.strictJson !== next.optionsUsed.strictJson) diffs.push('JSON estricto');
  if (JSON.stringify(prev.optionsUsed.security) !== JSON.stringify(next.optionsUsed.security))
    diffs.push('seguridad');
  return diffs.length > 0 ? `Cambiaron: ${diffs.join(', ')}` : 'Ajustes editoriales del compilador';
}

function inferTags(artifact: Artifact): string[] {
  const tags = new Set<string>([artifact.analysis.domain]);
  for (const t of artifact.techniques.slice(0, 3)) tags.add(t);
  if (artifact.optionsUsed.strictJson) tags.add('json');
  return Array.from(tags).slice(0, 5);
}

const SEED_FLAG = 'pf_seeded_v1';

export async function ensureSeedSamples(): Promise<void> {
  if (localStorage.getItem(SEED_FLAG)) return;
  const { compilePrompt } = await import('@pgen/core');
  const seeds: { directive: string; tag: string }[] = [
    {
      directive:
        'Agente de investigación que busca papers recientes sobre optimización de prompts, los resume y devuelve un informe con citas en markdown',
      tag: 'ejemplo',
    },
    {
      directive:
        'Extrae productos, precios y fechas de facturas escaneadas y clasifícalas por categoría devolviendo JSON válido para integrar en una API',
      tag: 'ejemplo',
    },
  ];
  for (const s of seeds) {
    const artifact = compilePrompt({ directive: s.directive });
    const now = new Date().toISOString();
    await db.prompts.put({
      id: uid(),
      title: artifact.title,
      directive: s.directive,
      createdAtIso: now,
      updatedAtIso: now,
      favorite: false,
      tags: [s.tag, artifact.analysis.domain],
      mode: 'compiled',
      versions: [{ v: 1, createdAtIso: now, changelog: 'Ejemplo incluido', artifact }],
      seed: true,
    });
  }
  localStorage.setItem(SEED_FLAG, '1');
}

export async function exportBackup(): Promise<string> {
  const prompts = await db.prompts.toArray();
  return JSON.stringify(
    { schema: 'promptforge.backup/v1', exportedAtIso: new Date().toISOString(), prompts },
    null,
    2,
  );
}

export async function importBackup(jsonText: string): Promise<number> {
  const parsed = JSON.parse(jsonText) as { schema?: string; prompts?: StoredPrompt[] };
  if (parsed.schema !== 'promptforge.backup/v1' || !Array.isArray(parsed.prompts)) {
    throw new Error('Formato de backup inválido');
  }
  let count = 0;
  for (const p of parsed.prompts) {
    if (!p.id || !p.directive || !Array.isArray(p.versions)) continue;
    await db.prompts.put(p);
    count++;
  }
  return count;
}

export async function wipeAll(): Promise<void> {
  await db.prompts.clear();
  await db.jobs.clear();
  localStorage.removeItem(SEED_FLAG);
}

export async function enqueueJob(job: Omit<OutboxJob, 'seq'>): Promise<void> {
  await db.jobs.put(job as OutboxJob);
}

export async function pendingJobs(): Promise<OutboxJob[]> {
  return db.jobs.where('status').equals('queued').toArray();
}
