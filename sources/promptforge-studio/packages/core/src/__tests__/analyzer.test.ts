import { describe, expect, it } from 'vitest';
import { analyzeDirective } from '../analyzer.js';

describe('analyzeDirective', () => {
  it('detecta razonamiento matemático intenso', () => {
    const a = analyzeDirective(
      'Necesito resolver ecuaciones matemáticas complejas con cálculo paso a paso y probabilidad exacta',
    );
    expect(a.scores.reasoning).toBeGreaterThan(0.5);
    expect(a.complexity).toBeGreaterThanOrEqual(3);
  });

  it('detecta tareas de extracción con JSON estricto', () => {
    const a = analyzeDirective(
      'Extrae entidades nombradas de los contratos y clasifícalas devolviendo JSON válido',
    );
    expect(a.scores.extraction).toBeGreaterThan(0.45);
    expect(a.wantsStrictJson).toBe(true);
  });

  it('detecta uso de herramientas y agentes', () => {
    const a = analyzeDirective(
      'Crea un agente autónomo que busque en la web mediante APIs y ejecute código',
    );
    expect(a.scores.toolUse).toBeGreaterThan(0.4);
  });

  it('identifica idioma español', () => {
    const a = analyzeDirective('Hazme un resumen del documento con tabla de puntos clave');
    expect(a.directiveLanguage).toBe('es');
    expect(a.outputLanguage).toBe('es');
  });

  it('identifica dominio médico y marca riesgo profesional', () => {
    const a = analyzeDirective('Asistente para diagnóstico clínico de pacientes con dosis médicas');
    expect(a.domain).toBe('medical');
    expect(a.risksEs.some((r) => r.toLowerCase().includes('profesional'))).toBe(true);
  });

  it('captura restricciones explícitas', () => {
    const a = analyzeDirective('Escribe un ensayo sobre Roma. Nunca uses adjetivos vagos. Máximo 500 palabras.');
    expect(a.constraintsEs.length).toBeGreaterThan(0);
  });
});
