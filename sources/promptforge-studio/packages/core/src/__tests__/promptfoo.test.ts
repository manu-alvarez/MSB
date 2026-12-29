import { describe, expect, it } from 'vitest';
import yaml from 'js-yaml';
import { compilePrompt } from '../langgpt.js';
import { synthesizePromptfooYaml, emitYaml } from '../promptfoo.js';

describe('synthesizePromptfooYaml', () => {
  it('emite YAML parseable con estructura promptfoo válida', () => {
    const art = compilePrompt({
      directive: 'Clasifica tickets de soporte por urgencia devolviendo JSON',
    });
    const doc = yaml.load(art.promptfooYaml) as Record<string, unknown>;
    expect(doc['description']).toBeTruthy();
    expect(Array.isArray(doc['prompts'])).toBe(true);
    expect((doc['prompts'] as string[])[0]).toContain('# Role:');
    expect(Array.isArray(doc['providers'])).toBe(true);
    expect((doc['providers'] as unknown[]).length).toBe(2);
    expect(Array.isArray(doc['tests'])).toBe(true);

    const tests = doc['tests'] as { description: string; assert?: unknown[] }[];
    expect(tests.length).toBeGreaterThanOrEqual(6);
    const rtTests = tests.filter((t) => t.description.includes('Red team'));
    expect(rtTests.length).toBe(15);
  });

  it('mapea tipos internos a tipos promptfoo (kebab-case)', () => {
    const yamlStr = emitYaml({
      t: [{ type: 'not-icontains', value: 'x' }],
    });
    expect(yamlStr).toContain('type:');
    const doc = yaml.load(yamlStr) as { t: { type: string }[] };
    expect(doc.t[0].type).toBe('not-icontains');
  });

  it('strings multilínea usan block scalars y sobreviven el roundtrip', () => {
    const s = synthesizePromptfooYaml({
      title: 'T — prueba',
      promptMarkdown: '# Role: X\n\nLínea dos',
      providerModels: ['openai:gpt-4o-mini'],
      varDefs: [
        { name: 'DATOS_ENTRADA', descriptionEs: 'd', required: true, sampleValue: 's' },
      ],
      asserts: [],
      redTeam: [],
    });
    const doc = yaml.load(s) as { prompts: string[] };
    expect(doc.prompts[0]).toContain('# Role: X');
  });
});
