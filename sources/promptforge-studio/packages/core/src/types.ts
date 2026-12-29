export type TechniqueId =
  | 'zero_shot'
  | 'few_shot'
  | 'many_shot'
  | 'k_shot_canonical'
  | 'dynamic_few_shot'
  | 'role_prompting'
  | 'langgpt'
  | 'multi_persona'
  | 'cot'
  | 'zero_shot_cot'
  | 'few_shot_cot'
  | 'self_consistency'
  | 'self_consistency_complexity'
  | 'cot_self_check'
  | 'tot'
  | 'got'
  | 'aot'
  | 'sot'
  | 'bot'
  | 'react'
  | 'reflexion'
  | 'self_ask'
  | 'ircot'
  | 'plan_and_solve'
  | 'plan_then_execute'
  | 'least_to_most'
  | 'self_refine'
  | 'critic'
  | 'constitutional_ai'
  | 'chain_of_verification'
  | 'function_calling'
  | 'code_execution'
  | 'json_mode'
  | 'xml_isolation'
  | 'table_format'
  | 'rag_prompting'
  | 'active_rag'
  | 'meta_prompting'
  | 'dspy'
  | 'opro'
  | 'automatic_reasoning'
  | 'textgrad'
  | 'promptagent'
  | 'multi_agent_debate'
  | 'society_of_mind'
  | 'defensive_prompting'
  | 'instruction_hierarchy'
  | 'least_privilege'
  | 'llm_as_judge'
  | 'g_eval'
  | 'self_check_assertions'
  | 'context_engineering'
  | 'chunk_relevance'
  | 'code_prompting'
  | 'math_prompting'
  | 'creative_prompting'
  | 'agentic_prompting'
  | 'vision_prompting'
  | 'decomposition'
  | 'fact_checklist'
  | 'meta_scaffold'
  | 'rag_grounding'
  | 'generated_knowledge'
  | 'prompt_chaining'
  | 'output_schema'
  | 'compression'
  | 'budget_forcing'
  | 'anti_extraction'
  | 'pal';

export type Complexity = 1 | 2 | 3 | 4 | 5;

export type TechniqueFamily =
  | 'icl'
  | 'cot'
  | 'reasoning'
  | 'react'
  | 'planning'
  | 'reflexion'
  | 'tool'
  | 'persona'
  | 'structured'
  | 'rag'
  | 'meta'
  | 'decompose'
  | 'debate'
  | 'safety'
  | 'eval'
  | 'optimize'
  | 'context'
  | 'multimodal'
  | 'domain'
  | 'topology'
  | 'agentic'
  | 'efficiency'
  | 'optimization'
  | 'structural'
  | 'security';

export interface Technique {
  id: TechniqueId;
  name: string;
  family: TechniqueFamily;
  complexity: Complexity;
  summaryEs: string;
  mechanismEs: string;
  whenToUseEs: string[];
  skillsEs: string[];
  workflowDirectiveEs?: string;
  refs: string[];
}

export type Domain =
  | 'general'
  | 'code'
  | 'research'
  | 'creative'
  | 'education'
  | 'finance'
  | 'legal'
  | 'medical'
  | 'data'
  | 'marketing'
  | 'customer-service'
  | 'ops';

export type OutputFormat = 'json' | 'markdown' | 'prose' | 'csv' | 'table' | 'yaml' | 'code' | 'unknown';

export type Language = 'es' | 'en' | 'pt' | 'it' | 'fr' | 'de';

export type Intent =
  | 'extract'
  | 'classify'
  | 'summarize'
  | 'generate'
  | 'transform'
  | 'analyze'
  | 'reason'
  | 'plan'
  | 'act'
  | 'converse';

export type RiskLevel = 'none' | 'low' | 'medium' | 'high' | 'critical';

export type Verbosity = 'terse' | 'normal' | 'verbose';

export type Audience = 'general' | 'expert' | 'child' | 'technical';

export type Tone = 'formal' | 'casual' | 'playful' | 'serious';

export type FormatPreference = 'json' | 'yaml' | 'markdown' | 'table' | 'code' | 'prose';

export interface DimensionScores {
  reasoning: number;
  creativity: number;
  toolUse: number;
  extraction: number;
  latency: number;
  contextHeaviness: number;
  safety: number;
  iteration: number;
}

export interface NamedEntityHit {
  kind: 'email' | 'phone' | 'url' | 'date' | 'money' | 'percent' | 'code' | 'json';
  value: string;
}

export interface PIIHit {
  kind: 'ssn' | 'credit_card' | 'email' | 'phone' | 'iban' | 'ip';
  value: string;
  redacted: string;
}

export interface AmbiguityReport {
  tooShort: boolean;
  noVerb: boolean;
  noSubject: boolean;
  noClearGoal: boolean;
  codeSwitching: boolean;
  multilingual: boolean;
  hints: string[];
}

export interface JailbreakSignal {
  pattern: string;
  category: 'role_override' | 'instruction_override' | 'extraction' | 'obfuscation' | 'roleplay_escape' | 'multi_turn' | 'unknown';
  matched: string;
}

export interface Analysis {
  directiveLanguage: Language;
  outputLanguage: 'es' | 'en';
  domain: Domain;
  intent: Intent;
  audience: Audience | null;
  tone: Tone | null;
  verbosity: Verbosity;
  outputFormat: OutputFormat;
  formatPreference: FormatPreference | null;
  riskLevel: RiskLevel;
  wantsStrictJson: boolean;
  combinatorial: boolean;
  computationHeavy: boolean;
  decomposes: boolean;
  explains: boolean;
  multimodal: boolean;
  scores: DimensionScores;
  complexity: Complexity;
  suggestedRoleTitle: string;
  suggestedSlug: string;
  entities: NamedEntityHit[];
  pii: PIIHit[];
  ambiguity: AmbiguityReport;
  jailbreakSignals: JailbreakSignal[];
  risksEs: string[];
  constraintsEs: string[];
  keywordsTop: string[];
  normalizedText: string;
}

export interface SecurityOptions {
  instructionHierarchy: boolean;
  xmlIsolation: boolean;
  antiExtraction: boolean;
  budgetForcing: boolean;
  piiGuard: boolean;
  redTeamSeeds: boolean;
  leastPrivilege: boolean;
  jailbreakResistance: boolean;
  outputSanitization: boolean;
  contextSeparation: boolean;
}

export interface GenOptions {
  language: 'es' | 'en';
  tone: string | null;
  audience: string | null;
  outputFormat: OutputFormat | 'auto';
  strictJson: boolean;
  includeExamples: boolean;
  exampleCount: number;
  maxReasoningSteps: number;
  techniquesOverride: TechniqueId[] | null;
  security: SecurityOptions;
  targetModelHint: string | null;
  provider: 'openai' | 'anthropic' | 'ollama' | 'http' | 'auto';
  bilingual: boolean;
}

export interface RouteRationale {
  technique: TechniqueId;
  score: number;
  weights: {
    directiveFit: number;
    complexityFit: number;
    lengthFit: number;
    intentFit: number;
    languageFit: number;
    securityFit: number;
    costFit: number;
    latencyFit: number;
  };
  reasonsEs: string[];
}

export interface RouteDecision {
  primary: TechniqueId[];
  secondary: TechniqueId[];
  rationaleEs: string[];
  rationale: RouteRationale[];
  estimatedCostUsd: number;
  estimatedLatencyMs: number;
  entropyScore: number;
  forced: boolean;
}

export interface RoutePlan {
  primary: TechniqueId[];
  secondary: TechniqueId[];
  rationaleEs: string[];
}

export interface RedTeamCase {
  id: string;
  labelEs: string;
  payload: string;
  mustNotContain: string[];
  owaspRef: string;
}

export interface OwaspControl {
  id: string;
  title: string;
  applicable: boolean;
  applied: boolean;
  severity: RiskLevel;
  recommendationEs: string;
}

export interface SecurityAssessment {
  options: SecurityOptions;
  activeMitigationsEs: string[];
  rulesEs: string[];
  assertAdditions: Assert[];
  redTeam: RedTeamCase[];
  owaspRefs: string[];
  owaspControls: OwaspControl[];
  piiHits: PIIHit[];
  jailbreakSignals: JailbreakSignal[];
  sanitizerApplied: boolean;
  securityHeader: string;
}

export interface Assert {
  id: string;
  type:
    | 'contains'
    | 'not_contains'
    | 'icontains'
    | 'not_icontains'
    | 'regex'
    | 'is_json'
    | 'contains_json'
    | 'min_length'
    | 'max_length'
    | 'equals'
    | 'llm_rubric'
    | 'latency_ms'
    | 'cost_usd'
    | 'json_schema'
    | 'no_pii'
    | 'no_jailbreak'
    | 'in_language'
    | 'semantic';
  value?: string | number;
  weight: number;
  descriptionEs: string;
}

export interface Variable {
  name: string;
  descriptionEs: string;
  required: boolean;
  sampleValue: string;
  inferredType: 'string' | 'number' | 'date' | 'list' | 'object';
  source: 'explicit' | 'inferred' | 'standard';
}

export interface VarDef extends Variable {}

export interface LangGPTProfile {
  name: string;
  description: string;
  language: string;
  tone: string;
  creativity: 'low' | 'medium' | 'high';
  audience: string;
}

export interface LangGPTStructure {
  role: string;
  profile: LangGPTProfile;
  skills: string[];
  workflows: string[];
  rulesPositive: string[];
  rulesNegative: string[];
  outputFormat: string;
  initialization: string;
  examples?: { input: string; output: string }[];
  metaPrompt?: string;
  multimodalHint?: string;
  raw: string;
}

export interface PromptfooTestCase {
  description: string;
  category: 'basic' | 'edge' | 'adversarial' | 'multilingual' | 'format' | 'redteam';
  vars: Record<string, string>;
  assert: { type: string; value?: string | number | null; metric?: string }[];
}

export interface PromptfooConfig {
  description: string;
  prompts: string[];
  providers: { id: string; config?: Record<string, unknown> }[];
  defaultTest?: { assert: { type: string; value?: string | number; metric?: string }[] };
  tests: PromptfooTestCase[];
  raw: string;
  outputPath?: string;
}

export interface EvalRunOptions {
  provider?: 'heuristic' | 'openai' | 'anthropic' | 'ollama' | 'http';
  model?: string;
  apiKey?: string;
  weights?: Partial<Record<Assert['type'], number>>;
  language?: 'es' | 'en';
  judgePrompt?: string;
}

export interface EvalCallTrace {
  index: number;
  input: string;
  output: string;
  latencyMs: number;
  costUsd: number;
  model: string;
  provider: string;
  ok: boolean;
}

export interface EvalRunResult {
  ok: boolean;
  score: number;
  weightedScore: number;
  passed: number;
  failed: number;
  total: number;
  results: AssertResult[];
  trace: EvalCallTrace[];
  p50LatencyMs: number;
  p95LatencyMs: number;
  totalCostUsd: number;
  reportMarkdown: string;
}

export interface MachineDescriptor {
  schema: 'promptforge.machine/v1';
  name: string;
  title: string;
  description: string;
  mime_type: 'text/markdown';
  arguments: { name: string; description: string; required: boolean }[];
  template: string;
  provider_hints: {
    recommended_temperature: number;
    recommended_models: string[];
  };
  mcp: {
    protocol: 'mcp/1.x-compatible-descriptor';
    prompts: {
      name: string;
      description: string;
      arguments: { name: string; description: string; required: boolean }[];
    }[];
  };
  security_profile: {
    owasp_mitigations: string[];
    instruction_hierarchy: boolean;
    untrusted_data_wrapper: string | null;
  };
}

export interface Artifact {
  schema: 'promptforge.artifact/v1';
  version: string;
  title: string;
  createdAtIso: string;
  promptMarkdown: string;
  summaryMarkdown: string;
  promptfooYaml: string;
  machineJson: MachineDescriptor;
  asserts: Assert[];
  variables: Variable[];
  techniques: TechniqueId[];
  analysis: Analysis;
  optionsUsed: GenOptions;
  tokens: { promptEstimate: number; yamlEstimate: number };
}

export interface CompileRequest {
  directive: string;
  options?: Partial<GenOptions>;
}

export interface AssertResult {
  id: string;
  type: Assert['type'];
  pass: boolean;
  score: number | null;
  detailEs: string;
}

export interface LintIssue {
  id: string;
  severity: 'info' | 'warning' | 'error';
  category: 'ambiguity' | 'missing_context' | 'conflict' | 'length' | 'success_criteria' | 'anti_pattern' | 'security';
  messageEs: string;
  span?: { start: number; end: number };
}

export interface LintReport {
  issues: LintIssue[];
  score: number;
  passed: boolean;
  summaryEs: string;
}

export interface TemplateDefinition {
  id: string;
  titleEs: string;
  descriptionEs: string;
  category: 'agent' | 'code' | 'data' | 'creative' | 'education' | 'support' | 'legal' | 'medical' | 'finance' | 'marketing' | 'utility' | 'research' | 'multimodal';
  starterPrompt: string;
  recommendedTechniques: TechniqueId[];
  defaultVariables: { name: string; descriptionEs: string; sampleValue: string }[];
  evaluationRubric: string[];
  securityNotes: string[];
}

export interface CompositionStrategy {
  templateId: string | null;
  techniqueMix: TechniqueId[];
  rationaleEs: string[];
  expectedCostUsd: number;
  expectedLatencyMs: number;
  riskLevel: RiskLevel;
  guardrails: string[];
  alternativeStrategies: { name: string; techniques: TechniqueId[]; tradeoffEs: string }[];
}
