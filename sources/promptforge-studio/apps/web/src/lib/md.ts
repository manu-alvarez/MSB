import { marked } from 'marked';
import DOMPurify from 'dompurify';

// The prompt compiler deliberately emits XML-like delimiters. Display every raw
// HTML token as literal text; marked still handles Markdown and fenced code.
marked.setOptions({ gfm: true, breaks: true });
marked.use({renderer:{html({text}){return text.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}}});
export function renderMd(src: string): string {
  const html = marked.parse(src ?? '') as string;
  return DOMPurify.sanitize(html, { USE_PROFILES: { html: true } });
}
