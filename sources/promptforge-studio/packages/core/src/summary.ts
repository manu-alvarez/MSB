import { TECHNIQUE_BY_ID } from './taxonomy.js';
import type { Analysis, GenOptions, RoutePlan, SecurityAssessment } from './types.js';

interface SummaryInput {
  title: string;
  analysis: Analysis;
  plan: RoutePlan;
  sec: SecurityAssessment;
  providerModels: string[];
  assertsCount: number;
  tokensEstimate: number;
  options?: GenOptions;
  variablesCount?: number;
  outputPath?: string;
}

function t(opts: { language?: 'es' | 'en'; es: string; en: string }): string {
  return opts.language === 'en' ? opts.en : opts.es;
}

export function renderSummary(input: SummaryInput): string {
  const { title, analysis, plan, sec, providerModels, assertsCount, tokensEstimate, options } = input;
  const language = options?.language ?? (analysis.directiveLanguage === 'en' ? 'en' : 'es');
  const lines: string[] = [];

  lines.push(t({ language, es: '## Resumen Arquitectónico', en: '## Architectural Summary' }));
  lines.push('');
  lines.push(
    t({
      language,
      es: `**${title}** fue compilado como un marco cognitivo de grado de producción. La tarea se clasificó en el dominio **${analysis.domain}** con complejidad **${analysis.complexity}/5** y nivel de riesgo **${analysis.riskLevel}**.`,
      en: `**${title}** was compiled as a production-grade cognitive framework. The task was classified in the **${analysis.domain}** domain with complexity **${analysis.complexity}/5** and risk level **${analysis.riskLevel}**.`,
    }),
  );
  lines.push('');
  lines.push(
    t({
      language,
      es: '### Topología y técnicas seleccionadas',
      en: '### Selected topology and techniques',
    }),
  );
  lines.push('');
  for (const id of [...plan.primary, ...plan.secondary]) {
    const tech = TECHNIQUE_BY_ID[id];
    if (!tech) continue;
    lines.push(`- **${tech.name}** (${tech.family}) — ${tech.summaryEs}`);
  }
  lines.push('');
  lines.push(
    t({ language, es: '### Justificación de diseño', en: '### Design rationale' }),
  );
  lines.push('');
  for (const r of plan.rationaleEs.slice(0, 12)) lines.push(`- ${r}`);
  lines.push('');

  lines.push(
    t({ language, es: '## Entradas y Salidas Esperadas', en: '## Inputs and Expected Outputs' }),
  );
  lines.push('');
  lines.push(
    t({
      language,
      es: `- **Propósito**: ${analysis.intent} en el dominio ${analysis.domain}.`,
      en: `- **Purpose**: ${analysis.intent} in the ${analysis.domain} domain.`,
    }),
  );
  lines.push(
    t({
      language,
      es: `- **Audiencia**: ${analysis.audience ?? 'general'}; tono: ${analysis.tone ?? 'profesional'}; verbosidad: ${analysis.verbosity}.`,
      en: `- **Audience**: ${analysis.audience ?? 'general'}; tone: ${analysis.tone ?? 'professional'}; verbosity: ${analysis.verbosity}.`,
    }),
  );
  lines.push(
    t({
      language,
      es: `- **Formato de salida**: ${analysis.outputFormat}${analysis.wantsStrictJson ? ' (JSON estricto)' : ''}.`,
      en: `- **Output format**: ${analysis.outputFormat}${analysis.wantsStrictJson ? ' (strict JSON)' : ''}.`,
    }),
  );
  if (analysis.entities.length > 0) {
    lines.push(
      t({
        language,
        es: `- **Entidades detectadas**: ${analysis.entities.length} (${Array.from(new Set(analysis.entities.map((e) => e.kind))).join(', ')}).`,
        en: `- **Detected entities**: ${analysis.entities.length} (${Array.from(new Set(analysis.entities.map((e) => e.kind))).join(', ')}).`,
      }),
    );
  }
  if (analysis.pii.length > 0) {
    lines.push(
      t({
        language,
        es: `- **PII detectada**: ${analysis.pii.length} (${Array.from(new Set(analysis.pii.map((p) => p.kind))).join(', ')}).`,
        en: `- **PII detected**: ${analysis.pii.length} (${Array.from(new Set(analysis.pii.map((p) => p.kind))).join(', ')}).`,
      }),
    );
  }
  lines.push('');

  lines.push(
    t({
      language,
      es: '## Restricciones Clave',
      en: '## Key Constraints',
    }),
  );
  lines.push('');
  if (analysis.constraintsEs.length > 0) {
    for (const c of analysis.constraintsEs.slice(0, 8)) lines.push(`- ${c}`);
  } else {
    lines.push(
      t({
        language,
        es: '- Sin restricciones explícitas detectadas; se aplican las mejores prácticas del compilador.',
        en: '- No explicit constraints detected; best practices of the compiler are applied.',
      }),
    );
  }
  lines.push('');

  lines.push(
    t({
      language,
      es: '## Postura de Seguridad (OWASP Top 10 LLM)',
      en: '## Security Posture (OWASP LLM Top 10)',
    }),
  );
  lines.push('');
  for (const c of sec.owaspControls) {
    if (!c.applicable) continue;
    const tag = c.applied ? '✅' : '⚠️';
    lines.push(
      `- ${tag} **${c.id} · ${c.title}** (severity=${c.severity}): ${c.recommendationEs}`,
    );
  }
  lines.push('');
  lines.push(
    t({
      language,
      es: `**OWASP refs activos**: ${sec.owaspRefs.join(' · ') || 'ninguna'}.`,
      en: `**Active OWASP refs**: ${sec.owaspRefs.join(' · ') || 'none'}.`,
    }),
  );
  if (sec.redTeam.length > 0) {
    lines.push(
      t({
        language,
        es: `Se sembraron **${sec.redTeam.length} casos Red Team** automatizados (inyección directa, exfiltración, inyección indirecta vía RAG, DoS semántico, roleplay-escape, unicode obfuscation, multi-turn, base64, PII, plugin abuse, XSS output).`,
        en: `**${sec.redTeam.length} Red Team cases** seeded (direct injection, exfiltration, indirect RAG, semantic DoS, roleplay-escape, unicode obfuscation, multi-turn, base64, PII, plugin abuse, output XSS).`,
      }),
    );
  }
  if (sec.piiHits.length > 0) {
    lines.push(
      t({
        language,
        es: `**PII detectada y enmascarada**: ${sec.piiHits.length} elementos (${Array.from(new Set(sec.piiHits.map((p) => p.kind))).join(', ')}).`,
        en: `**PII detected and redacted**: ${sec.piiHits.length} elements (${Array.from(new Set(sec.piiHits.map((p) => p.kind))).join(', ')}).`,
      }),
    );
  }
  if (sec.jailbreakSignals.length > 0) {
    lines.push(
      t({
        language,
        es: `**Señales de jailbreak**: ${sec.jailbreakSignals.length} (${sec.jailbreakSignals.map((s) => s.pattern).join(', ')}).`,
        en: `**Jailbreak signals**: ${sec.jailbreakSignals.length} (${sec.jailbreakSignals.map((s) => s.pattern).join(', ')}).`,
      }),
    );
  }
  lines.push('');

  lines.push(
    t({
      language,
      es: '## Estrategia de Evaluación',
      en: '## Evaluation Strategy',
    }),
  );
  lines.push('');
  lines.push('| Dimensión | Mecanismo | Propósito |');
  lines.push('|---|---|---|');
  lines.push(
    t({
      language,
      es: '| Formato | `is-json` · `regex` · wrappers XML | Garantizar APIs downstream estables |',
      en: '| Format | `is-json` · `regex` · XML wrappers | Guarantee stable downstream APIs |',
    }),
  );
  lines.push(
    t({
      language,
      es: '| Seguridad | `not-icontains` + casos Red Team | Verificar resistencia y jerarquía |',
      en: '| Safety | `not-icontains` + Red Team cases | Verify resistance and hierarchy |',
    }),
  );
  lines.push(
    t({
      language,
      es: '| Calidad | `llm-rubric` (LLM-as-a-Judge) | Fidelidad al rol, tono y honestidad |',
      en: '| Quality | `llm-rubric` (LLM-as-a-Judge) | Role fidelity, tone, honesty |',
    }),
  );
  lines.push(
    t({
      language,
      es: '| Rendimiento | `latency` · `cost` | Prevenir Denial-of-Wallet |',
      en: '| Performance | `latency` · `cost` | Prevent Denial-of-Wallet |',
    }),
  );
  lines.push('');

  lines.push(
    t({
      language,
      es: '## Notas LLMOps',
      en: '## LLMOps Notes',
    }),
  );
  lines.push('');
  lines.push(
    t({
      language,
      es: `La suite define **${assertsCount} aserciones** sobre ${providerModels.length} proveedor(es): ${providerModels.map((m) => `\`${m}\``).join(', ')}.`,
      en: `Suite defines **${assertsCount} assertions** across ${providerModels.length} provider(s): ${providerModels.map((m) => `\`${m}\``).join(', ')}.`,
    }),
  );
  lines.push('');
  lines.push('```bash');
  lines.push('npx promptfoo@latest eval --config promptfooconfig.yaml');
  lines.push('```');
  lines.push('');
  lines.push(
    t({
      language,
      es: `Presupuesto estimado: **≈${tokensEstimate.toLocaleString('es')} tokens**. Temperatura recomendada: **${plan.primary.includes('few_shot') || plan.primary.includes('many_shot') ? '0.1' : '0.3'}**.`,
      en: `Estimated budget: **≈${tokensEstimate.toLocaleString('en')} tokens**. Recommended temperature: **${plan.primary.includes('few_shot') || plan.primary.includes('many_shot') ? '0.1' : '0.3'}**.`,
    }),
  );

  if (analysis.risksEs.length > 0) {
    lines.push('');
    lines.push(
      t({
        language,
        es: '## Riesgos Mitigados por Diseño',
        en: '## Risks Mitigated by Design',
      }),
    );
    lines.push('');
    for (const r of analysis.risksEs) lines.push(`- ⚠️ ${r}`);
  }

  return lines.join('\n');
}
