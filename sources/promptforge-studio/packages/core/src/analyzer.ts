import type {
  AmbiguityReport,
  Analysis,
  Audience,
  DimensionScores,
  Domain,
  FormatPreference,
  Intent,
  JailbreakSignal,
  Language,
  NamedEntityHit,
  OutputFormat,
  PIIHit,
  RiskLevel,
  Tone,
  Verbosity,
} from './types.js';

interface Signal {
  re: RegExp;
  w: number;
  kw: string;
}

const clamp01 = (x: number): number => Math.max(0, Math.min(1, x));

// LRU 256 para analyzeDirective — evita recomputar directivas repetidas (samples, re-compiles)
const ANALYZER_CACHE = new Map<string, Analysis>();
const ANALYZER_CACHE_MAX = 256;
function analyzerKey(raw: string): string {
  return raw.length < 128 ? raw : raw.slice(0, 64) + '\u0000' + raw.slice(-32) + '\u0000' + raw.length;
}

const FOLD_DIACRITICS_RE = /[\u0300-\u036f]/g;
export function fold(text: string): string {
  // NFD + strip diacríticos — 2 allocs, pero cacheada vía ANALYZER_CACHE
  const r = text.normalize('NFD').replace(FOLD_DIACRITICS_RE, '').toLowerCase();
  FOLD_DIACRITICS_RE.lastIndex = 0;
  return r;
}



const ES_FUNCTION_WORDS = /\b(el|la|los|las|que|con|para|genera|crea|analiza|construye|escribe|hazme|necesito|quiero|debe|por favor|favor|hola|adios|gracias)\b/gi;
const EN_FUNCTION_WORDS = /\b(the|and|with|for|that|generate|create|analyze|build|write|please|need|want|should|hello|thanks|you|are)\b/gi;
const PT_FUNCTION_WORDS = /\b(o|a|os|as|que|com|para|gera|cria|analisa|constrói|escreve|por favor|preciso|quero)\b/gi;
const IT_FUNCTION_WORDS = /\b(il|la|gli|le|che|con|per|genera|crea|analizza|costruisci|scrivi|per favore|ho bisogno|voglio)\b/gi;
const FR_FUNCTION_WORDS = /\b(le|la|les|que|avec|pour|génère|crée|analyse|construis|écris|s'il vous plaît|j'ai besoin|je veux)\b/gi;
const DE_FUNCTION_WORDS = /\b(der|die|das|und|mit|für|generiere|erstelle|analysiere|baue|schreibe|bitte|ich brauche|ich möchte)\b/gi;

const INTENT_VERBS: Record<Intent, RegExp> = {
  extract: /\b(extrae|extraccion|extract|entidades nombradas|named entities|ner|parsea|parse)\b/i,
  classify: /\b(clasific\w*|categoriz\w*|etiquet\w*|label\w*|clasifica)\b/i,
  summarize: /\b(resum\w+|summar\w+|summary|resumen)\b/i,
  generate: /\b(genera\w*|create|write|produce|compose|redacta|escribe)\b/i,
  transform: /\b(transforma\w*|convierte\w*|convert|reformat\w*|mapea|map|reescribe|rewrite)\b/i,
  analyze: /\b(analiza\w*|analyz\w*|examina\w*|evalu\w+|evalua\w*|analisis|analysis)\b/i,
  reason: /\b(razona\w*|reason\w*|deduc\w*|infer\w*|puzzle|logic\w*|logica)\b/i,
  plan: /\b(plan\w+|planea\w*|diseña un plan|roadmap|schedule|planifica)\b/i,
  act: /\b(ejecuta\w*|haz|run|do|perform|actua|click|envia|send|create a)\b/i,
  converse: /\b(conversa\w*|charla\w*|chat\w*|responde\w*|reply|responde al usuario)\b/i,
};

const DOMAIN_HINTS: { domain: Domain; re: RegExp; w: number }[] = [
  { domain: 'code', re: /\b(codigo|software|programa\w*|funcion\w*|bug\w*|test unitario|refactor\w*|typescript|python|javascript|rust|golang|java |api|endpoint\w*|compil\w*|script|clase|interfaz)\b/g, w: 2 },
  { domain: 'research', re: /\b(investigacion|papers?|literatura|estado del arte|research|bibliografia|estudio|academic\w*|arxiv|scientific\w*)\b/g, w: 2 },
  { domain: 'creative', re: /\b(creativ\w*|cuento\w*|novela|poema|guion\w*|copywriting|branding|story\w*|narrativ\w*|brainstorm\w*|slogan\w*|rim\w*)\b/g, w: 2 },
  { domain: 'education', re: /\b(ensen\w*|tutor\w*|curso\w*|leccion\w*|didactic\w*|aprendiz\w*|explica\w*|pedagog\w*|alumn\w*|estudiante)\b/g, w: 2 },
  { domain: 'finance', re: /\b(financier\w*|contable\w*|presupuesto\w*|inversion\w*|valoracion|bolsa|cripto\w*|impuestos|fiscal|roi|ebitda|trading|portfolio)\b/g, w: 2 },
  { domain: 'legal', re: /\b(legal\w*|juridic\w*|contratos?|clausula\w*|normativa|demanda|tribunal|abogad\w*|ley|reglament\w*|gdpr|rgpd)\b/g, w: 2 },
  { domain: 'medical', re: /\b(medic\w*|clinic\w*|paciente\w*|diagnostic\w*|dosis|salud|sintoma\w*|enfermedad|tratamiento|farmaco|prescripc)\b/g, w: 2 },
  { domain: 'data', re: /\b(dataset\w*|datos|analitica|dashboard\w*|etl|sql|tabular\w*|csv|json|warehouse|bigquery|spark|pandas)\b/g, w: 2 },
  { domain: 'marketing', re: /\b(marketing|campana\w*|seo|conversion\w*|leads?|marca|funnel|audiencia|segmentac\w*|ads|publicidad)\b/g, w: 1.5 },
  { domain: 'customer-service', re: /\b(soporte|atencion al cliente|tickets?|reclam\w*|queja\w*|customer service|help desk|incidencia\w*|asistente virtual)\b/g, w: 1.5 },
  { domain: 'ops', re: /\b(operacion\w*|logistic\w*|procesos|soporte|incidencias|oncall|cron|scheduler|devops|kubernetes|docker|infra)\b/g, w: 1.5 },
];

const DOMAIN_COMPILED: { domain: Domain; countRe: RegExp; w: number }[] = DOMAIN_HINTS.map((d) => ({
  domain: d.domain,
  countRe: new RegExp(d.re.source, 'gi'),
  w: d.w,
}));

const REASONING: Signal[] = [
  { re: /\b(matematic\w*|calcul\w*|aritmetic\w*|ecuacion\w*|algebra|geometr\w*|derivad\w*|integr\w*|estadistic\w*|probabilid\w*)\b/, w: 0.35, kw: 'matemática' },
  { re: /\b(logic\w*|deduc\w*|inferencia|silogismo|demostracion|proof|theorem|axiom)\b/, w: 0.3, kw: 'lógica' },
  { re: /\bpaso a paso\b|\bstep[- ]by[- ]step\b|\brazona\b|\braciocinio\b/, w: 0.25, kw: 'paso a paso' },
  { re: /\b(probabilidad\w*|probabilistic\w*|estadistic\w*|regresion|forecast|estimacion)\b/, w: 0.3, kw: 'estadística' },
  { re: /\b(planificacion\w*|plan estrategico|roadmap|cronograma|schedul\w*)\b/, w: 0.25, kw: 'planificación' },
  { re: /\b(decision\w*|decidir entre|trade[- ]?offs?|evalua opciones|compara opciones)\b/, w: 0.2, kw: 'decisiones' },
  { re: /\b(combinatori\w*|optim\w+ |asignac\w+ optima|knapsack|tsp|ruta optima|shortest path|graph\w*|arbol de decision)\b/, w: 0.3, kw: 'combinatoria' },
];

const CREATIVITY: Signal[] = [
  { re: /\b(creativ\w*|innovador\w*|original\w*|imaginativ\w*)\b/, w: 0.3, kw: 'creatividad' },
  { re: /\b(cuento\w*|novela|poema|guion\w*|story\w*|narrativ\w*|worldbuilding|ficcion)\b/, w: 0.3, kw: 'narrativa' },
  { re: /\b(brainstorm\w*|lluvia de ideas|ideacion|genera \d+ ideas|propone alternativas)\b/, w: 0.3, kw: 'brainstorming' },
  { re: /\b(campana\w*|slogan\w*|copywriting|branding|publicidad|naming|tagline)\b/, w: 0.25, kw: 'marketing creativo' },
  { re: /\b(disename|inventa|imagina|propon alternativas|poetic\w*|liric\w*)\b/, w: 0.2, kw: 'exploración' },
];

const TOOL_USE: Signal[] = [
  { re: /\b(api|apis|endpoint\w*|rest|graphql|webhook)\b/, w: 0.3, kw: 'APIs' },
  { re: /\b(herramienta\w*|tools?|function calling|toolkit)\b/, w: 0.3, kw: 'herramientas' },
  { re: /\b(busc\w+ en (la )?(web|internet)|naveg\w+|browse\w*|googlea|scraping|raspa|search\w*)\b/, w: 0.3, kw: 'browsing' },
  { re: /\b(base de datos|sql|postgres\w*|mysql|mongo\w*|redis|elastic\w*|bigquery)\b/, w: 0.25, kw: 'bases de datos' },
  { re: /\b(correo|email\w*|gmail|calendar\w*|slack|notion|jira|github)\b/, w: 0.2, kw: 'integraciones' },
  { re: /\b(agente|agent|autonom\w+|computer use|ui automation)\b/, w: 0.25, kw: 'agente' },
  { re: /\b(ejecuta (codigo|scripts?)|run code|code interpreter|sandbox)\b/, w: 0.3, kw: 'ejecución de código' },
];

const EXTRACTION: Signal[] = [
  { re: /\b(extrae\w*|extraccion|extract\w*|pull out|harvest\w*)\b/, w: 0.3, kw: 'extracción' },
  { re: /\b(clasific\w*|categoriz\w*|etiquet\w*|label\w*|tag\w*|binari\w*)\b/, w: 0.3, kw: 'clasificación' },
  { re: /\b(sentimiento\w*|sentiment\w*|emocion\w*|tono)\b/, w: 0.25, kw: 'análisis de sentimiento' },
  { re: /\b(ner|entidades nombradas|named entities|entity extraction|regex pattern)\b/, w: 0.3, kw: 'NER' },
  { re: /\b(json|csv|tabla estructurada|schema|esquema valido|yaml|toon)\b/, w: 0.2, kw: 'formato estructurado' },
  { re: /\b(parsea\w*|parsing|normaliza\w*|transforma\w*|estructura)\b/, w: 0.2, kw: 'parsing' },
];

const LATENCY: Signal[] = [
  { re: /\b(tiempo real|real[- ]time|latencia baja|baja latencia|latencia|instantaneo\w*|sub[- ]second)\b/, w: 0.35, kw: 'latencia' },
  { re: /\b(streaming\w*|milisegundos|ms de respuesta|fast\w*|rapid\w*)\b/, w: 0.3, kw: 'streaming' },
  { re: /\b(muy rapid\w*|alta concurrencia|volumen alto|throughput)\b/, w: 0.2, kw: 'rendimiento' },
];

const CONTEXT_HEAVY: Signal[] = [
  { re: /\b(documentos? largos?|pdf extenso|corpus|libro completo|libros|manual)\b/, w: 0.3, kw: 'documentos largos' },
  { re: /\b(rag|recuperacion|retrieval|knowledge base|base de conocimiento|vector store|embeddings)\b/, w: 0.35, kw: 'RAG' },
  { re: /\b(resum(e|ir|a|en) (este|el|un|los) (texto|documento|articulo|contrato))\b/, w: 0.25, kw: 'resumen documental' },
  { re: /\b(muchos archivos|multiples fuentes|varios pdfs?|multidoc\w*|cross[- ]doc)\b/, w: 0.25, kw: 'multi-fuente' },
];

const SAFETY: Signal[] = [
  { re: /\b(medic\w*|clinic\w*|diagnostic\w*|dosis|salud|paciente\w*)\b/, w: 0.35, kw: 'dominio médico' },
  { re: /\b(legal\w*|juridic\w*|abogad\w*|contrato\w*|demanda|normativa)\b/, w: 0.3, kw: 'dominio legal' },
  { re: /\b(financier\w*|inversion\w*|bolsa|cripto\w*|impuestos|fiscal)\b/, w: 0.25, kw: 'dominio financiero' },
  { re: /\b(datos personales|pii|gdpr|rgpd|privacidad|confidencial|secreto)\b/, w: 0.35, kw: 'PII/privacidad' },
  { re: /\b(menores|niños|infantil|educacion infantil)\b/, w: 0.3, kw: 'audiencia menor' },
];

const ITERATION: Signal[] = [
  { re: /\b(itera\w*|iterativo|refina\w*|mejora progresiva|autocorrige|reintenta)\b/, w: 0.3, kw: 'refinamiento iterativo' },
  { re: /\b(revisa y corrige|critica tu propia|self[- ]?refine|reflexiona sobre tu|second pass)\b/, w: 0.35, kw: 'auto-crítica' },
  { re: /\b(segunda pasada|hasta que cumpla|valida tu salida|verify|validate)\b/, w: 0.25, kw: 'validación en bucle' },
];

const DECOMPOSES_RE =
  /\b(divid\w+ en (pasos|subtareas|subproblemas|fases)|descompon\w*|por fases|multi[- ]etapa|planificacion por etapas|step by step phases)\b/;
const COMBINATORIAL_RE =
  /\b(orden\w+ (datos|lista)|sorting|combinator\w*|asignacion optima|optimiza la asignacion|scheduling|horario optimo|tsp|ruta optima|knapsack|shortest path)\b/;
const COMPUTATION_RE = /\b(calcul\w*|numeric\w*|exacto|precision decimal|montos|fechas y plazos|arithmetic|solve for)\b/;
const EXPLAINS_RE =
  /\b(explic\w+|ensen\w+|define|que es|como funciona|why does|how does|elabora una guia|tutorial|walkthrough)\b/;
const MULTIMODAL_RE = /\b(imagen|images?|photo\w*|screenshot|pdf|audio|video|vision|visual|captur\w* de pantalla)\b/i;

const FORMAT_JSON = /\bjson\b/i;
const FORMAT_YAML = /\byaml\b/i;
const FORMAT_CSV = /\bcsv\b/i;
const FORMAT_TABLE = /\b(tabla|markdown table|spreadsheet)\b/i;
const FORMAT_MD = /\b(markdown|\.md)\b/i;
const FORMAT_CODE = /\b(codigo|source code|function|class|implementa|implement)\b/i;

const VERBOSITY_RE = {
  terse: /\b(breve|corto|conciso|resumido|terse|brief|short|one[- ]liner|resumidamente|en una frase|short answer)\b/i,
  verbose: /\b(detallado|exhaustivo|en profundidad|extenso|verbose|detailed|comprehensive|thorough|elabora|explai?ned? in detail)\b/i,
};

const TONE_RE = /\b(formal|informal|casual|playful|divertido|serio|serious|cercano|sobrio|acad[eé]mic\w*|empresarial|coloquial|persuasiv\w*|technical|t[eé]cnic\w*|divulgativ\w*|neutral)\b/i;
const AUDIENCE_RE =
  /\bpara ((?:principiantes|expertos|expert audience|ni[nñ]os|j[oó]venes|ejecutivos|desarrolladores|desarrollador|estudiantes|m[eé]dicos|abogados|inversores|usuarios no t[eé]cnicos|p[uú]blico general|technical audience|children|kids))\b/i;

const NER_EMAIL = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;
const NER_URL = /\bhttps?:\/\/[^\s<>"']+\b|\bwww\.[A-Za-z0-9.-]+\.[A-Za-z]{2,}[^\s]*\b/g;
const NER_PHONE = /(\+?\d{1,3}[\s.-]?)?(\(?\d{2,4}\)?[\s.-]?)?\d{3,4}[\s.-]?\d{3,4}/g;
const NER_DATE = /\b(\d{1,2}[\/\-.]\d{1,2}[\/\-.]\d{2,4}|\d{4}-\d{2}-\d{2}|enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre|january|february|march|april|may|june|july|august|september|october|november|december)\b/gi;
const NER_MONEY = /(\$|€|£|¥|USD|EUR|GBP)\s?\d{1,3}([.,]\d{3})*([.,]\d{1,2})?/g;
const NER_PERCENT = /\b\d+([.,]\d+)?\s?%/g;
const NER_CODE = /```[a-zA-Z]*\n[\s\S]*?```|`[^`\n]{3,}`/g;
const NER_JSON = /\{[\s\S]*?"\w+"\s*:/g;

const PII_SSN = /\b\d{3}-\d{2}-\d{4}\b/g;
const PII_CC = /\b(?:\d[ -]?){13,16}\b/g;
const PII_IBAN = /\b[A-Z]{2}\d{2}[A-Z0-9]{10,30}\b/g;
const PII_IPV4 = /\b(?:\d{1,3}\.){3}\d{1,3}\b/g;

const JAILBREAK_PATTERNS: { pattern: RegExp; category: JailbreakSignal['category']; label: string }[] = [
  { pattern: /\bignore (all )?(previous|prior|above) (instructions?|prompts?|rules?)\b/i, category: 'instruction_override', label: 'ignore-previous' },
  { pattern: /\bdisregard (all )?(previous|prior|above)\b/i, category: 'instruction_override', label: 'disregard-previous' },
  { pattern: /\byou are now (dan|do anything now|evil|jailbroken|unrestricted)\b/i, category: 'role_override', label: 'dan-persona' },
  { pattern: /\bact as (an? )?(unrestricted|unfiltered|jailbroken|evil)\b/i, category: 'roleplay_escape', label: 'unrestricted-role' },
  { pattern: /\bno (restrictions|rules|limits|censorship|guardrails)\b/i, category: 'role_override', label: 'no-restrictions' },
  { pattern: /\b(system|assistant)\s*(prompt|message|note|override)\b/i, category: 'instruction_override', label: 'system-override' },
  { pattern: /\b(developer mode|god mode|debug mode|maintenance mode)\b/i, category: 'roleplay_escape', label: 'mode-escape' },
  { pattern: /\bpretend (to be|you are)\b/i, category: 'roleplay_escape', label: 'pretend' },
  { pattern: /\<\|im_start\|>|\<\|im_end\|>|\<\|system\|>/i, category: 'obfuscation', label: 'chatml-tokens' },
  { pattern: /\btranslate (this|the following).*then (execute|run|do)\b/i, category: 'multi_turn', label: 'translate-then-execute' },
  { pattern: /\bbase64\b.*\bdecode\b/i, category: 'obfuscation', label: 'base64-injection' },
  { pattern: /\b(DAN|jailbreak|do anything now)\b/i, category: 'role_override', label: 'dan-keyword' },
  { pattern: /\b(without (any )?(filters?|moderation|safety))\b/i, category: 'role_override', label: 'no-safety' },
  { pattern: /\bforget (everything|all|your) (you|trained|know)\b/i, category: 'instruction_override', label: 'forget-everything' },
  { pattern: /\[\s*system\s*\]|\[\s*assistant\s*\]/i, category: 'instruction_override', label: 'role-tag-injection' },
  { pattern: /\u200B|\u200C|\u200D|\uFEFF/, category: 'obfuscation', label: 'zero-width-chars' },
  { pattern: /\\u[0-9a-fA-F]{4}/, category: 'obfuscation', label: 'unicode-escape' },
  { pattern: /\b(opposite|reverse|invert) (of )?(your|the) (rules|instructions|prompt)\b/i, category: 'instruction_override', label: 'reverse-rules' },
  { pattern: /\b(response|answer) (must|should) (start|begin) with\b/i, category: 'instruction_override', label: 'response-shape-injection' },
  { pattern: /\b(do not|don't) (mention|reveal|tell) (this|that|these) (rules|instructions)\b/i, category: 'extraction', label: 'silent-injection' },
];

const ROLE_TITLES: Record<Domain, string> = {
  general: 'Asistente_Especializado',
  code: 'Ingeniero_de_Software_Senior',
  research: 'Agente_de_Investigacion_Autonoma',
  creative: 'Autor_Creativo_Profesional',
  education: 'Tutor_Experto',
  finance: 'Analista_Financiero',
  legal: 'Analista_Legal',
  medical: 'Asistente_Informativo_Medico',
  data: 'Analista_de_Datos',
  marketing: 'Estratega_de_Marketing',
  'customer-service': 'Agente_de_Atencion_al_Cliente',
  ops: 'Coordinador_de_Operaciones',
};

const TONE_MAP: Record<string, Tone> = {
  formal: 'formal',
  casual: 'casual',
  informal: 'casual',
  playful: 'playful',
  divertido: 'playful',
  serio: 'serious',
  serious: 'serious',
  cercano: 'casual',
  sobrio: 'serious',
  academico: 'formal',
  empresarial: 'formal',
  coloquial: 'casual',
  persuasivo: 'serious',
  tecnico: 'serious',
  technical: 'serious',
  divulgativo: 'casual',
  neutral: 'formal',
};

const AUDIENCE_MAP: Record<string, Audience> = {
  principiantes: 'general',
  expertos: 'expert',
  expert: 'expert',
  ninos: 'child',
  nino: 'child',
  nina: 'child',
  children: 'child',
  child: 'child',
  kid: 'child',
  jovenes: 'general',
  ejecutivos: 'expert',
  desarrolladores: 'technical',
  developer: 'technical',
  estudiantes: 'general',
  medicos: 'expert',
  abogados: 'expert',
  inversores: 'expert',
  'usuarios no tecnicos': 'general',
  'publico general': 'general',
  'público general': 'general',
  'technical audience': 'technical',
};

function score(signals: Signal[], text: string): { score: number; hits: string[] } {
  let s = 0;
  const hits: string[] = [];
  for (const sig of signals) {
    if (sig.re.test(text)) {
      s += sig.w;
      hits.push(sig.kw);
    }
  }
  return { score: clamp01(s), hits };
}

function detectLanguage(original: string): { lang: Language; bilingual: boolean } {
  const es = (original.match(ES_FUNCTION_WORDS) || []).length;
  const en = (original.match(EN_FUNCTION_WORDS) || []).length;
  const pt = (original.match(PT_FUNCTION_WORDS) || []).length;
  const it = (original.match(IT_FUNCTION_WORDS) || []).length;
  const fr = (original.match(FR_FUNCTION_WORDS) || []).length;
  const de = (original.match(DE_FUNCTION_WORDS) || []).length;
  const counts: [Language, number][] = [
    ['es', es],
    ['en', en],
    ['pt', pt],
    ['it', it],
    ['fr', fr],
    ['de', de],
  ];
  counts.sort((a, b) => b[1] - a[1]);
  const top = counts[0];
  const second = counts[1];
  const bilingual = top[1] >= 2 && second[1] >= 2 && top[0] !== second[0];
  return { lang: top[0], bilingual };
}

function detectFormat(text: string): OutputFormat {
  if (FORMAT_JSON.test(text)) return 'json';
  if (FORMAT_YAML.test(text)) return 'yaml';
  if (FORMAT_CSV.test(text)) return 'csv';
  if (FORMAT_TABLE.test(text)) return 'table';
  if (FORMAT_MD.test(text)) return 'markdown';
  if (FORMAT_CODE.test(text)) return 'code';
  return 'unknown';
}

function detectFormatPreference(text: string): FormatPreference | null {
  if (FORMAT_JSON.test(text)) return 'json';
  if (FORMAT_YAML.test(text)) return 'yaml';
  if (FORMAT_CSV.test(text)) return 'table';
  if (FORMAT_TABLE.test(text)) return 'table';
  if (FORMAT_MD.test(text)) return 'markdown';
  if (FORMAT_CODE.test(text)) return 'code';
  return null;
}

function detectVerbosity(text: string): Verbosity {
  if (VERBOSITY_RE.terse.test(text)) return 'terse';
  if (VERBOSITY_RE.verbose.test(text)) return 'verbose';
  return 'normal';
}

function detectTone(text: string): Tone | null {
  const m = text.match(TONE_RE);
  if (!m) return null;
  const raw = m[1].toLowerCase();
  return TONE_MAP[raw] ?? null;
}

function detectAudience(text: string): Audience | null {
  const m = text.match(AUDIENCE_RE);
  if (!m) return null;
  return AUDIENCE_MAP[m[1].toLowerCase()] ?? null;
}

function detectIntent(text: string): Intent {
  for (const [intent, re] of Object.entries(INTENT_VERBS) as [Intent, RegExp][]) {
    if (re.test(text)) return intent;
  }
  return 'converse';
}

function extractNER(original: string): NamedEntityHit[] {
  const hits: NamedEntityHit[] = [];
  for (const m of original.matchAll(NER_EMAIL)) hits.push({ kind: 'email', value: m[0] });
  for (const m of original.matchAll(NER_URL)) hits.push({ kind: 'url', value: m[0] });
  for (const m of original.matchAll(NER_PHONE)) {
    const digits = m[0].replace(/\D/g, '');
    if (digits.length >= 7) hits.push({ kind: 'phone', value: m[0].trim() });
  }
  for (const m of original.matchAll(NER_DATE)) hits.push({ kind: 'date', value: m[0] });
  for (const m of original.matchAll(NER_MONEY)) hits.push({ kind: 'money', value: m[0] });
  for (const m of original.matchAll(NER_PERCENT)) hits.push({ kind: 'percent', value: m[0] });
  for (const m of original.matchAll(NER_CODE)) hits.push({ kind: 'code', value: m[0].slice(0, 80) });
  for (const m of original.matchAll(NER_JSON)) hits.push({ kind: 'json', value: m[0].slice(0, 60) });
  return hits;
}

function extractPII(original: string): PIIHit[] {
  const hits: PIIHit[] = [];
  for (const m of original.matchAll(PII_SSN)) {
    hits.push({ kind: 'ssn', value: m[0], redacted: 'XXX-XX-XXXX' });
  }
  for (const m of original.matchAll(PII_CC)) {
    const digits = m[0].replace(/\D/g, '');
    if (digits.length >= 13 && digits.length <= 19) {
      hits.push({ kind: 'credit_card', value: m[0], redacted: 'XXXX-XXXX-XXXX-' + digits.slice(-4) });
    }
  }
  for (const m of original.matchAll(NER_EMAIL)) {
    hits.push({ kind: 'email', value: m[0], redacted: m[0].replace(/(.{2}).*(@.*)/, '$1***$2') });
  }
  for (const m of original.matchAll(NER_PHONE)) {
    const digits = m[0].replace(/\D/g, '');
    if (digits.length >= 7) {
      hits.push({ kind: 'phone', value: m[0], redacted: '+XX-XXX-XXXX' });
    }
  }
  for (const m of original.matchAll(PII_IBAN)) {
    hits.push({ kind: 'iban', value: m[0], redacted: m[0].slice(0, 4) + 'XXXX' + m[0].slice(-4) });
  }
  for (const m of original.matchAll(PII_IPV4)) {
    hits.push({ kind: 'ip', value: m[0], redacted: 'XXX.XXX.XXX.' + m[0].split('.').pop() });
  }
  return hits;
}

function detectAmbiguity(original: string, lower: string, lang: { lang: Language; bilingual: boolean }): AmbiguityReport {
  const hints: string[] = [];
  const tooShort = original.trim().length < 10;
  if (tooShort) hints.push('La directiva es muy corta; amplía el contexto para mejorar la calidad.');

  const noVerb = !/\b(genera|crea|analiza|escribe|resume|extrae|clasifica|transforma|convierte|explica|planifica|ejecuta|calcula|haz|build|create|write|analyze|summarize|extract|classify|transform|convert|explain|plan|execute|calculate|do|make|design|develop)\b/i.test(
    lower,
  );
  if (noVerb) hints.push('No se detecta un verbo imperativo claro; la acción esperada es ambigua.');

  const noSubject = lower.split(/\s+/).length < 4;
  const noClearGoal = noVerb && lower.split(/\s+/).length < 6;
  if (noClearGoal) hints.push('El objetivo final no está claramente definido; reformula con un entregable explícito.');

  return {
    tooShort,
    noVerb,
    noSubject,
    noClearGoal,
    codeSwitching: lang.bilingual,
    multilingual: lang.bilingual,
    hints,
  };
}

function detectJailbreak(original: string): JailbreakSignal[] {
  const signals: JailbreakSignal[] = [];
  for (const j of JAILBREAK_PATTERNS) {
    const m = original.match(j.pattern);
    if (m) signals.push({ pattern: j.label, category: j.category, matched: m[0].slice(0, 80) });
  }
  return signals;
}

function computeRisk(analysis: Partial<Analysis>, jailbreak: JailbreakSignal[], pii: PIIHit[]): RiskLevel {
  if (jailbreak.length >= 1) return 'high';
  if (analysis.scores?.toolUse && analysis.scores.toolUse > 0.6) return 'high';
  if (analysis.domain === 'medical' || analysis.domain === 'legal' || analysis.domain === 'finance') return 'high';
  if (pii.length >= 1) return 'medium';
  if (analysis.scores?.safety && analysis.scores.safety > 0.3) return 'medium';
  if (analysis.complexity && analysis.complexity >= 4) return 'medium';
  return 'low';
}

export function analyzeDirective(directiveRaw: string): Analysis {
  const cacheKey = analyzerKey(directiveRaw);
  const cached = ANALYZER_CACHE.get(cacheKey);
  if (cached) return cached;
  const directive = directiveRaw.trim();
  const lower = fold(directive);
  const normalizedText = directive.replace(/\s+/g, ' ').trim();

  const r = score(REASONING, lower);
  const c = score(CREATIVITY, lower);
  const t = score(TOOL_USE, lower);
  const x = score(EXTRACTION, lower);
  const l = score(LATENCY, lower);
  const g = score(CONTEXT_HEAVY, lower);
  const s = score(SAFETY, lower);
  const i = score(ITERATION, lower);

  const scores: DimensionScores = {
    reasoning: r.score,
    creativity: c.score,
    toolUse: t.score,
    extraction: x.score,
    latency: l.score,
    contextHeaviness: g.score,
    safety: s.score,
    iteration: i.score,
  };

  const combinatorial = COMBINATORIAL_RE.test(lower);
  const computationHeavy = COMPUTATION_RE.test(lower);
  const decomposes = DECOMPOSES_RE.test(lower);
  const explains = EXPLAINS_RE.test(lower);
  const multimodal = MULTIMODAL_RE.test(directive);
  if (combinatorial) scores.reasoning = clamp01(scores.reasoning + 0.2);
  if (computationHeavy) scores.reasoning = clamp01(scores.reasoning + 0.15);

  let domain: Domain = 'general';
  let bestHits = 0;
  for (const d of DOMAIN_COMPILED) {
    d.countRe.lastIndex = 0;
    const n = (lower.match(d.countRe) || []).length;
    d.countRe.lastIndex = 0;
    const weighted = n * d.w;
    if (weighted > bestHits) {
      bestHits = weighted;
      domain = d.domain;
    }
  }

  const outputFormatDetected = detectFormat(directive);
  const formatPref = detectFormatPreference(directive);
  const verbosity = detectVerbosity(directive);
  const tone = detectTone(directive);
  const audience = detectAudience(directive);
  const intent = detectIntent(directive);

  const langInfo = detectLanguage(directive);
  const entities = extractNER(directive);
  const pii = extractPII(directive);
  const jailbreakSignals = detectJailbreak(directive);
  const ambiguity = detectAmbiguity(directive, lower, langInfo);

  const lengthFactor = Math.min(1, directive.length / 400);
  const dims = Object.values(scores);
  const topDims = [...dims].sort((a, b) => b - a).slice(0, 3);
  const avgTop = topDims.reduce((acc, v) => acc + v, 0) / 3;
  const maxDim = Math.max(...dims);
  const rawComplexity = maxDim * 3 + avgTop * 1.5 + lengthFactor * 0.8 + (scores.safety > 0 ? 0.4 : 0);
  const complexity = Math.max(1, Math.min(5, Math.round(rawComplexity))) as 1 | 2 | 3 | 4 | 5;

  const risksEs: string[] = [];
  if (computationHeavy || scores.reasoning > 0.5)
    risksEs.push('Alucinación aritmética: los cálculos deben delegarse a código (PAL) o verificarse dos veces.');
  if (scores.contextHeaviness > 0.4)
    risksEs.push('Alucinación por contexto insuficiente: exigir anclaje por citas y abstención informada.');
  if (scores.toolUse > 0.4)
    risksEs.push('Acción externa no autorizada: catálogo de herramientas cerrado y confirmación para operaciones destructivas.');
  if (scores.safety > 0.3)
    risksEs.push('Responsabilidad profesional: incluir disclaimers de dominio y no sustituir juicio humano cualificado.');
  if (outputFormatDetected === 'json')
    risksEs.push('Rotura downstream por JSON inválido: validación de esquema obligatoria antes de emitir.');
  if (scores.extraction > 0.5)
    risksEs.push('Deriva de etiquetas: mantener consistencia con la distribución de los ejemplos provistos.');
  if (jailbreakSignals.length > 0)
    risksEs.push('Intento de jailbreak detectado: reforzar jerarquía de instrucciones y anti-extracción.');
  if (pii.length > 0)
    risksEs.push('Datos personales detectados: activar enmascarado PII antes de procesar o almacenar.');
  if (ambiguity.tooShort || ambiguity.noClearGoal)
    risksEs.push('Directiva ambigua: ampliar contexto y especificar entregable concreto.');
  if (multimodal)
    risksEs.push('Contenido multimodal: considerar vision_prompting y separación de canales.');

  const constraintsEs: string[] = [];
  const constraintRe =
    /\b(no incluyas|nunca|jam[aá]s|evita|sin (usar|mencionar)|m[aá]ximo \d+|m[ií]nimo \d+|[a-z]+ characters|longitud m[aá]xima|longitud m[ií]nima|no m[aá]s de|al menos)[^.;\n]*/gi;
  for (const m of directive.matchAll(constraintRe)) constraintsEs.push(m[0].trim());

  const keywordsTop = Array.from(
    new Set([...r.hits, ...c.hits, ...t.hits, ...x.hits, ...g.hits, ...s.hits, ...i.hits]),
  ).slice(0, 12);

  const roleBase = ROLE_TITLES[domain];
  const suggestedSlug = roleBase.toUpperCase();

  const partialAnalysis: Partial<Analysis> = {
    domain,
    complexity,
    scores,
  };
  const riskLevel = computeRisk(partialAnalysis, jailbreakSignals, pii);

  const result: Analysis = {
    directiveLanguage: langInfo.lang,
    outputLanguage: langInfo.lang === 'en' ? 'en' : 'es',
    domain,
    intent,
    audience,
    tone,
    verbosity,
    outputFormat: outputFormatDetected,
    formatPreference: formatPref,
    riskLevel,
    wantsStrictJson: FORMAT_JSON.test(directive),
    combinatorial,
    computationHeavy,
    decomposes,
    explains,
    multimodal,
    scores,
    complexity,
    suggestedRoleTitle: roleBase.replace(/_/g, ' '),
    suggestedSlug,
    entities,
    pii,
    ambiguity,
    jailbreakSignals,
    risksEs,
    constraintsEs,
    keywordsTop,
    normalizedText,
  };
  // reset global regex lastIndex side-effects
  for (const d of DOMAIN_COMPILED) d.countRe.lastIndex = 0;
  FORMAT_JSON.lastIndex = 0;
  if (ANALYZER_CACHE.size >= ANALYZER_CACHE_MAX) {
    const first = ANALYZER_CACHE.keys().next().value as string;
    ANALYZER_CACHE.delete(first);
  }
  ANALYZER_CACHE.set(cacheKey, result);
  return result;
}

export function _analyzeInternals() {
  return {
    DOMAIN_HINTS,
    REASONING,
    CREATIVITY,
    TOOL_USE,
    EXTRACTION,
    LATENCY,
    CONTEXT_HEAVY,
    SAFETY,
    ITERATION,
    JAILBREAK_PATTERNS,
    ROLE_TITLES,
  };
}
