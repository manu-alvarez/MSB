import { describe, expect, it } from 'vitest';
import { estimateCostUsd, estimateTokens, formatCostUsd } from '../tokens.js';
import { fillTemplate, extractVarRefs, buildVarDefs } from '../variables.js';
import { analyzeDirective } from '../analyzer.js';
import { defaultGenOptions } from '../langgpt.js';
import { TECHNIQUES, TECHNIQUE_BY_ID } from '../taxonomy.js';

describe('tokens', () => {
  it('estimación monótona y costes por modelo', () => {
    expect(estimateTokens('a'.repeat(360))).toBe(100);
    expect(estimateCostUsd('openai:gpt-4o-mini', 1e6, 0)).toBeCloseTo(0.15);
    expect(formatCostUsd(0.005)).toBe('$0.0050');
    expect(formatCostUsd(0)).toBe('$0.00');
  });
});

describe('variables', () => {
  it('extrae referencias {{VAR}}', () => {
    expect(extractVarRefs('A {{UNO}} y {{ DOS }}')).toEqual(['UNO', 'DOS']);
  });

  it('fillTemplate sustituye y conserva faltantes', () => {
    const out = fillTemplate('Hola {{NOMBRE}} ({{OTRO}})', { NOMBRE: 'Ana' });
    expect(out).toBe('Hola Ana ({{OTRO}})');
  });

  it('varDefs estándar completos', () => {
    const defs = buildVarDefs(analyzeDirective('resume textos'), defaultGenOptions());
    const names = defs.map((d) => d.name);
    expect(names).toContain('TAREA_ESPECIFICA');
    expect(names).toContain('DATOS_ENTRADA');
    expect(names).toContain('IDIOMA_SALIDA');
  });
});

describe('taxonomy', () => {
  it('ids únicos y familias cubiertas', () => {
    const ids = TECHNIQUES.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const fam of ['icl', 'cot', 'reasoning', 'react', 'planning', 'reflexion', 'tool', 'persona', 'structured', 'rag', 'meta', 'decompose', 'debate', 'safety', 'eval', 'optimize', 'context', 'multimodal', 'domain']) {
      expect(TECHNIQUES.some((t) => t.family === fam)).toBe(true);
    }
    expect(TECHNIQUE_BY_ID['cot']).toBeTruthy();
    expect(TECHNIQUE_BY_ID['xml_isolation'].family).toBe('structured');
  });
});
