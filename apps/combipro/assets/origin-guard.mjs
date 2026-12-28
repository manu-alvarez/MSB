// Protect static copies whose origin is not allowed by the three existing Workers.
// This guard does not change any provider, data query, calculation or credential.
export const CANONICAL_ORIGIN = 'https://manuelalvarez.dev';
export function canonicalPage(view) {
    return CANONICAL_ORIGIN + '/MSB/apps/combipro/' + (view === 'agenda' ? 'agenda.html' : '');
}
export function allowedOrigin(origin) { return origin === CANONICAL_ORIGIN; }

function showCanonicalLink(view) {
    const main = document.createElement('main');
    main.className = 'shell';
    const panel = document.createElement('article');
    panel.className = 'card';
    panel.setAttribute('role','status');
    const title = document.createElement('h1');
    title.textContent = 'CombiPro · acceso al servicio';
    const note = document.createElement('p');
    note.textContent = 'Esta copia estática no dispone de autorización para consultar los servicios de datos. Para acceder a la aplicación utiliza su dominio oficial. No se ha consultado ningún proveedor ni se han utilizado claves.';
    const link = document.createElement('a');
    link.href = canonicalPage(view);
    link.className = 'btn primary';
    link.textContent = 'Abrir CombiPro en manuelalvarez.dev';
    panel.append(title,note,link);
    main.append(panel);
    document.body.replaceChildren(main);
}

const view = new URL(import.meta.url).searchParams.get('view') === 'agenda' ? 'agenda' : 'main';
if (allowedOrigin(location.origin)) {
    if (view === 'agenda') await import('./agenda.mjs');
    else await import('./generator-ui.mjs?v=20261227-personal');
} else {
    showCanonicalLink(view);
}
