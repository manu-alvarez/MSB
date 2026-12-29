import { describe, expect, it } from 'vitest';
import { analyzeDirective } from '../analyzer.js';
import { routePlan } from '../router.js';
import { buildSecurity, DEFAULT_SECURITY } from '../security.js';
import { defaultGenOptions } from '../langgpt.js';

describe('routePlan', () => {
  it('matemática intensa enruta a topología ToT/GoT + CoT', () => {
    const a = analyzeDirective('Optimiza la asignación óptima de horarios con cálculo combinatorial paso a paso');
    const plan = routePlan(a, defaultGenOptions());
    expect(plan.primary.some((t) => t === 'got' || t === 'tot')).toBe(true);
    expect(plan.secondary).toContain('cot');
  });

  it('agentes con herramientas activan ReAct', () => {
    const a = analyzeDirective('Agente que consulte APIs y busque en la web automáticamente');
    const plan = routePlan(a, defaultGenOptions());
    expect(plan.primary).toContain('react');
  });

  it('override manual se respeta íntegramente', () => {
    const a = analyzeDirective('Resume este documento largo');
    const opts = defaultGenOptions();
    opts.techniquesOverride = ['zero_shot'];
    const plan = routePlan(a, opts);
    expect(plan.primary).toEqual(['zero_shot']);
    expect(plan.rationaleEs[0]).toContain('manual');
  });

  it('sin señales cae a zero-shot como baseline', () => {
    const a = analyzeDirective('Saluda al usuario brevemente');
    const plan = routePlan(a, defaultGenOptions());
    expect(plan.primary).toContain('zero_shot');
  });
});

describe('buildSecurity', () => {
  it('activa menor privilegio con agentes y PII en dominios sensibles', () => {
    const med = analyzeDirective('Analiza historiales clínicos de pacientes y sugiere diagnóstico médico');
    const sec = buildSecurity({ ...DEFAULT_SECURITY }, med);
    expect(sec.options.leastPrivilege || med.scores.toolUse <= 0.4).toBe(true);
    expect(sec.options.piiGuard).toBe(true);
  });

  it('genera casos red team únicos con referencias OWASP', () => {
    const sec = buildSecurity({ ...DEFAULT_SECURITY, redTeamSeeds: true }, analyzeDirective('tutor educativo'));
    const ids = sec.redTeam.map((r) => r.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.length).toBe(15);
    expect(sec.owaspRefs.length).toBeGreaterThan(0);
  });
});
