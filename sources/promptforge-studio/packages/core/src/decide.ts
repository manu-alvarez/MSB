import type { Analysis, CompositionStrategy, GenOptions, RiskLevel, TechniqueId } from './types.js';
import { TEMPLATES, getTemplate, listTemplates } from './template.js';
import { TECHNIQUE_BY_ID } from './taxonomy.js';
import { routeDecision } from './router.js';
import { buildSecurity } from './security.js';
import { estimateCostUsd, estimateTokens } from './tokens.js';

function bestMatchingTemplate(analysis: Analysis): string | null {
  const candidates = listTemplates();
  let best: { id: string; score: number } | null = null;
  for (const t of candidates) {
    let s = 0;
    if (t.category === 'code' && analysis.domain === 'code') s += 4;
    if (t.category === 'data' && analysis.domain === 'data') s += 4;
    if (t.category === 'legal' && analysis.domain === 'legal') s += 4;
    if (t.category === 'medical' && analysis.domain === 'medical') s += 4;
    if (t.category === 'finance' && analysis.domain === 'finance') s += 4;
    if (t.category === 'marketing' && analysis.domain === 'marketing') s += 4;
    if (t.category === 'support' && analysis.domain === 'customer-service') s += 4;
    if (t.category === 'creative' && analysis.domain === 'creative') s += 3;
    if (t.category === 'education' && analysis.domain === 'education') s += 3;
    if (t.category === 'research' && analysis.domain === 'research') s += 3;
    if (t.category === 'multimodal' && analysis.multimodal) s += 4;
    if (analysis.scores.toolUse > 0.4 && t.category === 'agent') s += 2;
    if (analysis.scores.contextHeaviness > 0.4 && t.category === 'utility') s += 1;
    if (s === 0) continue;
    if (!best || s > best.score) best = { id: t.id, score: s };
  }
  return best ? best.id : null;
}

export interface DecideInput {
  analysis: Analysis;
  options: GenOptions;
  model?: string;
}

export function decideStrategy(input: DecideInput): CompositionStrategy {
  const { analysis, options } = input;
  const model = input.model ?? options.targetModelHint ?? 'openai:gpt-4o-mini';

  const templateId = bestMatchingTemplate(analysis);
  const template = templateId ? getTemplate(templateId) : null;

  const decision = routeDecision(analysis, options);
  const sec = buildSecurity(options.security, analysis);

  const techniqueMix: TechniqueId[] = template
    ? Array.from(new Set([...template.recommendedTechniques, ...decision.primary]))
    : decision.primary;

  const inTokens = Math.max(200, estimateTokens(analysis.normalizedText));
  const outTokens = Math.max(200, inTokens * 0.4);
  const expectedCostUsd = estimateCostUsd(model, inTokens, outTokens);
  const expectedLatencyMs = decision.estimatedLatencyMs;

  const riskLevel: RiskLevel = analysis.riskLevel;

  const guardrails: string[] = [];
  for (const c of sec.owaspControls) {
    if (c.applicable) {
      guardrails.push(`OWASP ${c.id} · ${c.title}: ${c.recommendationEs}`);
    }
  }
  if (sec.piiHits.length > 0) guardrails.push('PII guard: enmascarar antes de emitir');
  if (sec.jailbreakSignals.length > 0) guardrails.push('Jailbreak resistance activa');

  const rationaleEs: string[] = [
    template
      ? `Plantilla sugerida: ${template.titleEs} (${template.id}).`
      : 'Sin plantilla especializada; se aplica composición por defecto.',
    `Topología: ${decision.primary.join(', ')}.`,
    `Costo estimado: $${expectedCostUsd.toFixed(4)} · Latencia: ${expectedLatencyMs}ms.`,
    `Riesgo detectado: ${riskLevel}.`,
  ];

  const alternativeStrategies: { name: string; techniques: TechniqueId[]; tradeoffEs: string }[] = [
    {
      name: 'Económica (low-cost)',
      techniques: ['zero_shot', 'json_mode', 'anti_extraction', 'xml_isolation'],
      tradeoffEs: 'Bajo coste, menor razonamiento; apta para tareas de extracción simple.',
    },
    {
      name: 'Equilibrada (balanced)',
      techniques: techniqueMix.slice(0, 5),
      tradeoffEs: 'Balance entre coste y precisión; recomendada por defecto.',
    },
    {
      name: 'Premium (high-precision)',
      techniques: Array.from(new Set([...techniqueMix, 'self_consistency', 'chain_of_verification', 'multi_agent_debate'])),
      tradeoffEs: 'Máxima precisión, alto coste; usar en tareas críticas (médico/legal/financiero).',
    },
  ];

  return {
    templateId,
    techniqueMix,
    rationaleEs,
    expectedCostUsd,
    expectedLatencyMs,
    riskLevel,
    guardrails,
    alternativeStrategies,
  };
}

export const _decideInternals = { TEMPLATES, TECHNIQUE_BY_ID };
