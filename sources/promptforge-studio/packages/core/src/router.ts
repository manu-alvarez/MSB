import type { Analysis, GenOptions, RouteDecision, RoutePlan, RouteRationale, TechniqueId } from './types.js';
import { TECHNIQUE_BY_ID, TECHNIQUES } from './taxonomy.js';
import { estimateCostUsd } from './tokens.js';

function dedupe(arr: TechniqueId[]): TechniqueId[] {
  return Array.from(new Set(arr));
}

const FAMILY_FIT: Record<TechniqueId, { intentFit: number; latencyFit: number; costFit: number }> = {
  zero_shot: { intentFit: 0.4, latencyFit: 0.95, costFit: 0.95 },
  few_shot: { intentFit: 0.85, latencyFit: 0.7, costFit: 0.7 },
  many_shot: { intentFit: 0.9, latencyFit: 0.5, costFit: 0.4 },
  k_shot_canonical: { intentFit: 0.7, latencyFit: 0.65, costFit: 0.65 },
  dynamic_few_shot: { intentFit: 0.85, latencyFit: 0.7, costFit: 0.65 },
  cot: { intentFit: 0.85, latencyFit: 0.5, costFit: 0.55 },
  zero_shot_cot: { intentFit: 0.7, latencyFit: 0.6, costFit: 0.65 },
  few_shot_cot: { intentFit: 0.85, latencyFit: 0.5, costFit: 0.55 },
  self_consistency: { intentFit: 0.8, latencyFit: 0.2, costFit: 0.2 },
  self_consistency_complexity: { intentFit: 0.85, latencyFit: 0.15, costFit: 0.15 },
  cot_self_check: { intentFit: 0.8, latencyFit: 0.4, costFit: 0.5 },
  tot: { intentFit: 0.85, latencyFit: 0.2, costFit: 0.2 },
  got: { intentFit: 0.9, latencyFit: 0.2, costFit: 0.2 },
  aot: { intentFit: 0.8, latencyFit: 0.25, costFit: 0.25 },
  sot: { intentFit: 0.7, latencyFit: 0.85, costFit: 0.85 },
  bot: { intentFit: 0.85, latencyFit: 0.4, costFit: 0.5 },
  react: { intentFit: 0.95, latencyFit: 0.3, costFit: 0.35 },
  reflexion: { intentFit: 0.85, latencyFit: 0.3, costFit: 0.3 },
  self_ask: { intentFit: 0.85, latencyFit: 0.4, costFit: 0.45 },
  ircot: { intentFit: 0.9, latencyFit: 0.3, costFit: 0.35 },
  plan_and_solve: { intentFit: 0.8, latencyFit: 0.5, costFit: 0.55 },
  plan_then_execute: { intentFit: 0.85, latencyFit: 0.5, costFit: 0.5 },
  least_to_most: { intentFit: 0.85, latencyFit: 0.5, costFit: 0.55 },
  self_refine: { intentFit: 0.85, latencyFit: 0.4, costFit: 0.4 },
  critic: { intentFit: 0.8, latencyFit: 0.35, costFit: 0.4 },
  constitutional_ai: { intentFit: 0.7, latencyFit: 0.3, costFit: 0.35 },
  chain_of_verification: { intentFit: 0.8, latencyFit: 0.4, costFit: 0.45 },
  function_calling: { intentFit: 0.95, latencyFit: 0.5, costFit: 0.5 },
  code_execution: { intentFit: 0.9, latencyFit: 0.4, costFit: 0.4 },
  json_mode: { intentFit: 0.8, latencyFit: 0.85, costFit: 0.85 },
  xml_isolation: { intentFit: 0.6, latencyFit: 0.9, costFit: 0.9 },
  table_format: { intentFit: 0.6, latencyFit: 0.9, costFit: 0.9 },
  rag_prompting: { intentFit: 0.9, latencyFit: 0.5, costFit: 0.45 },
  active_rag: { intentFit: 0.85, latencyFit: 0.4, costFit: 0.4 },
  meta_prompting: { intentFit: 0.8, latencyFit: 0.4, costFit: 0.5 },
  dspy: { intentFit: 0.85, latencyFit: 0.3, costFit: 0.3 },
  opro: { intentFit: 0.8, latencyFit: 0.2, costFit: 0.25 },
  automatic_reasoning: { intentFit: 0.85, latencyFit: 0.35, costFit: 0.4 },
  textgrad: { intentFit: 0.8, latencyFit: 0.3, costFit: 0.3 },
  promptagent: { intentFit: 0.8, latencyFit: 0.2, costFit: 0.25 },
  multi_agent_debate: { intentFit: 0.9, latencyFit: 0.15, costFit: 0.15 },
  society_of_mind: { intentFit: 0.85, latencyFit: 0.2, costFit: 0.2 },
  defensive_prompting: { intentFit: 0.6, latencyFit: 0.85, costFit: 0.85 },
  instruction_hierarchy: { intentFit: 0.6, latencyFit: 0.9, costFit: 0.9 },
  least_privilege: { intentFit: 0.6, latencyFit: 0.9, costFit: 0.9 },
  llm_as_judge: { intentFit: 0.7, latencyFit: 0.4, costFit: 0.4 },
  g_eval: { intentFit: 0.75, latencyFit: 0.4, costFit: 0.4 },
  self_check_assertions: { intentFit: 0.7, latencyFit: 0.4, costFit: 0.45 },
  context_engineering: { intentFit: 0.8, latencyFit: 0.6, costFit: 0.6 },
  chunk_relevance: { intentFit: 0.75, latencyFit: 0.6, costFit: 0.6 },
  code_prompting: { intentFit: 0.9, latencyFit: 0.5, costFit: 0.55 },
  math_prompting: { intentFit: 0.95, latencyFit: 0.4, costFit: 0.5 },
  creative_prompting: { intentFit: 0.85, latencyFit: 0.7, costFit: 0.7 },
  agentic_prompting: { intentFit: 0.85, latencyFit: 0.5, costFit: 0.5 },
  vision_prompting: { intentFit: 0.85, latencyFit: 0.5, costFit: 0.5 },
  decomposition: { intentFit: 0.85, latencyFit: 0.5, costFit: 0.55 },
  fact_checklist: { intentFit: 0.7, latencyFit: 0.5, costFit: 0.55 },
  meta_scaffold: { intentFit: 0.7, latencyFit: 0.8, costFit: 0.8 },
  rag_grounding: { intentFit: 0.85, latencyFit: 0.5, costFit: 0.5 },
  generated_knowledge: { intentFit: 0.7, latencyFit: 0.5, costFit: 0.55 },
  prompt_chaining: { intentFit: 0.75, latencyFit: 0.5, costFit: 0.5 },
  output_schema: { intentFit: 0.7, latencyFit: 0.85, costFit: 0.85 },
  compression: { intentFit: 0.6, latencyFit: 0.9, costFit: 0.9 },
  budget_forcing: { intentFit: 0.6, latencyFit: 0.85, costFit: 0.85 },
  anti_extraction: { intentFit: 0.6, latencyFit: 0.9, costFit: 0.9 },
  pal: { intentFit: 0.9, latencyFit: 0.4, costFit: 0.5 },
  role_prompting: { intentFit: 0.7, latencyFit: 0.9, costFit: 0.9 },
  langgpt: { intentFit: 0.85, latencyFit: 0.85, costFit: 0.85 },
  multi_persona: { intentFit: 0.85, latencyFit: 0.3, costFit: 0.3 },
};

function clamp01(x: number): number {
  return Math.max(0, Math.min(1, x));
}

function computeEntropy(analysis: Analysis): number {
  const dims = Object.values(analysis.scores);
  const total = dims.reduce((acc, v) => acc + v, 0);
  const norm = total / Math.max(1, dims.length);
  const ambiguityBoost = analysis.ambiguity.noClearGoal ? 0.2 : 0;
  const piiBoost = analysis.pii.length > 0 ? 0.1 : 0;
  const jbBoost = analysis.jailbreakSignals.length > 0 ? 0.15 : 0;
  return clamp01(norm * 0.7 + analysis.complexity / 5 * 0.3 + ambiguityBoost + piiBoost + jbBoost);
}

function scoreTechnique(
  technique: TechniqueId,
  analysis: Analysis,
  options: GenOptions,
): RouteRationale {
  const t = TECHNIQUE_BY_ID[technique];
  if (!t) {
    return {
      technique,
      score: 0,
      weights: {
        directiveFit: 0,
        complexityFit: 0,
        lengthFit: 0,
        intentFit: 0,
        languageFit: 0,
        securityFit: 0,
        costFit: 0,
        latencyFit: 0,
      },
      reasonsEs: ['Técnica desconocida'],
    };
  }
  const fit = FAMILY_FIT[technique] ?? { intentFit: 0.5, latencyFit: 0.5, costFit: 0.5 };

  const reasoning = analysis.scores.reasoning;
  const toolUse = analysis.scores.toolUse;
  const extraction = analysis.scores.extraction;
  const context = analysis.scores.contextHeaviness;
  const safety = analysis.scores.safety;
  const latency = analysis.scores.latency;
  const iteration = analysis.scores.iteration;

  let directiveFit = 0;
  const reasons: string[] = [];

  switch (t.family) {
    case 'icl':
      directiveFit = extraction * 0.6 + (options.includeExamples ? 0.4 : 0.1);
      reasons.push(`ICL se alinea con extracción=${extraction.toFixed(2)} y ejemplos=${options.includeExamples}`);
      break;
    case 'cot':
    case 'reasoning':
    case 'decompose':
      directiveFit = reasoning * 0.6 + (analysis.combinatorial ? 0.2 : 0) + (analysis.computationHeavy ? 0.15 : 0);
      reasons.push(`Razonamiento: signal=${reasoning.toFixed(2)}`);
      break;
    case 'react':
    case 'agentic':
      directiveFit = toolUse * 0.7 + reasoning * 0.2;
      reasons.push(`Agéntico: toolUse=${toolUse.toFixed(2)}`);
      break;
    case 'tool':
      directiveFit = toolUse * 0.85;
      reasons.push(`Tool use: toolUse=${toolUse.toFixed(2)}`);
      break;
    case 'persona':
    case 'multimodal':
      directiveFit = 0.5 + (t.family === 'multimodal' && analysis.multimodal ? 0.4 : 0);
      break;
    case 'structured':
      directiveFit = analysis.wantsStrictJson || analysis.outputFormat === 'json' ? 0.9 : 0.4;
      break;
    case 'rag':
      directiveFit = context * 0.8 + (options.includeExamples ? 0.1 : 0);
      reasons.push(`RAG: context=${context.toFixed(2)}`);
      break;
    case 'meta':
    case 'optimize':
    case 'optimization':
      directiveFit = analysis.complexity >= 4 ? 0.6 : 0.3;
      break;
    case 'debate':
      directiveFit = analysis.complexity >= 3 && reasoning > 0.5 ? 0.6 : 0.2;
      break;
    case 'safety':
    case 'security':
      directiveFit = safety * 0.7 + (analysis.riskLevel === 'high' || analysis.riskLevel === 'critical' ? 0.3 : 0);
      break;
    case 'eval':
      directiveFit = 0.4 + (options.includeExamples ? 0.2 : 0);
      break;
    case 'context':
      directiveFit = context * 0.7;
      break;
    case 'domain':
      directiveFit = 0.5;
      break;
    case 'planning':
    case 'reflexion':
      directiveFit = iteration * 0.5 + reasoning * 0.3;
      break;
    case 'efficiency':
    case 'structural':
      directiveFit = 0.6;
      break;
    case 'topology':
      directiveFit = reasoning * 0.5;
      break;
    default:
      directiveFit = 0.4;
  }

  const complexityFit = 1 - Math.abs(t.complexity - analysis.complexity) / 4;
  const lengthFit = clamp01(1 - Math.abs(t.complexity - analysis.complexity) / 5);
  const intentFit = fit.intentFit;
  const languageFit = analysis.directiveLanguage === 'es' || analysis.directiveLanguage === 'en' ? 1 : 0.7;
  const securityFit = safety > 0.3 && t.family === 'safety' ? 1 : clamp01(0.4 + safety * 0.6);
  const costFit = fit.costFit;
  const latencyFit = fit.latencyFit;

  const finalScore =
    directiveFit * 0.3 +
    complexityFit * 0.15 +
    lengthFit * 0.1 +
    intentFit * 0.1 +
    languageFit * 0.05 +
    securityFit * 0.1 +
    costFit * 0.1 +
    (latency > 0.5 ? latencyFit : 1) * 0.1;

  return {
    technique,
    score: clamp01(finalScore),
    weights: {
      directiveFit: clamp01(directiveFit),
      complexityFit: clamp01(complexityFit),
      lengthFit: clamp01(lengthFit),
      intentFit: clamp01(intentFit),
      languageFit: clamp01(languageFit),
      securityFit: clamp01(securityFit),
      costFit: clamp01(costFit),
      latencyFit: clamp01(latencyFit),
    },
    reasonsEs: reasons,
  };
}

function estimateTechniqueCost(technique: TechniqueId, inTokens: number): { cost: number; latency: number } {
  const fit = FAMILY_FIT[technique] ?? { costFit: 0.5, latencyFit: 0.5, intentFit: 0.5 };
  const cost = (1 - fit.costFit) * 0.01 * (inTokens / 1000);
  const latency = (1 - fit.latencyFit) * 4000 + 600;
  return { cost, latency };
}

function estimateMixCost(techniques: TechniqueId[], inTokens: number, model: string): { cost: number; latency: number } {
  let cost = 0;
  let latency = 0;
  for (const t of techniques) {
    const { cost: c, latency: l } = estimateTechniqueCost(t, inTokens);
    cost += c;
    latency += l;
  }
  return { cost: estimateCostUsd(model, inTokens, Math.max(200, inTokens / 2)) + cost, latency };
}

export function routePlan(analysis: Analysis, options: GenOptions): RoutePlan {
  const decision = routeDecision(analysis, options);
  return {
    primary: decision.primary,
    secondary: decision.secondary,
    rationaleEs: decision.rationaleEs,
  };
}

export function routeDecision(analysis: Analysis, options: GenOptions): RouteDecision {
  const rationaleEs: string[] = [];
  const model = options.targetModelHint ?? 'openai:gpt-4o-mini';
  const inTokens = Math.max(200, analysis.normalizedText.length / 3.6);

  if (options.techniquesOverride && options.techniquesOverride.length > 0) {
    rationaleEs.push(
      'Selección manual: el usuario impuso explícitamente el ensamblaje de técnicas; se respetó por encima del enrutador automático.',
    );
    const mix = dedupe(options.techniquesOverride);
    const est = estimateMixCost(mix, inTokens, model);
    return {
      primary: mix,
      secondary: [],
      rationaleEs,
      rationale: mix.map((t) => scoreTechnique(t, analysis, options)),
      estimatedCostUsd: est.cost,
      estimatedLatencyMs: est.latency,
      entropyScore: computeEntropy(analysis),
      forced: true,
    };
  }

  const entropy = computeEntropy(analysis);
  rationaleEs.push(
    `Dominio «${analysis.domain}» (${analysis.complexity}/5) · entropía=${entropy.toFixed(2)} · intención=${analysis.intent} · idioma=${analysis.directiveLanguage}.`,
  );

  const candidates: RouteRationale[] = TECHNIQUES.map((t) => scoreTechnique(t.id, analysis, options));
  candidates.sort((a, b) => b.score - a.score);

  const primary: TechniqueId[] = [];
  const secondary: TechniqueId[] = [];
  const seen = new Set<TechniqueId>();

  const sc = analysis.scores;
  const wantsExamples = options.includeExamples || sc.extraction > 0.45;

  const pushIf = (id: TechniqueId, reason: string) => {
    if (!seen.has(id)) {
      primary.push(id);
      seen.add(id);
      rationaleEs.push(reason);
    }
  };

  const pushSecondary = (id: TechniqueId, reason: string) => {
    if (!seen.has(id)) {
      secondary.push(id);
      seen.add(id);
      rationaleEs.push(reason);
    }
  };

  pushIf(
    'meta_scaffold',
    'Andamiaje meta (meta_scaffold) garantiza estructura mínima y contratos de salida estables.',
  );
  pushIf('role_prompting', 'Definición de rol (role_prompting) ancla tono y autoridad de la salida.');

  if (wantsExamples) {
    pushIf(
      options.exampleCount >= 5 ? 'many_shot' : 'few_shot',
      `Aprendizaje en contexto con ${options.exampleCount} ejemplos (${options.exampleCount >= 5 ? 'many_shot' : 'few_shot'}).`,
    );
    pushIf('output_schema', 'Esquema de salida para anclar el formato.');
  }

  if (sc.reasoning > 0.7) {
    if (analysis.combinatorial) {
      pushIf('got', 'Combinatoria intensa: Graph of Thoughts para fusionar ramas parciales.');
    } else {
      pushIf('tot', 'Deducción de alta exigencia: Tree of Thoughts con backtracking.');
    }
    pushSecondary('cot', 'CoT externaliza pasos intermedios.');
    if (analysis.complexity >= 4) pushSecondary('self_consistency', 'Complejidad ≥4: self-consistency como red de seguridad.');
    if (analysis.computationHeavy) pushSecondary('pal', 'Cálculo numérico: PAL delega el cómputo a código.');
  } else if (sc.reasoning > 0.4) {
    pushSecondary('cot', 'Rigor analítico medio: CoT.');
    if (analysis.computationHeavy) pushSecondary('pal', 'Cálculo numérico: PAL.');
  }

  if (sc.creativity > 0.55 && !wantsExamples && !primary.includes('tot') && !primary.includes('got')) {
    pushIf('tot', 'Exploración creativa: ToT diverge antes de converger.');
  }

  if (sc.toolUse > 0.4) {
    pushIf('react', 'Tool use: ReAct (Pensar→Actuar→Observar).');
    pushIf('automatic_reasoning', 'Composición de herramientas vía ART.');
  }

  if (sc.latency > 0.5) {
    pushIf('sot', 'Latencia crítica: Skeleton-of-Thought paraleliza la decodificación.');
    pushIf('compression', 'Compresión cognitiva para reducir tokens.');
  }

  if (sc.contextHeaviness > 0.45) {
    pushIf('rag_grounding', 'Contexto pesado: grounding RAG con abstención informada.');
    pushIf('compression', 'Compresión para encajar contexto.');
  }

  if (analysis.decomposes) {
    pushIf('least_to_most', 'Descomposición: Least-to-Most ordena subproblemas.');
  }
  if (analysis.explains) {
    pushIf('generated_knowledge', 'Explicación: generated_knowledge.');
  }
  if (sc.iteration > 0.35) {
    pushIf('self_refine', 'Refinamiento iterativo: self_refine.');
  }

  if (analysis.multimodal) {
    pushIf('vision_prompting', 'Contenido multimodal: vision_prompting.');
  }

  if (analysis.wantsStrictJson || analysis.outputFormat === 'json') {
    pushIf('json_mode', 'Salida estructurada en JSON conforme a esquema.');
  }

  if (analysis.riskLevel === 'high' || analysis.riskLevel === 'critical' || analysis.pii.length > 0) {
    pushIf('defensive_prompting', 'Riesgo alto: defensive_prompting.');
    pushIf('xml_isolation', 'Aislamiento XML contra inyección indirecta.');
  }

  if (primary.length === 2) {
    pushIf('zero_shot', 'Sin señales dominantes: zero_shot como baseline.');
  }

  for (const cand of candidates) {
    if (primary.length >= 3 && secondary.length >= 2) break;
    if (seen.has(cand.technique)) continue;
    if (cand.score < 0.35) break;
    secondary.push(cand.technique);
    seen.add(cand.technique);
  }

  const finalPrimary = primary.slice(0, 5);
  const finalSecondary = secondary.filter((s) => !finalPrimary.includes(s)).slice(0, 5);

  for (const id of [...finalPrimary, ...finalSecondary]) {
    const r = scoreTechnique(id, analysis, options);
    rationaleEs.push(
      `▸ ${id}: score=${r.score.toFixed(2)} (dirFit=${r.weights.directiveFit.toFixed(2)}, cxFit=${r.weights.complexityFit.toFixed(2)}, costFit=${r.weights.costFit.toFixed(2)})`,
    );
  }

  const est = estimateMixCost(finalPrimary, inTokens, model);
  const rationale: RouteRationale[] = [...finalPrimary, ...finalSecondary].map((t) =>
    scoreTechnique(t, analysis, options),
  );

  return {
    primary: finalPrimary,
    secondary: finalSecondary,
    rationaleEs,
    rationale,
    estimatedCostUsd: est.cost,
    estimatedLatencyMs: est.latency,
    entropyScore: entropy,
    forced: false,
  };
}
