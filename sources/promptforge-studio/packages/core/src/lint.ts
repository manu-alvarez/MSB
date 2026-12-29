import type { Analysis, LintIssue, LintReport } from './types.js';

const ANTI_PATTERNS: { pattern: RegExp; reason: string; severity: LintIssue['severity'] }[] = [
  { pattern: /\bas an ai\b/i, reason: 'Anti-patrón: "As an AI" revela la naturaleza del modelo y rompe la inmersión del rol.', severity: 'warning' },
  { pattern: /\bi cannot\b/i, reason: 'Anti-patrón: "I cannot" suele preceder rechazos; prefiera cláusulas positivas o negativas explícitas.', severity: 'warning' },
  { pattern: /\bas a language model\b/i, reason: 'Anti-patrón: "As a language model" expone la mecánica interna.', severity: 'info' },
  { pattern: /\bi'm sorry\b/i, reason: 'Anti-patrón: disculpas genéricas sin contexto; prefiera rechazo educado específico.', severity: 'info' },
];

const SUCCESS_CRITERIA_RE = /\b(criterio|criterios|success criteria|definition of done|m[eé]tricas?|kpi|objetivo medible)\b/i;
const SUCCESS_VERB_RE = /\b(devuelve|genera|entrega|produce|emite|write|return|output|generate)\b/i;
const AMBIGUOUS_PRONOUN_RE = /\b(esto|eso|aquello|esa cosa|el mismo|lo mismo|esto otro)\b/i;
const CONFLICT_NEG_POS_RE = /\b(siempre|never|nunca)\b.*\b(pero|however|although|aunque|excepto)\b/i;

const MAX_LENGTH_RECOMMENDED = 8000;

export function lint(directive: string, analysis?: Analysis): LintReport {
  const issues: LintIssue[] = [];
  const text = directive ?? '';

  if (text.trim().length < 10) {
    issues.push({
      id: 'lint_too_short',
      severity: 'error',
      category: 'ambiguity',
      messageEs: 'La directiva es demasiado corta (<10 caracteres).',
      span: { start: 0, end: text.length },
    });
  }

  if (text.trim().length > MAX_LENGTH_RECOMMENDED) {
    issues.push({
      id: 'lint_too_long',
      severity: 'warning',
      category: 'length',
      messageEs: `La directiva excede ${MAX_LENGTH_RECOMMENDED} caracteres; considerar resumir o partir en sub-tareas.`,
    });
  }

  if (!SUCCESS_VERB_RE.test(text)) {
    issues.push({
      id: 'lint_no_verb',
      severity: 'warning',
      category: 'missing_context',
      messageEs: 'No se detecta un verbo imperativo claro (genera, devuelve, produce, etc.).',
    });
  }

  if (!SUCCESS_CRITERIA_RE.test(text)) {
    issues.push({
      id: 'lint_no_success_criteria',
      severity: 'info',
      category: 'success_criteria',
      messageEs: 'No se mencionan criterios de éxito explícitos. Considerar añadir "criterios" o métricas medibles.',
    });
  }

  if (AMBIGUOUS_PRONOUN_RE.test(text)) {
    issues.push({
      id: 'lint_ambiguous_pronoun',
      severity: 'info',
      category: 'ambiguity',
      messageEs: 'Pronombres ambiguos detectados (esto/eso/esa cosa). Considere referenciar explícitamente el sujeto.',
    });
  }

  if (CONFLICT_NEG_POS_RE.test(text)) {
    issues.push({
      id: 'lint_conflict',
      severity: 'warning',
      category: 'conflict',
      messageEs: 'Posible conflicto instrucción-positiva vs. excepción (always/never + pero/however).',
    });
  }

  for (const ap of ANTI_PATTERNS) {
    if (ap.pattern.test(text)) {
      issues.push({
        id: `lint_anti_${ap.pattern.source.replace(/[^a-z0-9]/gi, '_').slice(0, 24)}`,
        severity: ap.severity,
        category: 'anti_pattern',
        messageEs: ap.reason,
      });
    }
  }

  if (analysis) {
    if (analysis.ambiguity.noClearGoal) {
      issues.push({
        id: 'lint_no_clear_goal',
        severity: 'warning',
        category: 'missing_context',
        messageEs: 'El análisis detecta ausencia de objetivo claro.',
      });
    }
    if (analysis.constraintsEs.length === 0) {
      issues.push({
        id: 'lint_no_constraints',
        severity: 'info',
        category: 'missing_context',
        messageEs: 'No se extraen restricciones explícitas; considere añadirlas (longitud, formato, exclusiones).',
      });
    }
    if (analysis.riskLevel === 'high' || analysis.riskLevel === 'critical') {
      issues.push({
        id: 'lint_high_risk',
        severity: 'error',
        category: 'security',
        messageEs: `Nivel de riesgo ${analysis.riskLevel}: active defensa OWASP completa (jerarquía, aislamiento, anti-extracción, PII guard, jailbreak resistance).`,
      });
    }
    if (analysis.pii.length > 0) {
      issues.push({
        id: 'lint_pii_detected',
        severity: 'warning',
        category: 'security',
        messageEs: `Detectados ${analysis.pii.length} elementos PII; active PII Guard antes de procesar.`,
      });
    }
    if (analysis.jailbreakSignals.length > 0) {
      issues.push({
        id: 'lint_jailbreak',
        severity: 'error',
        category: 'security',
        messageEs: `Detectados ${analysis.jailbreakSignals.length} patrones de jailbreak; reforzar la cláusula anti-jailbreak.`,
      });
    }
  }

  const score = computeLintScore(issues);
  const passed = !issues.some((i) => i.severity === 'error');
  const summaryEs = passed
    ? `Lint pasa con ${issues.length} aviso(s) (score=${score}/100).`
    : `Lint falla con ${issues.filter((i) => i.severity === 'error').length} error(es).`;

  return { issues, score, passed, summaryEs };
}

function computeLintScore(issues: LintIssue[]): number {
  let score = 100;
  for (const i of issues) {
    if (i.severity === 'error') score -= 25;
    else if (i.severity === 'warning') score -= 8;
    else score -= 2;
  }
  return Math.max(0, score);
}

export const _lintInternals = { ANTI_PATTERNS, SUCCESS_CRITERIA_RE, SUCCESS_VERB_RE, AMBIGUOUS_PRONOUN_RE };
