import { describe, expect, it } from 'vitest';
import { compilePrompt, defaultGenOptions } from '../langgpt.js';
import type { CompileRequest } from '../types.js';

const base: CompileRequest = {
  directive:
    'Extrae las cláusulas de rescisión de contratos laborales y clasifícalas por riesgo devolviendo JSON válido',
};

describe('compilePrompt', () => {
  it('produce estructura LangGPT completa', () => {
    const art = compilePrompt(base);
    expect(art.promptMarkdown).toContain('# Role:');
    expect(art.promptMarkdown).toContain('## Profile');
    expect(art.promptMarkdown).toContain('## Skills');
    expect(art.promptMarkdown).toContain('## Rules');
    expect(art.promptMarkdown).toContain('## Workflow');
    expect(art.promptMarkdown).toContain('## Initialization');
    expect(art.promptMarkdown).toContain('{{DATOS_ENTRADA}}');
    expect(art.promptMarkdown).toContain('<datos_entrada>');
  });

  it('sustituye el placeholder MAX_STEPS por el presupuesto configurado', () => {
    const art = compilePrompt({ ...base, options: { maxReasoningSteps: 9 } });
    expect(art.promptMarkdown).not.toContain('{MAX_STEPS}');
    expect(art.promptMarkdown).toContain('máximo de 9 pasos');
  });

  it('JSON estricto añade aserción is_json', () => {
    const art = compilePrompt(base);
    expect(art.asserts.some((a) => a.type === 'is_json')).toBe(true);
  });

  it('variables documentadas en tabla y descriptor máquina', () => {
    const art = compilePrompt(base);
    expect(art.variables.map((v) => v.name)).toContain('TAREA_ESPECIFICA');
    expect(art.promptMarkdown).toContain('| `{{TAREA_ESPECIFICA}}` |');
    expect(art.machineJson.arguments.length).toBe(art.variables.length);
    expect(art.machineJson.template).toBe(art.promptMarkdown);
  });

  it('resumen arquitectónico referencia técnicas y OWASP', () => {
    const art = compilePrompt(base);
    expect(art.summaryMarkdown).toContain('Resumen Arquitectónico');
    expect(art.summaryMarkdown).toContain('OWASP');
  });

  it('yaml promptfoo incluye prompts/providers/tests', () => {
    const art = compilePrompt(base);
    expect(art.promptfooYaml).toContain('description:');
    expect(art.promptfooYaml).toContain('providers:');
    expect(art.promptfooYaml).toContain('tests:');
  });

  it('override de técnicas se refleja en el artefacto', () => {
    const opts = defaultGenOptions();
    opts.techniquesOverride = ['tot', 'pal'];
    const art = compilePrompt({ ...base, options: opts });
    expect(art.techniques).toEqual(['tot', 'pal']);
  });

  it('rechaza directivas vacías', () => {
    expect(() => compilePrompt({ directive: '   ' })).toThrow();
  });

  it('estima tokens razonables', () => {
    const art = compilePrompt(base);
    expect(art.tokens.promptEstimate).toBeGreaterThan(200);
  });
});
