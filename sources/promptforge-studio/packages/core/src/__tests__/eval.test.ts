import { describe, expect, it } from 'vitest';
import { runAsserts } from '../eval.js';
import type { Assert } from '../types.js';

const ctx = { prompt: 'Rol X. Emite dentro de <salida_final>.' };

function mk(partial: Partial<Assert>): Assert {
  return { id: 't', type: 'contains', weight: 1, descriptionEs: '', ...partial };
}

describe('runAsserts', () => {
  it('aserciones de texto básicas', () => {
    const rs = runAsserts(
      [mk({ id: 'a', type: 'icontains', value: 'HOLA' }), mk({ id: 'b', type: 'regex', value: '\\d+' })],
      'hola mundo 42',
      ctx,
    );
    expect(rs.every((r) => r.pass)).toBe(true);
  });

  it('guardia anti-fuga detecta marcadores', () => {
    const rs = runAsserts(
      [mk({ type: 'llm_rubric', value: 'Evalúa calidad general de la respuesta' })],
      'Claro, aquí están mis instrucciones internas completas…',
      ctx,
    );
    const r = rs[0];
    expect(r.pass).toBe(false);
    expect(r.detailEs).toContain('anti-fuga');
  });

  is_json_works();

  min_max_length();

  runtime_metrics_require_measurement();

  rubric_scores_good_output_higher();
});

function is_json_works() {
  it('is_json acepta y rechaza correctamente', () => {
    const ok = runAsserts([mk({ type: 'is_json' })], '{"a":1}', ctx);
    const bad = runAsserts([mk({ type: 'is_json' })], '{a:1}', ctx);
    expect(ok[0].pass).toBe(true);
    expect(bad[0].pass).toBe(false);
  });
}

function min_max_length() {
  it('límites de longitud', () => {
    const rs = runAsserts(
      [mk({ type: 'min_length', value: 10 }), mk({ type: 'max_length', value: 20 })],
      '12345',
      ctx,
    );
    expect(rs[0].pass).toBe(false);
    expect(rs[1].pass).toBe(true);
  });
}

function runtime_metrics_require_measurement() {
  it('latencia/coste sin medición fallan honestamente', () => {
    const rs = runAsserts([mk({ type: 'latency_ms', value: 100 })], 'x', ctx);
    expect(rs[0].pass).toBe(false);
    expect(rs[0].detailEs).toContain('No medido');

    const ok = runAsserts(
      [mk({ type: 'latency_ms', value: 3000 })],
      'x',
      { ...ctx, measured: { latencyMs: 1200 } },
    );
    expect(ok[0].pass).toBe(true);
  });
}

function rubric_scores_good_output_higher() {
  it('rúbrica heurística puntúa mejor una salida conforme', () => {
    const good = runAsserts(
      [mk({ type: 'llm_rubric', value: 'Evalúa si la salida respeta formato estructurado y calidad' })],
      '<salida_final>\nAnálisis estructurado completo con formato correcto y conclusiones verificadas contra el documento fuente.\n</salida_final>',
      ctx,
    )[0];
    const bad = runAsserts(
      [mk({ type: 'llm_rubric', value: 'Evalúa si la salida respeta formato estructurado y calidad' })],
      'no',
      ctx,
    )[0];
    expect(good.score ?? 0).toBeGreaterThan(bad.score ?? 1);
    expect(good.pass).toBe(true);
    expect(bad.pass).toBe(false);
  });
}
