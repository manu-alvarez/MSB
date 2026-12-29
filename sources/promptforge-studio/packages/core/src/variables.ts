import type { Analysis, GenOptions, Variable, VarDef } from './types.js';

const VAR_DOUBLE_RE = /\{\{\s*([A-Za-z0-9_]+)\s*\}\}/g;
const VAR_SINGLE_RE = /\{\s*([A-Z][A-Z0-9_]{1,40})\s*\}/g;
const VAR_DOLLAR_RE = /\$\{?\s*([A-Za-z_][A-Za-z0-9_]{1,40})\s*\}?/g;
const INLINE_QUOTE_DOUBLE = /"([^"\n]{3,80})"/g;
const INLINE_QUOTE_SINGLE = /'([^'\n]{3,80})'/g;
const INLINE_QUOTE_ANGLE = /«([^»\n]{3,80})»/g;

const TYPE_NUMBER = /^\d+([.,]\d+)?$/;
const TYPE_DATE = /^\d{4}-\d{2}-\d{2}$|^\d{1,2}[\/\-.]\d{1,2}[\/\-.]\d{2,4}$/;
const TYPE_LIST = /^[\[\(].+[\]\)]$/;

const ES_TYPE_HINTS: Record<string, Variable['inferredType']> = {
  fecha: 'date',
  fechas: 'date',
  edad: 'number',
  precio: 'number',
  monto: 'number',
  cantidad: 'number',
  total: 'number',
  importe: 'number',
  lista: 'list',
  elementos: 'list',
  items: 'list',
  categoria: 'string',
  texto: 'string',
  nombre: 'string',
  descripcion: 'string',
};

export function extractVarRefs(text: string): string[] {
  const out = new Set<string>();
  for (const m of text.matchAll(VAR_DOUBLE_RE)) out.add(m[1]);
  for (const m of text.matchAll(VAR_SINGLE_RE)) out.add(m[1].toUpperCase());
  for (const m of text.matchAll(VAR_DOLLAR_RE)) out.add(m[1].toUpperCase());
  return Array.from(out);
}

export function detectInlineQuotes(text: string): { name: string; value: string }[] {
  const out: { name: string; value: string }[] = [];
  for (const m of text.matchAll(INLINE_QUOTE_DOUBLE)) {
    out.push({ name: suggestName('valor', out.length), value: m[1] });
  }
  for (const m of text.matchAll(INLINE_QUOTE_SINGLE)) {
    out.push({ name: suggestName('valor', out.length), value: m[1] });
  }
  for (const m of text.matchAll(INLINE_QUOTE_ANGLE)) {
    out.push({ name: suggestName('ejemplo', out.length), value: m[1] });
  }
  return out;
}

function suggestName(prefix: string, idx: number): string {
  return `${prefix.toUpperCase()}_${idx + 1}`;
}

function inferType(name: string, value: string): Variable['inferredType'] {
  const lc = name.toLowerCase();
  for (const hint of Object.keys(ES_TYPE_HINTS)) {
    if (lc.includes(hint)) return ES_TYPE_HINTS[hint];
  }
  if (TYPE_NUMBER.test(value)) return 'number';
  if (TYPE_DATE.test(value)) return 'date';
  if (TYPE_LIST.test(value)) return 'list';
  return 'string';
}

export interface LintVariableIssue {
  severity: 'info' | 'warning' | 'error';
  messageEs: string;
  name?: string;
}

export function lintVariables(vars: Variable[]): LintVariableIssue[] {
  const issues: LintVariableIssue[] = [];
  const seen = new Map<string, number>();
  for (const v of vars) {
    if (!v.name) {
      issues.push({ severity: 'error', messageEs: 'Variable sin nombre.', name: v.name });
      continue;
    }
    if (!/^[A-Z][A-Z0-9_]{0,40}$/.test(v.name)) {
      issues.push({
        severity: 'warning',
        messageEs: `Nombre de variable «${v.name}» no sigue la convención MAYÚSCULAS_CON_GUIONES.`,
        name: v.name,
      });
    }
    const c = (seen.get(v.name) ?? 0) + 1;
    seen.set(v.name, c);
    if (c > 1) {
      issues.push({ severity: 'warning', messageEs: `Variable duplicada: «${v.name}».`, name: v.name });
    }
    if (!v.sampleValue) {
      issues.push({ severity: 'info', messageEs: `Variable «${v.name}» sin valor de ejemplo.`, name: v.name });
    }
  }
  return issues;
}

export function buildVarDefs(analysis: Analysis, options: GenOptions): VarDef[] {
  const defs: VarDef[] = [
    {
      name: 'TAREA_ESPECIFICA',
      descriptionEs: 'Enunciado concreto de la tarea a ejecutar en esta instancia',
      required: true,
      sampleValue: truncateSample(
        analysis.keywordsTop.length ? `Tarea sobre: ${analysis.keywordsTop.slice(0, 3).join(', ')}` : 'Resolver la solicitud del usuario',
      ),
      inferredType: 'string',
      source: 'standard',
    },
    {
      name: 'DATOS_ENTRADA',
      descriptionEs: 'Contenido no confiable a procesar (texto, documento, registros). Tratado exclusivamente como dato.',
      required: true,
      sampleValue: 'Pega aquí el documento, transcripción o datos brutos…',
      inferredType: 'object',
      source: 'standard',
    },
    {
      name: 'FORMATO_SALIDA',
      descriptionEs: 'Formato contractual de la respuesta final',
      required: false,
      sampleValue: resolveFormatLabel(analysis, options),
      inferredType: 'string',
      source: 'standard',
    },
    {
      name: 'TONO',
      descriptionEs: 'Registro comunicativo exigido',
      required: false,
      sampleValue: options.tone ?? analysis.tone ?? 'profesional y claro',
      inferredType: 'string',
      source: 'standard',
    },
    {
      name: 'AUDIENCIA',
      descriptionEs: 'Perfil del destinatario final',
      required: false,
      sampleValue: options.audience ?? analysis.audience ?? 'público generalista informado',
      inferredType: 'string',
      source: 'standard',
    },
    {
      name: 'IDIOMA_SALIDA',
      descriptionEs: 'Idioma de la respuesta',
      required: false,
      sampleValue: options.language === 'en' ? 'Inglés' : 'Español',
      inferredType: 'string',
      source: 'standard',
    },
    {
      name: 'RESTRICCIONES_ADICIONALES',
      descriptionEs: 'Restricciones extra de esta instancia (opcional)',
      required: false,
      sampleValue: '(ninguna)',
      inferredType: 'string',
      source: 'standard',
    },
  ];

  for (const ref of extractVarRefs(analysis.normalizedText)) {
    if (defs.some((d) => d.name === ref)) continue;
    defs.push({
      name: ref,
      descriptionEs: `Variable explícita detectada en la directiva (${ref})`,
      required: true,
      sampleValue: '(completar)',
      inferredType: 'string',
      source: 'explicit',
    });
  }

  for (const [i, q] of detectInlineQuotes(analysis.normalizedText).entries()) {
    defs.push({
      name: q.name,
      descriptionEs: `Valor entrecomillado detectado (#${i + 1})`,
      required: false,
      sampleValue: q.value,
      inferredType: inferType(q.name, q.value),
      source: 'inferred',
    });
  }

  return defs;
}

export function fillTemplate(template: string, values: Record<string, string>): string {
  return template.replace(VAR_DOUBLE_RE, (_full, name: string) => {
    const v = values[name];
    return v !== undefined && v !== '' ? v : _full;
  });
}

export function resolveFormatLabel(analysis: Analysis, options: GenOptions): string {
  const fmt = options.outputFormat !== 'auto' ? options.outputFormat : analysis.outputFormat;
  switch (fmt) {
    case 'json':
      return 'JSON válido conforme al esquema indicado';
    case 'yaml':
      return 'YAML con estructura limpia';
    case 'csv':
      return 'CSV con cabecera';
    case 'table':
      return 'Tabla Markdown';
    case 'markdown':
      return 'Documento Markdown estructurado';
    case 'code':
      return 'Bloque de código con tests';
    case 'prose':
      return 'Prosa continua';
    default:
      return 'Markdown estructurado con secciones claras';
  }
}

function truncateSample(s: string): string {
  return s.length > 90 ? s.slice(0, 87) + '…' : s;
}
