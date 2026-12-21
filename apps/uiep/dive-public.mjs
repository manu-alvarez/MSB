import {DiveWorkspace,DIVE_STEPS,divePreset} from './dive-core.mjs';
const $=id=>document.getElementById(id);const root=$('dive-lab');if(!root)throw Error('Missing Dive workspace');
const workspace=new DiveWorkspace();const make=(tag,text,klass)=>{const e=document.createElement(tag);e.textContent=text;if(klass)e.className=klass;return e;};
const states={idle:'Sin plan',planned:'Plan pendiente de confirmación',confirmed:'Paso listo para ejecutar',running:'Ejecutando paso',completed:'Plan completado · ZIP real preparado',failed:'Ejecución detenida por error',cancelled:'Plan cancelado · salida descartada'};
function preview(){const v=workspace.view,active=['planned','confirmed','running'].includes(v.state);$('dive-type').disabled=active;$('dive-draft').disabled=active;$('dive-preset').disabled=active;$('dive-plan').disabled=active;$('dive-consent').disabled=v.state!=='planned';$('dive-confirm').disabled=v.state!=='planned'||!$('dive-consent').checked;$('dive-step').disabled=v.state!=='confirmed'||v.busy;$('dive-stop').disabled=!active;$('dive-download').disabled=v.state!=='completed';$('dive-trace-save').disabled=!v.trace.length;
 $('dive-status').textContent=states[v.state]??v.state;const list=$('dive-steps');list.replaceChildren();DIVE_STEPS.forEach((s,i)=>{const state=i<v.next?'HECHO':i===v.next&&active?'SIGUIENTE':'PENDIENTE';const li=make('li',`${state} · ${s.label}`,'dive-step');li.append(make('p',s.description,'note'));list.append(li)});
 $('dive-output').textContent=v.files.length?v.files.map(f=>`${f.path}\nSHA-256: ${f.sha256}\n\n${f.content}`).join('\n\n'):v.document?JSON.stringify(v.document,null,2):'Aún no hay artefactos generados.';
 $('dive-trace').textContent=v.trace.length?JSON.stringify(v.trace,null,2):'Sin acciones ejecutadas.';$('dive-digest').textContent=v.zipHash?`ZIP · ${v.zipSize} bytes · SHA-256 ${v.zipHash}`:'';
}
function showPreset(){workspace.reset();$('dive-consent').checked=false;$('dive-draft').value=divePreset($('dive-type').value);preview();}
function invalidate(){workspace.reset();$('dive-consent').checked=false;preview();}
function save(blob,name){const a=make('a','');const url=URL.createObjectURL(blob);a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);}
$('dive-type').onchange=showPreset;$('dive-preset').onclick=showPreset;$('dive-draft').addEventListener('input',invalidate);$('dive-consent').onchange=preview;
$('dive-plan').onclick=()=>{try{workspace.plan($('dive-type').value,$('dive-draft').value);$('dive-consent').checked=false;preview();}catch(e){$('dive-status').textContent=String(e.message??e);}};
$('dive-confirm').onclick=()=>{if(!$('dive-consent').checked)return;try{workspace.confirm();preview();}catch(e){$('dive-status').textContent=String(e.message??e);}};
$('dive-step').onclick=async()=>{try{const step=workspace.step();preview();await step;preview();}catch(e){$('dive-status').textContent=String(e.message??e);}};
$('dive-stop').onclick=()=>{workspace.cancel();$('dive-consent').checked=false;preview();};$('dive-reset').onclick=showPreset;
$('dive-download').onclick=()=>{try{const f=workspace.download();save(f.blob,f.name);preview();}catch(e){$('dive-status').textContent=String(e.message??e);}};
$('dive-trace-save').onclick=()=>save(new Blob([JSON.stringify({format:'uiep-dive-local-trace-v1',state:workspace.view.state,trace:workspace.view.trace},null,2)],{type:'application/json'}),'dive-trace.json');
addEventListener('hashchange',()=>{if(location.hash!=='#/dives'){workspace.cancel();$('dive-consent').checked=false;preview();}});addEventListener('pagehide',()=>workspace.reset());showPreset();
