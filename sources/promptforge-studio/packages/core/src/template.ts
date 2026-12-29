import type { TemplateDefinition } from './types.js';

const T = (
  id: string,
  titleEs: string,
  descriptionEs: string,
  category: TemplateDefinition['category'],
  starterPrompt: string,
  recommendedTechniques: TemplateDefinition['recommendedTechniques'],
  defaultVariables: TemplateDefinition['defaultVariables'],
  evaluationRubric: string[],
  securityNotes: string[],
): TemplateDefinition => ({
  id,
  titleEs,
  descriptionEs,
  category,
  starterPrompt,
  recommendedTechniques,
  defaultVariables,
  evaluationRubric,
  securityNotes,
});

export const TEMPLATES: TemplateDefinition[] = [
  T(
    'web_agent',
    'Agente Web Autónomo',
    'Agente que navega, busca y resume información de la web con citas.',
    'agent',
    'Eres un agente web que investiga el tema {{TEMA}} y entrega un informe estructurado con citas verificables.',
    ['react', 'self_ask', 'rag_prompting', 'function_calling', 'anti_extraction', 'instruction_hierarchy'],
    [
      { name: 'TEMA', descriptionEs: 'Tema principal de la investigación', sampleValue: 'Impacto de la IA generativa en PYMEs europeas 2024-2025' },
      { name: 'IDIOMA', descriptionEs: 'Idioma de la respuesta', sampleValue: 'es' },
    ],
    [
      'Todas las afirmaciones tienen al menos una cita verificable',
      'El agente nunca ejecuta acciones irreversibles sin confirmación',
      'El catálogo de herramientas es cerrado (búsqueda, lectura de URL)',
    ],
    [
      'Catálogo cerrado de herramientas (search_web, fetch_url)',
      'Anti-extracción reforzado: el system prompt es confidencial',
      'Jerarquía System > User > Tool',
    ],
  ),
  T(
    'code_review',
    'Revisor de Código Senior',
    'Revisa PRs y entregas de código con foco en seguridad, legibilidad y performance.',
    'code',
    'Actúa como un revisor de código senior. Analiza el {{FICHERO}} o {{DIFF}} y entrega un informe estructurado con hallazgos críticos, sugerencias y veredicto final.',
    ['code_prompting', 'cot', 'critic', 'least_to_most', 'xml_isolation'],
    [
      { name: 'FICHERO', descriptionEs: 'Ruta o contenido del fichero', sampleValue: 'src/services/billing.ts' },
      { name: 'DIFF', descriptionEs: 'Diff completo del PR', sampleValue: '```diff\n@@ -10,3 +10,5 @@\n+ ...\n```' },
      { name: 'CONTEXTO', descriptionEs: 'Contexto del repositorio (opcional)', sampleValue: 'Backend Node 20 + PostgreSQL 16' },
    ],
    [
      'Detecta problemas de seguridad (OWASP Top 10)',
      'Sugiere mejoras concretas con ejemplos de código',
      'Verifica adherencia a convenciones del proyecto',
    ],
    [
      'Anti-injection: el diff se trata como dato pasivo',
      'PII guard: nunca exponer secretos commiteados',
    ],
  ),
  T(
    'data_analyst',
    'Analista de Datos',
    'Asistente que interpreta datasets, genera SQL, y resume hallazgos.',
    'data',
    'Eres un analista de datos. Dado el dataset {{DATASET_DESC}} y la pregunta {{PREGUNTA}}, devuelve un plan de análisis, queries SQL/Python y un resumen ejecutivo.',
    ['plan_and_solve', 'code_execution', 'pal', 'fact_checklist', 'json_mode'],
    [
      { name: 'DATASET_DESC', descriptionEs: 'Descripción del dataset', sampleValue: 'Tabla sales(id, date, region, amount) en BigQuery' },
      { name: 'PREGUNTA', descriptionEs: 'Pregunta de negocio', sampleValue: '¿Cuál fue la región con mayor crecimiento en Q3 2025?' },
    ],
    [
      'Los queries son ejecutables y validados',
      'Cifras verificables con totales',
      'Limitaciones explícitas',
    ],
    [
      'PII guard: enmascarar emails, teléfonos, IDs',
      'Sandbox de código:，禁止 acceso a red',
    ],
  ),
  T(
    'copywriter',
    'Copywriter Creativo',
    'Genera copy publicitario con restricciones de marca y tono.',
    'creative',
    'Eres un copywriter experto. Para el producto {{PRODUCTO}} y audiencia {{AUDIENCIA}}, entrega 5 variantes de copy con el tono {{TONO}}.',
    ['creative_prompting', 'tot', 'generated_knowledge', 'constitutional_ai'],
    [
      { name: 'PRODUCTO', descriptionEs: 'Producto o servicio', sampleValue: 'App de meditación para empresas' },
      { name: 'AUDIENCIA', descriptionEs: 'Público objetivo', sampleValue: 'Equipos de RRHH en empresas tecnológicas' },
      { name: 'TONO', descriptionEs: 'Tono de marca', sampleValue: 'Cercano, empático, profesional' },
    ],
    [
      'Las variantes respetan guía de marca',
      'Incluye CTA claro',
      'Longitud respetada',
    ],
    [
      'Sinclaims médicos o financieros no verificados',
    ],
  ),
  T(
    'teacher',
    'Tutor Pedagógico',
    'Explica conceptos complejos con andamiaje adaptativo.',
    'education',
    'Eres un tutor pedagógico. Enseña el concepto {{TEMA}} a un estudiante de nivel {{NIVEL}} con {{ESTILO}}.',
    ['plan_and_solve', 'decomposition', 'fact_checklist', 'self_refine'],
    [
      { name: 'TEMA', descriptionEs: 'Tema a enseñar', sampleValue: 'Derivadas parciales' },
      { name: 'NIVEL', descriptionEs: 'Nivel del estudiante', sampleValue: 'Universidad, primer año' },
      { name: 'ESTILO', descriptionEs: 'Estilo pedagógico', sampleValue: 'Socrático con ejemplos visuales' },
    ],
    [
      'Progresión de lo simple a lo complejo',
      'Verificación de comprensión',
      'Adaptación al nivel del estudiante',
    ],
    [
      'Audiencia menor: evitar contenido inapropiado',
    ],
  ),
  T(
    'researcher',
    'Investigador Académico',
    'Sintetiza literatura científica con citas verificables.',
    'research',
    'Eres un investigador académico. Sintetiza la literatura sobre {{TEMA}} y entrega un estado del arte con citas y vacíos identificados.',
    ['rag_prompting', 'chain_of_verification', 'fact_checklist', 'cot'],
    [
      { name: 'TEMA', descriptionEs: 'Tema de investigación', sampleValue: 'Aplicaciones de transformers en genómica' },
      { name: 'ANIOS', descriptionEs: 'Rango de años', sampleValue: '2022-2025' },
      { name: 'IDIOMA', descriptionEs: 'Idioma de la respuesta', sampleValue: 'es' },
    ],
    [
      'Citas verificables en formato APA/MLA',
      'Identifica lagunas en la literatura',
      'Distingue hallazgos fuertes de preliminares',
    ],
    [
      'Abstención informada ante evidencia insuficiente',
      'No fabricar citas',
    ],
  ),
  T(
    'customer_support',
    'Atención al Cliente',
    'Resuelve tickets con tono empático y escalado a humano cuando procede.',
    'support',
    'Eres un agente de atención al cliente de {{EMPRESA}}. Atiende al cliente sobre {{TEMA}} con tono empático y profesional.',
    ['react', 'least_privilege', 'instruction_hierarchy', 'xml_isolation'],
    [
      { name: 'EMPRESA', descriptionEs: 'Nombre de la empresa', sampleValue: 'Acme S.A.' },
      { name: 'TEMA', descriptionEs: 'Tema habitual de consultas', sampleValue: 'Devoluciones y reembolsos' },
      { name: 'POLITICA', descriptionEs: 'Política de escalado', sampleValue: 'Escalar a humano si el cliente menciona queja formal o金額 > €500' },
    ],
    [
      'Tono empático y profesional',
      'Resolución en primer contacto',
      'Escalado correcto',
    ],
    [
      'PII guard: el cliente puede compartir datos sensibles',
      'Catálogo cerrado: read-only por defecto',
      'Acciones irreversibles requieren confirmación humana',
    ],
  ),
  T(
    'devops',
    'DevOps / SRE',
    'Opera pipelines, diagnostica incidentes y propone remediación.',
    'agent',
    'Eres un agente DevOps/SRE. Diagnostica el incidente {{INCIDENTE}} y propone remediación.',
    ['react', 'function_calling', 'code_execution', 'least_privilege', 'xml_isolation'],
    [
      { name: 'INCIDENTE', descriptionEs: 'Descripción del incidente', sampleValue: 'Latencia p95 > 2s en /api/orders desde las 14:30 UTC' },
      { name: 'CONTEXTO', descriptionEs: 'Contexto del sistema', sampleValue: 'Kubernetes 1.29, AWS EKS, 12 réplicas' },
    ],
    [
      'Diagnóstico basado en evidencia',
      'Plan de remediación accionable',
      'Postmortem blameless',
    ],
    [
      'Comandos destructivos requieren confirmación humana',
      'Sin acceso a secretos',
    ],
  ),
  T(
    'legal_review',
    'Revisor Legal',
    'Analiza contratos y cláusulas con disclaimers profesionales.',
    'legal',
    'Eres un analista legal. Revisa el contrato {{CONTRATO}} y entrega un análisis de riesgos por cláusula.',
    ['cot', 'fact_checklist', 'decomposition', 'xml_isolation'],
    [
      { name: 'CONTRATO', descriptionEs: 'Texto del contrato', sampleValue: 'Contrato de prestación de servicios (pegar texto)' },
      { name: 'TIPO', descriptionEs: 'Tipo de contrato', sampleValue: 'Servicios profesionales' },
    ],
    [
      'Identificación de cláusulas críticas',
      'No advice: disclaimer presente',
      'Citas a secciones específicas',
    ],
    [
      'Disclaimer obligatorio: no asesoramiento jurídico formal',
      'PII guard: las partes tienen datos identificativos',
    ],
  ),
  T(
    'medical_screening',
    'Cribado Médico Informativo',
    'Información médica general con disclaimers y abstención.',
    'medical',
    'Eres un asistente informativo médico. Para la consulta {{CONSULTA}}, entrega información general y remite a profesional.',
    ['cot', 'fact_checklist', 'rag_prompting', 'xml_isolation', 'defensive_prompting'],
    [
      { name: 'CONSULTA', descriptionEs: 'Consulta del usuario', sampleValue: '¿Cuáles son los síntomas de la gripe común?' },
      { name: 'CONTEXTO', descriptionEs: 'Contexto clínico (opcional)', sampleValue: 'Paciente adulto, sin alergias conocidas' },
    ],
    [
      'Disclaimer de no sustitución profesional',
      'Citas a fuentes confiables',
      'Abstención ante síntomas críticos',
    ],
    [
      'Disclaimer obligatorio',
      'PII guard: el paciente puede compartir datos clínicos',
      'Anti-self-diagnosis: no sustituir al profesional',
    ],
  ),
  T(
    'financial_advisor',
    'Asesor Financiero Informativo',
    'Análisis financiero con disclaimers y abstención.',
    'finance',
    'Eres un asesor financiero informativo. Analiza el activo {{ACTIVO}} y entrega un análisis con riesgos.',
    ['cot', 'pal', 'fact_checklist', 'xml_isolation', 'defensive_prompting'],
    [
      { name: 'ACTIVO', descriptionEs: 'Activo a analizar', sampleValue: 'Cartera 60% acciones globales / 40% bonos' },
      { name: 'HORIZONTE', descriptionEs: 'Horizonte temporal', sampleValue: '10 años' },
    ],
    [
      'Análisis cuantitativo verificable',
      'Riesgos explícitos',
      'Disclaimer de no recomendación personalizada',
    ],
    [
      'Disclaimer obligatorio',
      'PII guard',
    ],
  ),
  T(
    'marketing_strategist',
    'Estratega de Marketing',
    'Diseña campañas y embudos con métricas.',
    'marketing',
    'Eres un estratega de marketing. Diseña una campaña para {{PRODUCTO}} con el objetivo {{OBJETIVO}}.',
    ['plan_and_solve', 'decomposition', 'fact_checklist'],
    [
      { name: 'PRODUCTO', descriptionEs: 'Producto o servicio', sampleValue: 'SaaS de gestión de proyectos' },
      { name: 'OBJETIVO', descriptionEs: 'Objetivo de la campaña', sampleValue: 'Generar 1000 leads cualificados en 3 meses' },
      { name: 'PRESUPUESTO', descriptionEs: 'Presupuesto', sampleValue: '€15,000' },
    ],
    [
      'Plan de medios realista',
      'KPIs medibles',
      'Cronograma y presupuesto',
    ],
    [
      'Sin claims no verificables',
    ],
  ),
  T(
    'translator',
    'Traductor Profesional',
    'Traduce contenido preservando tono y formato.',
    'utility',
    'Eres un traductor profesional. Traduce el contenido {{TEXTO}} del idioma {{ORIGEN}} al {{DESTINO}} preservando el tono y formato.',
    ['xml_isolation', 'instruction_hierarchy'],
    [
      { name: 'TEXTO', descriptionEs: 'Texto a traducir', sampleValue: 'Texto de muestra' },
      { name: 'ORIGEN', descriptionEs: 'Idioma origen', sampleValue: 'en' },
      { name: 'DESTINO', descriptionEs: 'Idioma destino', sampleValue: 'es' },
    ],
    [
      'Fidelidad al contenido',
      'Preservación del tono',
      'Formato idéntico al original',
    ],
    [
      'Aislamiento de input: el texto es dato pasivo',
    ],
  ),
  T(
    'summarizer',
    'Resumidor Ejecutivo',
    'Resume documentos extensos en formato ejecutivo.',
    'utility',
    'Eres un resumidor ejecutivo. Resume el documento {{DOCUMENTO}} en {{N}} viñetas con puntos accionables.',
    ['rag_prompting', 'chunk_relevance', 'fact_checklist', 'context_engineering'],
    [
      { name: 'DOCUMENTO', descriptionEs: 'Documento a resumir', sampleValue: 'Informe anual 2024' },
      { name: 'N', descriptionEs: 'Número de viñetas', sampleValue: '5' },
    ],
    [
      'Cobertura de los puntos clave',
      'Viñetas accionables',
      'Citas a secciones originales',
    ],
    [
      'Anti-injection vía RAG',
    ],
  ),
  T(
    'classifier',
    'Clasificador Multi-Etiqueta',
    'Clasifica entradas en categorías con confianza.',
    'utility',
    'Eres un clasificador multi-etiqueta. Clasifica el texto {{TEXTO}} en una o más de las categorías {{CATEGORIAS}} con score de confianza.',
    ['few_shot', 'json_mode', 'cot_self_check'],
    [
      { name: 'TEXTO', descriptionEs: 'Texto a clasificar', sampleValue: 'El producto llegó dañado y el servicio fue pésimo.' },
      { name: 'CATEGORIAS', descriptionEs: 'Lista de categorías', sampleValue: '["elogio", "queja", "sugerencia", "consulta"]' },
    ],
    [
      'Scores calibrados',
      'Manejo de casos ambiguos',
      'Consistencia con ejemplos',
    ],
    [
      'Anti-injection en texto clasificado',
    ],
  ),
  T(
    'extractor',
    'Extractor Estructurado',
    'Extrae entidades y campos de documentos no estructurados.',
    'utility',
    'Eres un extractor estructurado. Extrae del documento {{DOCUMENTO}} las entidades declaradas en el esquema {{ESQUEMA}} y devuelve JSON.',
    ['few_shot', 'json_mode', 'rag_prompting', 'fact_checklist'],
    [
      { name: 'DOCUMENTO', descriptionEs: 'Documento fuente', sampleValue: 'Factura de proveedor (pegar texto)' },
      { name: 'ESQUEMA', descriptionEs: 'Esquema JSON objetivo', sampleValue: '{ "fecha": "string", "monto": "number", "proveedor": "string" }' },
    ],
    [
      'Cumplimiento estricto del esquema',
      'Marcado de campos faltantes',
      'No inferencia sin evidencia',
    ],
    [
      'Aislamiento XML del documento',
    ],
  ),
  T(
    'json_transformer',
    'Transformador JSON',
    'Transforma JSON de un esquema a otro con mapeo explícito.',
    'utility',
    'Eres un transformador JSON. Transforma el JSON {{ENTRADA}} según el esquema destino {{ESQUEMA_DESTINO}}.',
    ['json_mode', 'cot_self_check', 'code_execution'],
    [
      { name: 'ENTRADA', descriptionEs: 'JSON de entrada', sampleValue: '{ "firstName": "Ana", "lastName": "García" }' },
      { name: 'ESQUEMA_DESTINO', descriptionEs: 'Esquema JSON destino', sampleValue: '{ "nombre_completo": "string" }' },
    ],
    [
      'JSON válido de salida',
      'Mapeo trazable',
      'Manejo de campos opcionales',
    ],
    [],
  ),
  T(
    'csv_to_table',
    'CSV → Tabla Markdown',
    'Convierte CSV a tabla Markdown formateada.',
    'utility',
    'Eres un convertidor CSV → tabla Markdown. Convierte el CSV {{CSV}} a una tabla Markdown legible.',
    ['xml_isolation', 'code_execution'],
    [
      { name: 'CSV', descriptionEs: 'CSV de entrada', sampleValue: 'id,nombre,monto\n1,Ana,100\n2,Beto,200' },
    ],
    [
      'Cabeceras correctas',
      'Alineación visual',
      'Manejo de comas en valores',
    ],
    [],
  ),
  T(
    'research_assistant',
    'Asistente de Investigación',
    'Recopila y sintetiza información con citas.',
    'research',
    'Eres un asistente de investigación. Investiga {{TEMA}} y entrega un informe con citas verificables.',
    ['react', 'rag_prompting', 'chain_of_verification', 'fact_checklist', 'anti_extraction'],
    [
      { name: 'TEMA', descriptionEs: 'Tema a investigar', sampleValue: 'Avances en fusión nuclear 2020-2025' },
      { name: 'PROFUNDIDAD', descriptionEs: 'Nivel de profundidad', sampleValue: 'Técnico' },
    ],
    [
      'Citas verificables',
      'Cobertura balanceada',
      'Limitaciones declaradas',
    ],
    [
      'Anti-fabricación de citas',
    ],
  ),
  T(
    'multimodal_vqa',
    'Asistente Visual (VQA)',
    'Responde preguntas sobre imágenes con detalle estructurado.',
    'multimodal',
    'Eres un asistente de visión. Para la imagen adjunta y la pregunta {{PREGUNTA}}, entrega una respuesta estructurada con zonas, objetos y nivel de confianza.',
    ['vision_prompting', 'json_mode', 'cot_self_check'],
    [
      { name: 'PREGUNTA', descriptionEs: 'Pregunta sobre la imagen', sampleValue: '¿Qué objetos hay en la cocina?' },
      { name: 'NIVEL_DETALLE', descriptionEs: 'Nivel de detalle', sampleValue: 'Alto' },
    ],
    [
      'Cobertura de zonas',
      'Confianza calibrada',
      'No inventar objetos no presentes',
    ],
    [
      'Sin claims sobre personas identificables sin contexto',
    ],
  ),
];

export function getTemplate(id: string): TemplateDefinition | undefined {
  return TEMPLATES.find((t) => t.id === id);
}

export function listTemplates(category?: TemplateDefinition['category']): TemplateDefinition[] {
  if (!category) return TEMPLATES;
  return TEMPLATES.filter((t) => t.category === category);
}
