// Curated, pure subset of UIEP P14 (692962d). No storage, provider, network or Node runtime.

import { z } from 'zod';
import { API_VERSION, EntityIdSchema, SemVerSchema, PromptRenderPolicySchema, PromptFixtureSchema, validateEngineeringArtifact } from '@uiep/agent-spec';

import { buildAgentSkillFiles } from './agent-skill-export.service';
import { buildPromptRendererFiles } from './prompt-renderer-export.service';
import { buildPreset, DraftRevision } from './engineering-draft';
import { topoSortDraft } from './engineering';
export { DraftRevision, topoSortDraft };

export interface GeneratorError {
  ok: false;
  status: 400 | 409;
  code?: string;
  errors: Record<string, string[]>;
}

function toErrors(error: z.ZodError): Record<string, string[]> {
  const errors: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const key = issue.path.length > 0 ? issue.path.join('.') : '(raíz)';
    (errors[key] ??= []).push(issue.message);
  }
  return errors;
}

function parseErr<T extends z.ZodTypeAny>(schema: T, input: unknown): { ok: true; data: z.infer<T> } | GeneratorError {
  const parsed = schema.safeParse(input);
  if (parsed.success) {
    return { ok: true, data: parsed.data };
  }
  return { ok: false, status: 400, errors: toErrors(parsed.error) };
}

function slugify(raw: string): string {
  const slug = raw
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '') // diacríticos descompuestos (ó→o, ¬ salto a '-x-s')
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 63);
  return slug.length >= 3 ? slug : `gen-${slug}`;
}

const OnConflictSchema = z.enum(['error', 'bump']).default('error');

const PromptSysInputSchema = z.object({
  id: EntityIdSchema.optional(),
  name: z.string().min(1).max(110),
  prompts: z
    .array(
      z.object({
        name: z.string().min(1).max(80),
        description: z.string().max(250).optional(),
        template: z.string().min(1).max(8000),
        variables: z
          .array(z.object({ name: z.string().regex(/^[a-z][a-zA-Z0-9_]{0,31}$/), type: z.enum(['string', 'number', 'boolean']), required: z.boolean().optional(), default: z.unknown().optional() }))
          .max(16)
          .default([]),
      }),
    )
    .min(1)
    .max(16),
  compositions: z
    .array(
      z.object({
        id: EntityIdSchema.optional(),
        steps: z
          .array(z.object({ prompt: z.string().min(1).max(80), inputs: z.record(z.string().max(64), z.string().max(2000)).default({}) }))
          .min(1)
          .max(8),
      }),
    )
    .max(4)
    .default([]),
  renderPolicy: PromptRenderPolicySchema.optional(),
  fixtures: z.array(PromptFixtureSchema).max(50).optional(),
  version: SemVerSchema.default('1.0.0'),
  onConflict: OnConflictSchema,
});

const SkillPackInputSchema = z.object({
  id: EntityIdSchema.optional(),
  name: z.string().min(1).max(110),
  skills: z
    .array(
      z.object({
        id: z.string().min(1).max(64),
        description: z.string().min(1).max(500),
        instructions: z.string().min(1).max(4000),
        inputs: z.array(z.object({ name: z.string().max(64), type: z.enum(['string', 'number', 'boolean', 'object']) })).max(8).default([]),
        outputs: z.array(z.object({ name: z.string().max(64), type: z.enum(['string', 'number', 'boolean', 'object']) })).max(8).default([]),
      }),
    )
    .min(1)
    .max(16),
  compatibility: z.string().max(300).optional(),
  version: SemVerSchema.default('1.0.0'),
  onConflict: OnConflictSchema,
});

function withMeta(apiVersion: string, kind: string, id: string, name: string, version: string, description: string, spec: unknown): Record<string, unknown> {
  return { apiVersion, kind, metadata: { id, name, version, description }, spec };
}

function buildPromptSystemDoc(input: z.infer<typeof PromptSysInputSchema>): { ok: true; doc: Record<string, unknown> } | GeneratorError {
  const prompts = input.prompts.map((p) => ({
    id: slugify(p.name),
    name: p.name,
    ...(p.description === undefined ? {} : { description: p.description }),
    template: p.template,
    variables: p.variables.map((v) => ({
      name: v.name,
      type: v.type,
      required: v.required ?? true,
      ...(v.default === undefined ? {} : { default: v.default }),
    })),
  }));
  const byName = new Map(input.prompts.map((p, i) => [p.name, prompts[i].id]));
  const seen = new Set<string>();
  for (const p of prompts) {
    if (seen.has(p.id)) {
      return { ok: false, status: 400, errors: { prompts: [`nombre de prompt produce id duplicado: '${p.id}' (renombrar '${p.name}')`] } };
    }
    seen.add(p.id);
  }
  const compositions = input.compositions.map((c, i) => ({
    id: c.id ?? `composicion-${i + 1}`,
    steps: c.steps.map((s) => {
      const promptId = byName.get(s.prompt);
      if (!promptId) {
        return { promptId: null, inputs: s.inputs };
      }
      return { promptId, inputs: s.inputs };
    }),
  }));
  for (const c of compositions) {
    if (c.steps.some((s) => s.promptId === null)) {
      return { ok: false, status: 400, errors: { compositions: [`composición referencia un prompt inexistente (usa un nombre declarado)`] } };
    }
  }
  const id = input.id ?? slugify(input.name);
  if (!EntityIdSchema.safeParse(id).success) {
    return { ok: false, status: 400, errors: { id: [`id derivado de '${input.name}' no es válido`] } };
  }
  const doc = withMeta(API_VERSION, 'PromptSystem', id, input.name, input.version, 'Sistema de prompts versionado generado por UIEP (Misión 12).', {
    prompts,
    compositions: compositions.map((c) => ({ id: c.id, steps: c.steps })),
    ...(input.renderPolicy ? { renderPolicy: input.renderPolicy } : {}),
    ...(input.fixtures ? { fixtures: input.fixtures } : {}),
  });
  const validated = validateEngineeringArtifact(doc);
  if (!validated.ok) return { ok: false, status: 400, errors: validated.errors };
  return { ok: true, doc };
}

function buildSkillPackDoc(input: z.infer<typeof SkillPackInputSchema>): { ok: true; doc: Record<string, unknown> } | GeneratorError {
  const skills = input.skills.map((s) => ({
    id: slugify(s.id),
    name: s.id,
    description: s.description,
    instructions: s.instructions,
    inputs: s.inputs,
    outputs: s.outputs,
    dependencies: [],
  }));
  const seen = new Set<string>();
  for (const s of skills) {
    if (seen.has(s.id)) {
      return { ok: false, status: 400, errors: { skills: [`skill duplicada: '${s.id}'`] } };
    }
    seen.add(s.id);
  }
  const id = input.id ?? slugify(input.name);
  if (!EntityIdSchema.safeParse(id).success) {
    return { ok: false, status: 400, errors: { id: [`id derivado de '${input.name}' no es válido`] } };
  }
  const doc = withMeta(API_VERSION, 'SkillPack', id, input.name, input.version, 'Pack de skills versionadas (instrucciones + contratos de E/S).', {
    skills,
    ...(input.compatibility === undefined ? {} : { compatibility: { notes: input.compatibility } }),
  });
  return { ok: true, doc };
}

export const ARTIFACT_CATALOG = [
  { type: 'agent', capabilities: { schema: true, generator: true, execution: true, validation: true }, via: { generator: 'engineering-generator (/generate) + design-engine (/api/generate)', execution: 'agent-runtime', validation: 'zod + estructura' } },
  { type: 'workflow', capabilities: { schema: true, generator: true, execution: true, validation: true }, via: { generator: 'engineering-generator (/generate) + blueprint-installer', execution: 'workflow-engine', validation: 'zod + DAG' } },
  { type: 'knowledge-base', capabilities: { schema: true, generator: true, execution: true, validation: true }, via: { generator: 'engineering-generator (/generate) + blueprint-installer', execution: 'ingesta + retrieval', validation: 'gate RAG' } },
  { type: 'tool-collection', capabilities: { schema: true, generator: true, execution: true, validation: true }, via: { generator: 'engineering-generator (solo tools registradas)', execution: 'tool-registry (deny-by-default)', validation: 'zod' } },
  { type: 'evaluation', capabilities: { schema: true, generator: true, execution: true, validation: true }, via: { generator: 'engineering-generator (dataset corpus v1)', execution: 'execution-orchestrator → sandbox (dataset)', validation: 'gate RAG (Recall/Precision/MRR)' }, notes: 'ejecución aislada con agente objetivo y sandbox configurado; no hay fallback al host' },
  { type: 'rag-system', portableExport: 'lexical-cli', capabilities: { schema: true, generator: true, execution: false, validation: true }, via: { generator: 'engineering-generator (bindings + umbral declarado)', validation: 'gate RAG' }, notes: 'runtime nativo semántico conserva umbral efectivo; ZIP añade recuperación léxica offline externa sobre archivos explícitos, sin LLM ni vectores' },
  { type: 'multi-agent-system', capabilities: { schema: true, generator: true, execution: true, validation: true }, via: { generator: 'engineering-generator (workflow de coordinación real)', execution: 'workflow-engine', validation: 'zod + DAG' } },
  { type: 'mcp-server', portableExport: 'mcp-stdio', capabilities: { schema: true, generator: true, execution: false, validation: true }, via: { generator: 'engineering-generator (manifiesto)' }, notes: 'ZIP con adaptador MCP stdio ejecutable externamente (requiere endpoint/token UIEP); tools filtradas por ambas listas, prompts estáticos; sin runtime ni despliegue automático dentro de UIEP' },
  { type: 'prompt-system', portableExport: 'prompt-renderer', capabilities: { schema: true, generator: true, execution: false, validation: true }, via: { generator: 'engineering-generator' }, notes: 'ZIP con render tipado, composición de texto y fixtures/políticas literales offline; no invoca ni evalúa modelos, sin runtime propio dentro de UIEP' },
  { type: 'skill-pack', portableExport: 'agent-skill', capabilities: { schema: true, generator: true, execution: false, validation: true }, via: { generator: 'engineering-generator' }, notes: 'ZIP con SKILL.md portable y contrato de E/S; requiere cliente Agent Skills, sin instalación ni permisos automáticos' },
  { type: 'framework', capabilities: { schema: true, generator: true, execution: false, validation: true }, via: { generator: 'engineering-generator (composición de componentes existentes)' }, notes: 'M13: módulos reutilizables con dependencias verificadas' },
  { type: 'harness', portableExport: 'output-harness', capabilities: { schema: true, generator: true, execution: true, validation: true }, via: { generator: 'engineering-generator', execution: 'execution-orchestrator → sandbox (harness)', validation: 'zod + referencias + Quality Engine' }, notes: 'fixtures nativas contra agente objetivo con sandbox; ZIP separado para comprobar outputs capturados mediante offlineChecks, sin IA ni autorización de acciones' },
  { type: 'application', capabilities: { schema: true, generator: true, execution: false, validation: true }, via: { generator: 'engineering-generator (módulos verificados + config sin valores + entrypoint)' }, notes: 'genera estructura con referencias reales; solo los componentes registrados se ejecutan en sus runtimes, no hay runtime para el paquete Application' },
  { type: 'agentic-app', capabilities: { schema: true, generator: true, execution: true, validation: true }, via: { generator: 'engineering-generator (componentes ejecutables)', execution: 'execution-orchestrator → sandbox (agentic-app); Deployment Engine', validation: 'zod + referencias + Quality Engine' }, notes: 'ejecución del paquete declarativo y despliegue al sandbox; no incluye publicación pública' },
  { type: 'api-platform', capabilities: { schema: true, generator: true, execution: true, validation: true }, via: { generator: 'engineering-generator (contratos tipados + OpenAPI-like)', execution: 'execution-orchestrator → sandbox (api-request); Deployment Engine', validation: 'zod + referencias + Quality Engine' }, notes: 'invocación de endpoints declarativos aislados; no publica servidores arbitrarios en Internet' },
  { type: 'saas', capabilities: { schema: true, generator: true, execution: false, validation: true }, via: { generator: 'engineering-generator (módulos, roles/tenancy declarados)' }, notes: 'IAM de plataforma tiene aislamiento lógico; el artefacto SaaS no dispone de runtime propio ni provisioning/facturación multi-tenant' },
  { type: 'source-project', portableExport: 'contract-lab', capabilities: { schema: true, generator: true, execution: false, validation: true }, via: { generator: 'engineering-generator (API Contract Lab desde ApiPlatform o tablero MV3 desde Application)', validation: 'zod + referencia de ApiPlatform/Application' }, notes: 'exporta API Contract Lab Node o extensión MV3 local de tareas/notas; sin dependencias, no traduce módulos arbitrarios ni ejecuta código generado en UIEP' },
  { type: 'enterprise-architecture', capabilities: { schema: true, generator: false, execution: false, validation: false } },
  { type: 'infrastructure-stack', capabilities: { schema: true, generator: false, execution: false, validation: false } },
  { type: 'deployment-architecture', capabilities: { schema: true, generator: false, execution: false, validation: false } },
];


// Native catalogue preserved; public generator support is separate.
import {architectureTypes, architecturePreset, buildArchitecture} from "./public-architecture";
export const catalog = ARTIFACT_CATALOG.map(({type,capabilities,portableExport,notes}:any)=>({type,capabilities,portableExport,notes,publicGenerator:capabilities.generator||architectureTypes.includes(type),publicProject:architectureTypes.includes(type)}));
import {familyPreset,buildFamily,familyFiles} from './public-families';
export const preset = (type:string, docs:any[]=[], target='api-contract') => architectureTypes.includes(type)?architecturePreset(type):familyPreset(type,docs,target);
export async function validate(type: string, value: unknown, docs:any[]=[]) {
  if(architectureTypes.includes(type))return buildArchitecture(type,value);
  if(!['skill-pack','prompt-system'].includes(type))return buildFamily(type,value,docs);
  const schema = type === 'skill-pack' ? SkillPackInputSchema : type === 'prompt-system' ? PromptSysInputSchema : null;
  if (!schema) return {ok:false,errors:{type:['Tipo no habilitado en este laboratorio público.']}};
  const parsed = parseErr(schema, value); if (!parsed.ok) return parsed;
  const built = type === 'skill-pack' ? buildSkillPackDoc(parsed.data as any) : buildPromptSystemDoc(parsed.data as any);
  if (!built.ok) return built;
  const checked = validateEngineeringArtifact(built.doc);
  if (!checked.ok) return checked;
  return {ok:true, document: checked.spec};
}
export function portableFiles(document:any) {
  if(document.kind === 'SkillPack') return buildAgentSkillFiles(document);
  if(document.kind === 'PromptSystem') return buildPromptRendererFiles(document);
  return familyFiles(document);
}
