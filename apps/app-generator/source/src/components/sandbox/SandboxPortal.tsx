import React, { useState, useMemo, useEffect } from 'react';
import { MonitorPlay, Code2, Copy, Check, Download, Play, FileCode } from 'lucide-react';
import { useChatStore } from '../../store/chatStore';
import { useIsMutating } from '@tanstack/react-query';
import { STARTER_HTML, isCompleteHtml, isolatedPreview } from '../../hooks/preview-local.mjs';
import { personalHtml } from '../../hooks/personalAppApi';
import clsx from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: (string | undefined | null | false)[]) {
  return twMerge(clsx(inputs));
}

export const SandboxPortal: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'preview' | 'code'>('preview');
  const [copied, setCopied] = useState(false);
  
  const { messages, mode } = useChatStore();
  const isPending = useIsMutating({mutationKey:['app-generator']}) > 0;
  const [draft,setDraft] = useState('');
  const [runCode,setRunCode] = useState('');
  const [status,setStatus] = useState('');

  // Get the last assistant message that contains HTML
  const generatedCode = useMemo(() => {
    const assistantMessages = messages.filter(m => m.role === 'assistant');
    if (assistantMessages.length === 0) return null;
    for (const msg of [...assistantMessages].reverse()) { const html = personalHtml(msg.content); if (html) return html; }
    return null;
  }, [messages, mode]);

  useEffect(()=>{
    setDraft(generatedCode??'');setRunCode('');setStatus(generatedCode?'Código recibido. Revísalo y ejecuta la vista previa cuando quieras.':'');
    if(generatedCode)setActiveTab('code');
  },[generatedCode,mode]);

  useEffect(()=>{
    const accept=(event:Event)=>{
      if(useChatStore.getState().mode!=='public')return;
      const html=(event as CustomEvent<unknown>).detail;
      if(!isCompleteHtml(html))return;
      setDraft(html);setRunCode('');setActiveTab('code');setStatus('Tablero personalizado desde IA pública; código local validado. Ejecuta la vista previa cuando quieras.');
    };
    window.addEventListener('appgen-starter-draft',accept);
    return()=>window.removeEventListener('appgen-starter-draft',accept);
  },[]);
  const useStarter=()=>{
    setDraft(STARTER_HTML);setRunCode(isolatedPreview(STARTER_HTML));setActiveTab('preview');setStatus('Plantilla local interactiva · sin IA ni cuota.');
  };
  const runPreview=()=>{
    try{setRunCode(isolatedPreview(draft));setActiveTab('preview');setStatus('Vista previa aislada de los servicios del portal; los recursos externos están bloqueados.');}
    catch(e){setStatus(e instanceof Error?e.message:'HTML no válido.');}
  };
  const download=()=>{
    if(!isCompleteHtml(draft)){setStatus('Completa el documento HTML antes de descargar.');return;}
    const url=URL.createObjectURL(new Blob([draft],{type:'text/html;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='app-generada.html';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
  };
  const copyToClipboard=()=>{
    navigator.clipboard.writeText(draft).then(()=>{setCopied(true);setTimeout(()=>setCopied(false),2000);}).catch(()=>setStatus('No se pudo copiar. Puedes descargar el HTML.'));
  };
  return (
    <div className="panel-preview portal-card h-full">
      <div className="portal-card-inner flex flex-col h-full bg-black/40 backdrop-blur-3xl border border-white/5 shadow-2xl">
        
        {/* Sandbox Tabs */}
        <div className="shrink-0 flex items-center flex-wrap gap-2 justify-between px-4 py-3 border-b border-white/5 bg-black/20">
          <div className="flex gap-2 p-1 bg-white/5 rounded-xl border border-white/5">
            <button
              onClick={() => setActiveTab('preview')}
              className={cn(
                "flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-semibold transition-all duration-300",
                activeTab === 'preview' ? "bg-white/10 text-white shadow-md" : "text-slate-400 hover:text-white"
              )}
            >
              <MonitorPlay size={16} /> Sandbox
            </button>
            <button
              onClick={() => setActiveTab('code')}
              className={cn(
                "flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-semibold transition-all duration-300",
                activeTab === 'code' ? "bg-white/10 text-white shadow-md" : "text-slate-400 hover:text-white"
              )}
            >
              <Code2 size={16} /> Editar HTML
            </button>
          </div>
          
          {activeTab === 'code' && draft && (
            <button
              onClick={copyToClipboard}
              className={cn(
                "flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-300 border",
                copied 
                  ? "bg-fuchsia-500 text-white border-fuchsia-400 shadow-[0_0_15px_rgba(244,114,182,0.4)]" 
                  : "bg-white/5 text-slate-300 border-white/10 hover:bg-white/10"
              )}
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
              {copied ? '¡COPIADO!' : 'COPIAR RAW'}
            </button>
          )}
        </div>

        <div className="p-3 flex flex-wrap gap-2 items-center border-b border-white/5 text-xs"><button disabled={isPending} className="bg-white/10 px-3 py-2 rounded-lg text-slate-200" onClick={useStarter}><FileCode size={14} className="inline mr-1"/> Plantilla local</button><button disabled={!draft||isPending} className="bg-fuchsia-600 disabled:opacity-40 px-3 py-2 rounded-lg text-white" onClick={runPreview}><Play size={14} className="inline mr-1"/> Ejecutar vista previa</button><button disabled={!draft} className="bg-white/10 disabled:opacity-40 px-3 py-2 rounded-lg text-white" onClick={download}><Download size={14} className="inline mr-1"/> Descargar HTML</button><p role="status" className="text-slate-300 w-full">{status}</p></div>
        {/* Viewport content */}
        <div className="flex-1 relative overflow-hidden bg-white">
          {!draft && !isPending && (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500 bg-[#030712]">
              <div className="w-24 h-24 border-2 border-dashed border-white/10 rounded-3xl flex items-center justify-center mb-6 bg-white/5">
                <MonitorPlay size={40} className="opacity-30" />
              </div>
              <h2 className="text-2xl font-black text-slate-200 tracking-tight">Sandbox Vacío</h2>
              <p className="mt-2 text-sm">Carga una plantilla local o genera código con tu proveedor elegido.</p>
            </div>
          )}
          
          {!draft && isPending && (
             <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500 bg-[#030712]">
             <div className="w-24 h-24 border border-fuchsia-500/30 rounded-3xl flex items-center justify-center mb-6 bg-fuchsia-500/5 shadow-[0_0_30px_rgba(244,114,182,0.2)]">
               <div className="animate-pulse flex items-center justify-center w-full h-full">
                 <MonitorPlay size={40} className="text-fuchsia-400 opacity-80" />
               </div>
             </div>
             <h2 className="text-xl font-bold text-fuchsia-400 tracking-tight animate-pulse">Sintetizando UI...</h2>
           </div>
          )}

          {activeTab === 'preview' && draft && !runCode && <div className="absolute inset-0 grid place-items-center bg-[#030712] text-slate-300 p-6 text-center">Revisa el HTML y pulsa Ejecutar vista previa.</div>}
          {activeTab === 'preview' && runCode && (
            <iframe
              title="MSBross App Preview Sandbox"
              srcDoc={runCode}
              className="w-full h-full border-none bg-white"
              sandbox="allow-scripts"
            />
          )}

          {activeTab === 'code' && draft && (
            <div className="h-full overflow-y-auto p-5 bg-[#0d1117]">
              <textarea aria-label="Editor de código HTML" value={draft} maxLength={500000} onChange={e=>{setDraft(e.target.value);setStatus('Cambios sin aplicar a la vista previa.');}} spellCheck={false} className="w-full h-full bg-[#0d1117] resize-none p-2 font-mono text-[13px] leading-relaxed text-[#c9d1d9] outline-none"/>
            </div>
          )}
        </div>
        
      </div>
    </div>
  );
};
