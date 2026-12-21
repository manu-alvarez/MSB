/**
 * Browser-safe subset of UIEP P14 sandbox/server.mjs (692962d).
 * Contract validation and scoring of explicitly supplied, captured outputs.
 * No model, network, registry, persistent storage, shell or eval.
 * This is not the native sandbox or a server endpoint.
 */
const MAX_JSON=64*1024, MAX_FIELDS=16, MAX_CASES=100, MAX_TEXT=16*1024, MAX_CONSTRAINTS=8;
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const plain=v=>v!==null&&typeof v==='object'&&!Array.isArray(v)&&(Object.getPrototypeOf(v)===Object.prototype||Object.getPrototypeOf(v)===null);
function bounded(value){
  try{const json=JSON.stringify(value);return typeof json==='string'&&new TextEncoder().encode(json).length<=MAX_JSON;}catch{return false;}
}
const forbidden=new Set(['__proto__','prototype','constructor']);
const fail=(status,error,extra={})=>({status,body:{error,...extra},scope:'browser-contract-fixture'});
/**
 * No arbitrary regular expressions in the browser main thread. A contract
 * with pattern constraints fails closed; use the portable Contract Lab with a
 * bounded independent runner for that check. Shared server rate limits are
 * not simulated by this browser helper.
 */
export function checkApiContract(artifact,invocation){
  if(!bounded(artifact)||!bounded(invocation)||!plain(artifact)||artifact.kind!=='ApiPlatform'||!plain(invocation))return fail(400,'invalid_or_oversize_fixture');
  const endpoints=artifact.spec?.endpoints;
  if(!Array.isArray(endpoints)||endpoints.length>64)return fail(400,'invalid_endpoint_contract');
  const ep=endpoints.find(e=>plain(e)&&e.id===invocation.endpointId);
  if(!ep)return fail(404,'unknown_endpoint');
  if(ep.method!==invocation.method)return fail(405,'method_not_allowed',{expected:ep.method});
  if(ep.agentBinding)return fail(503,'agent_runtime_required');
  if(!plain(invocation.body??{})||!plain(invocation.query??{}))return fail(400,'expected_object');
  const fields=ep.request??[]; if(!Array.isArray(fields)||fields.length>MAX_FIELDS)return fail(400,'invalid_field_contract');
  const errors=[],cleaned=Object.create(null),names=new Set();
  for(const field of fields){
    if(!plain(field)||typeof field.name!=='string'||field.name.length<1||field.name.length>64||forbidden.has(field.name)||names.has(field.name)||!['string','number','boolean','object','array'].includes(field.type))return fail(400,'invalid_field_contract');
    names.add(field.name);
    const constraints=field.constraints??[];
    if(!Array.isArray(constraints)||constraints.length>MAX_CONSTRAINTS)return fail(400,'invalid_constraint_contract');
    for(const c of constraints){
      if(!plain(c)||!['min','max','maxLength','enum','pattern'].includes(c.kind))return fail(400,'unsupported_constraint');
      if(c.kind==='pattern')return fail(422,'pattern_requires_bounded_runner',{path:field.name});
      if(['min','max','maxLength'].includes(c.kind)&&(!Number.isFinite(c.value)||(c.kind==='maxLength'&&(!Number.isInteger(c.value)||c.value<0))))return fail(400,'invalid_constraint_contract');
      if(c.kind==='enum'&&(typeof c.value!=='string'||c.value.length>MAX_TEXT))return fail(400,'invalid_constraint_contract');
    }
    const v=own(invocation.body??{},field.name)?invocation.body[field.name]:undefined;
    if(v===undefined||v===null||v===''){if(field.required!==false)errors.push({path:field.name,msg:'campo requerido ausente'});continue;}
    const valid=(field.type==='string'&&typeof v==='string')||(field.type==='number'&&typeof v==='number'&&Number.isFinite(v))||(field.type==='boolean'&&typeof v==='boolean')||(field.type==='object'&&plain(v))||(field.type==='array'&&Array.isArray(v));
    if(!valid){errors.push({path:field.name,msg:'tipo esperado '+field.type});continue;}
    for(const c of constraints){
      if(c.kind==='min'&&typeof v==='number'&&v<c.value)errors.push({path:field.name,msg:'debe ser ≥ '+c.value});
      if(c.kind==='max'&&typeof v==='number'&&v>c.value)errors.push({path:field.name,msg:'debe ser ≤ '+c.value});
      if(c.kind==='maxLength'&&typeof v==='string'&&v.length>c.value)errors.push({path:field.name,msg:'longitud > '+c.value});
      if(c.kind==='enum'&&typeof v==='string'&&!c.value.split('|').includes(v))errors.push({path:field.name,msg:'valor fuera de enum'});
    }
    cleaned[field.name]=v;
  }
  if(errors.length)return fail(422,'invalid_input',{details:errors});
  return {status:200,body:{endpoint:ep.id,servedBy:'contract',validated:cleaned,echo:invocation.query??{}},scope:'browser-contract-fixture',serverRateLimitEnforced:false,agentExecuted:false};
}
/** Original UIEP lexical scoring, not a semantic/LLM evaluation. */
export function scoreCapturedCase(expected,output){
  if(typeof expected!=='string'||typeof output!=='string'||expected.length>MAX_TEXT||output.length>MAX_TEXT)throw Error('invalid_or_oversize_text');
  const e=expected.toLowerCase().split(/\W+/).filter(w=>w.length>2),o=new Set(output.toLowerCase().split(/\W+/));
  if(!e.length)return {f1:output?1:0,hit:Boolean(output)};
  let tp=0;for(const w of new Set(e))if(o.has(w))tp++;
  const precision=tp/Math.max(1,o.size),recall=tp/e.length;
  return {f1:precision+recall>0?2*precision*recall/(precision+recall):0,hit:recall>=0.5};
}
/**
 * Caller supplies all output evidence. No model is invoked, no native API
 * behavior verdict or agent success is inferred. MRR requires retrieval
 * rankings and is not supported by this helper.
 */
export function scoreCapturedDataset(artifact,outputs){
  const bad=error=>({ok:false,error,scope:'captured-output-lexical',agentExecuted:false});
  if(!bounded(artifact)||!bounded(outputs)||!plain(artifact)||artifact.kind!=='EvaluationDataset'||!plain(outputs))return bad('invalid_or_oversize_fixture');
  const cases=artifact.spec?.cases,thresholds=artifact.spec?.thresholds??{};
  if(!Array.isArray(cases)||!cases.length||cases.length>MAX_CASES||!plain(thresholds))return bad('invalid_or_empty_dataset');
  if(own(thresholds,'mrr'))return bad('mrr_requires_ranked_retrieval');
  const ids=new Set(),results=[];
  for(const c of cases){
    if(!plain(c)||typeof c.id!=='string'||!c.id||forbidden.has(c.id)||ids.has(c.id)||typeof c.expected!=='string')return bad('invalid_case');
    ids.add(c.id);
    if(!own(outputs,c.id)||typeof outputs[c.id]!=='string'||!outputs[c.id].trim())return bad('missing_output_evidence');
    let s;try{s=scoreCapturedCase(c.expected,outputs[c.id]);}catch{return bad('invalid_or_oversize_text');}
    results.push({caseId:c.id,f1:Number(s.f1.toFixed(3)),hit:s.hit});
  }
  if(Object.keys(outputs).length!==ids.size)return bad('unexpected_output_evidence');
  const hits=results.filter(r=>r.hit).length,f1Mean=Number((results.reduce((a,r)=>a+r.f1,0)/results.length).toFixed(3));
  const ratio=Number((hits/results.length).toFixed(3));
  // No overall behavior 'pass': only scores and explicitly supplied threshold comparison.
  const goal=thresholds.recall??1,precisionGoal=thresholds.precision;
  if(typeof goal!=='number'||!Number.isFinite(goal)||goal<0||goal>1||(precisionGoal!==undefined&&(typeof precisionGoal!=='number'||!Number.isFinite(precisionGoal)||precisionGoal<0||precisionGoal>1)))return bad('invalid_threshold');
  return {ok:true,scope:'captured-output-lexical',agentExecuted:false,caseCount:results.length,hits,ratio,f1Mean,lexicalThresholdMet:ratio>=goal&&(precisionGoal===undefined||f1Mean>=precisionGoal),results};
}
