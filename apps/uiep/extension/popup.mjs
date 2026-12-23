import { VERSION, parsePlan, isAllowedPage, sameTarget, describePlan, executeInPage } from './core.mjs';
const $=id=>document.getElementById(id);
const input=$('plan'), confirm=$('confirmation'), result=$('result'), status=$('status');
let pending=null, running=false;
function message(text,error=false){ status.textContent=text;status.classList.toggle('error',error); }
function resetPreview(){pending=null;confirm.hidden=true;}
function putPlan(p){input.value=JSON.stringify({version:VERSION,...p},null,2);resetPreview();message('Plan preparado para revisar.');result.hidden=true; }
function setBusy(next){running=next;for(const id of ['preview','apply','cancel','inspect','up','down'])$(id).disabled=next;input.disabled=next;}
async function currentTab(){const tabs=await chrome.tabs.query({active:true,currentWindow:true});if(tabs.length!==1 || !Number.isInteger(tabs[0].id) || !isAllowedPage(tabs[0].url)) throw new Error('Selecciona una página HTTPS normal, no local ni interna, y abre allí la extensión.');return tabs[0];}
function safePageLabel(raw){const u=new URL(raw);return u.origin + u.pathname + (u.search||u.hash?' (parámetros privados ocultos)':'');}
$('inspect').addEventListener('click',()=>putPlan({action:'inspect'}));
$('up').addEventListener('click',()=>putPlan({action:'scroll',pixels:-500}));
$('down').addEventListener('click',()=>putPlan({action:'scroll',pixels:500}));
input.addEventListener('input',()=>{resetPreview();result.hidden=true;message('Vuelve a preparar para revisar el plan editado.');});
$('cancel').addEventListener('click',()=>{resetPreview();message('Cancelado. No se ejecutó nada.');});
$('preview').addEventListener('click',async()=>{
  if(running)return;setBusy(true);resetPreview();result.hidden=true;
  try{const plan=parsePlan(input.value);const t=await currentTab();pending={plan,target:{id:t.id,url:t.url},raw:input.value};$('target').textContent=safePageLabel(t.url);$('desc').textContent=describePlan(plan);confirm.hidden=false;message('Listo para tu confirmación.');}
  catch(e){message(e instanceof Error?e.message:'No se pudo preparar.',true);}finally{setBusy(false);}
});
$('apply').addEventListener('click',async()=>{
  if(running||!pending)return;const proposal=pending;resetPreview();result.hidden=true;setBusy(true);
  try{
    if(input.value!==proposal.raw)throw new Error('El plan cambió. Prepara otra vez.');
    const page=await currentTab();
    if(!sameTarget(proposal.target,page))throw new Error('Cambió la pestaña o la URL. No se ha hecho nada.');
    const replies=await chrome.scripting.executeScript({target:{tabId:page.id,frameIds:[0]},world:'ISOLATED',func:executeInPage,args:[proposal.target.url,proposal.plan]});
    if(replies.length!==1 || replies[0].frameId!==0 || !replies[0].result) throw new Error('No se pudo confirmar un resultado del documento principal.');
    const reply=replies[0].result;
    message(reply.message,reply.ok!==true);
    result.textContent=JSON.stringify(reply,null,2);result.hidden=false;
  }catch(e){message(e instanceof Error?e.message:'No se pudo ejecutar.',true);}finally{setBusy(false);}
});
putPlan({action:'inspect'});
