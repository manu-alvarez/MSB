export const VERSION = 'uiep-dive-companion/v1';
export const MAX_INPUT = 2048;

export function parsePlan(raw) {
  if (typeof raw !== 'string' || raw.length > MAX_INPUT || !raw.trim()) throw new Error('El plan debe ser un JSON de hasta 2048 caracteres.');
  let val;
  try { val = JSON.parse(raw); } catch { throw new Error('JSON no válido.'); }
  if (!val || Object.getPrototypeOf(val) !== Object.prototype || val.version !== VERSION) throw new Error('Versión o formato no admitidos.');
  const keys = Object.keys(val).sort().join(',');
  if (val.action === 'inspect' && keys === 'action,version') return { version:VERSION, action:'inspect' };
  if (val.action === 'scroll' && keys === 'action,pixels,version' && Number.isInteger(val.pixels) && Math.abs(val.pixels) >= 1 && Math.abs(val.pixels) <= 1000) return { version:VERSION, action:'scroll', pixels:val.pixels };
  if (val.action === 'gotoHeading' && keys === 'action,text,version' && typeof val.text === 'string') {
    const text = val.text.replace(/\s+/gu,' ').trim();
    if (text.length && text.length <= 160 && !/[\u0000-\u001f\u007f]/u.test(text)) return {version:VERSION,action:'gotoHeading',text};
  }
  throw new Error('Acción o campos no admitidos. Solo inventario, desplazamiento y encabezado.');
}

export function isAllowedPage(raw) {
  try {
    const u = new URL(raw);
    const h = u.hostname.toLowerCase().replace(/\.$/,'');
    if(u.protocol !== 'https:' || u.username || u.password || (u.port && u.port !== '443')) return false;
    if(!h.includes('.') || /^\d+(?:\.\d+){3}$/.test(h) || h.includes(':') || h.startsWith('[')) return false;
    if(/(^|\.)(localhost|local|internal|lan|home|invalid|test|onion|ts\.net|nip\.io|sslip\.io|localtest\.me|lvh\.me)$/i.test(h)) return false;
    return /^([a-z0-9-]+\.)+[a-z0-9-]+$/i.test(h);
  } catch { return false; }
}

export function sameTarget(expected, actual) {
  return !!expected && !!actual && Number.isInteger(expected.id) && expected.id === actual.id && actual.active === true && expected.url === actual.url && isAllowedPage(actual.url);
}

export function describePlan(p) {
  switch (p.action) {
    case 'inspect': return 'Leer hasta 30 encabezados no ocultos y el título de esta página. El resultado se muestra solo aquí.';
    case 'scroll': return 'Desplazar esta página ' + (p.pixels < 0 ? 'hacia arriba' : 'hacia abajo') + ' hasta ' + Math.abs(p.pixels) + ' píxeles.';
    case 'gotoHeading': return 'Ir al encabezado exacto «' + p.text + '», si es único.';
    default: throw new Error('Acción no admitida.');
  }
}

// Self-contained because Chrome serializes this function into the isolated world.
export function executeInPage(expectedUrl, plan) {
  const fail = text => ({ok:false,message:text});
  if (window.top !== window || location.href !== expectedUrl) return fail('El documento cambió. Vuelve a abrir la extensión.');
  const normalize = value => String(value ?? '').replace(/\s+/gu,' ').trim();
  const shown = el => {
    if (!el.getClientRects().length) return false;
    for (let node=el; node; node=node.parentElement) {
      const s=getComputedStyle(node);
      if (node.hidden || node.getAttribute('aria-hidden') === 'true' || s.display === 'none' || s.visibility === 'hidden' || s.visibility === 'collapse' || Number(s.opacity) === 0) return false;
    }
    return true;
  };
  if (!plan || plan.version !== 'uiep-dive-companion/v1') return fail('Plan inválido.');
  const scrollY = () => Math.round(window.scrollY);
  if (plan.action === 'inspect') {
    const headings = [];
    for (const el of document.querySelectorAll('h1,h2,h3,h4,h5,h6,[role="heading"]')) {
      if (!shown(el)) continue;
      const t=normalize(el.innerText);
      if(t) headings.push({level:el.tagName.toLowerCase(),text:t.slice(0,160)});
      if(headings.length===30) break;
    }
    return {ok:true,message:'Encabezados leídos en el documento activo.', title:normalize(document.title).slice(0,160), headings};
  }
  if (plan.action === 'scroll' && Number.isInteger(plan.pixels) && Math.abs(plan.pixels) >= 1 && Math.abs(plan.pixels) <= 1000) {
    const before=scrollY();
    window.scrollBy({top:plan.pixels,left:0,behavior:'instant'});
    const after=scrollY();
    return {ok:true,message:before===after?'El desplazamiento no cambió (límite o página con contenedor propio).':'Desplazamiento aplicado.',before,after};
  }
  if (plan.action === 'gotoHeading' && typeof plan.text === 'string' && plan.text.length <=160 && plan.text.trim()) {
    const matches=Array.from(document.querySelectorAll('h1,h2,h3,h4,h5,h6,[role="heading"]')).filter(el=>shown(el)&& normalize(el.innerText)===plan.text);
    if(matches.length!==1) return fail(matches.length?'Hay más de un encabezado con ese texto. No se ha movido la página.':'No se encontró un encabezado visible exactamente igual.');
    const before=scrollY();
    matches[0].scrollIntoView({block:'start',inline:'nearest',behavior:'instant'});
    return {ok:true,message:'Desplazamiento al encabezado solicitado.',heading:plan.text,before,after:scrollY()};
  }
  return fail('Acción no admitida.');
}
