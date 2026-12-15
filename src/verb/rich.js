// The note as rich text (HTML in the editor) and as Markdown (6.4), both ways: headings, paragraphs, lists, checklists (8),
// links (9), tables (10), bold, italic, strike and underline.

export const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const attr = (t) => esc(t).replace(/"/g, '&quot;');

// A checklist item (8.0): the Serenity checkbox (16 px, not editable) and the editable text
export const checkItem = (checked, html = '<br>') => `<li data-checked="${checked}"><span class="vn-checkbox" contenteditable="false" role="checkbox" aria-checked="${checked}" aria-label="Done" tabindex="-1"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 6.2 L5.1 8.3 L9.2 4.2"/></svg></span><span class="vn-check-text">${html}</span></li>`;

// A table (10.1): equal columns, the first row a plain row too; wrapped so a wide table scrolls sideways
export const tableHtml = (rows) => `<div class="vn-table-wrap" role="region" aria-label="Table" tabindex="0"><table class="vn-table" style="--cols: ${rows[0]?.length || 3}"><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c || '<br>'}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

// ---------- 12. Attachments: a file card in the note ----------
const FILE_SHAPE = '<svg class="vn-file-shape" width="24" height="32" viewBox="0 0 24 32" aria-hidden="true"><path class="vn-file-paper" d="M0 4C0 1.79 1.79 0 4 0H16L24 8V28C24 30.21 22.21 32 20 32H4C1.79 32 0 30.21 0 28V4Z"/><path class="vn-file-line" d="M4 .5H15.8L23.5 8.2V28C23.5 29.93 21.93 31.5 20 31.5H4C2.07 31.5 .5 29.93 .5 28V4C.5 2.07 2.07 .5 4 .5ZM16 .5V6C16 7.1 16.9 8 18 8H23.5" fill="none"/></svg>';
const SPINNER = '<svg class="vn-file-spinner" width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><circle cx="6" cy="6" r="4.5" fill="none" stroke-width="2"/><path d="M6 1.5A4.5 4.5 0 0 1 10.5 6" fill="none" stroke-width="2" stroke-linecap="round"/></svg>';
const CLOSE = '<svg width="8" height="8" viewBox="0 0 8 8" aria-hidden="true"><path d="M1 1L7 7M7 1L1 7" fill="none" stroke-linecap="round"/></svg>';
export const fileSize = (bytes) => (bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))}KB` : `${(bytes / 1048576).toFixed(1)}MB`);
const TYPE_CLASS = { pdf: 'pdf', doc: 'doc', docx: 'doc', xls: 'sheet', xlsx: 'sheet', csv: 'sheet', ppt: 'slides', pptx: 'slides', png: 'image', jpg: 'image', jpeg: 'image', gif: 'image', webp: 'image' };
// The card (12.1 uploading, 12.2 uploaded): file icon with its type, the name, "TYPE, size", and X (a spinner while it uploads)
export const fileCardHtml = ({ name, ext, size, uploading = false, url = '' }) => {
  const type = (ext || 'file').toUpperCase().slice(0, 4);
  const full = ext ? `${name}.${ext}` : name;
  // Its name for assistive tech is what it shows: name, then type and size
  return `<div class="vn-file${uploading ? ' is-uploading' : ''}" contenteditable="false" role="link" tabindex="0"${uploading ? ' aria-disabled="true" aria-busy="true"' : ''} title="${attr(full)}" data-name="${attr(name)}" data-ext="${attr(ext || '')}" data-size="${size}" data-url="${attr(url)}">`
    + `<span class="vn-file-icon" aria-hidden="true">${FILE_SHAPE}<span class="vn-file-type vn-file-type--${TYPE_CLASS[(ext || '').toLowerCase()] || 'other'}">${esc(type)}</span></span>`
    + `<span class="vn-file-text"><span class="vn-file-name">${esc(name)}</span><span class="vn-file-meta">${esc(type)}, ${fileSize(size)}</span></span>`
    // The corner: a 16 px circle in a 24 px target (WCAG 2.5.8), the spinner while it uploads, then X
    + (uploading
      ? `<span class="vn-file-corner" aria-hidden="true"><span class="vn-file-dot">${SPINNER}</span></span>`
      : `<span class="vn-file-corner vn-file-remove" role="button" tabindex="0" aria-label="Remove ${attr(full)}"><span class="vn-file-dot">${CLOSE}</span></span>`)
    + '</div>';
};

// ---------- 13. Mentions: @Name, a link to a person of the workspace ----------
// The @ tells it apart from the text besides its colour; hover or tap shows the person (13.4)
export const mentionHtml = ({ id, name, by, at }) => `<span class="vn-mention" data-person="${attr(id)}" data-by="${attr(by || '')}" data-at="${attr(at || '')}" contenteditable="false">@${esc(name)}</span>`;

// A link (9.3, 9.5): an address, or a note of the workspace (#note:<id>)
export const linkHtml = (href, text) => `<a href="${attr(href)}" class="vn-link"${href.startsWith('#note:') ? ' data-note="true"' : ' target="_blank" rel="noreferrer"'}>${esc(text)}</a>`;

export function markdownToHtml(md) {
  const inline = (t) => esc(t)
    .replace(/&lt;u&gt;(.*?)&lt;\/u&gt;/g, '<u>$1</u>')
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
    .replace(/~~(.+?)~~/g, '<s>$1</s>')
    .replace(/(^|[^*])\*([^*]+)\*/g, '$1<i>$2</i>')
    .replace(/\[([^\]]+)\]\(#tour\)/g, '<a href="#tour" data-action="tour" class="vn-inline-link">$1</a>')
    .replace(/\[@([^\]]+)\]\(#person:([^)]*)\)/g, (m, name, id) => mentionHtml({ id, name: name.replace(/&amp;/g, '&') }))
    .replace(/\[([^\]]+)\]\(([^)]*)\)/g, (m, text, href) => linkHtml(href.replace(/&amp;/g, '&'), text.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')));
  const out = [];
  let para = [];
  let list = null;
  let table = null;
  const flushPara = () => { if (para.length) { out.push(`<p>${para.map(inline).join('<br>')}</p>`); para = []; } };
  const flushList = () => {
    if (!list) return;
    if (list.tag === 'check') out.push(`<ul class="vn-checklist">${list.items.map((i) => checkItem(i.checked, inline(i.text) || '<br>')).join('')}</ul>`);
    else out.push(`<${list.tag}>${list.items.map((i) => `<li>${inline(i)}</li>`).join('')}</${list.tag}>`);
    list = null;
  };
  const flushTable = () => { if (table) { out.push(tableHtml(table.map((r) => r.map(inline)))); table = null; } };
  const flush = () => { flushPara(); flushList(); flushTable(); };
  md.split('\n').forEach((line) => {
    const h = /^(#{1,6})\s+(.*)$/.exec(line);
    const check = /^[-*]\s+\[( |x|X)\]\s?(.*)$/.exec(line);
    const ul = !check && /^[-*]\s+(.*)$/.exec(line);
    const ol = /^\d+\.\s+(.*)$/.exec(line);
    const row = /^\|(.*)\|\s*$/.exec(line);
    const file = /^\[([^\]]+?)(?:\.([A-Za-z0-9]{1,5}))?\]\(attachment:(\d+)\)\s*$/.exec(line);
    if (!line.trim()) { flush(); return; }
    if (file) { flush(); out.push(fileCardHtml({ name: file[1], ext: file[2] || '', size: Number(file[3]) })); return; }
    if (row) {
      flushPara(); flushList();
      if (/^\|[\s:-]+(\|[\s:-]+)*\|\s*$/.test(line)) return; // the header separator
      (table = table || []).push(row[1].split('|').map((c) => c.trim()));
      return;
    }
    flushTable();
    if (h) { flush(); out.push(`<h${h[1].length}>${inline(h[2])}</h${h[1].length}>`); return; }
    if (check || ul || ol) {
      const tag = check ? 'check' : ul ? 'ul' : 'ol';
      flushPara();
      if (list && list.tag !== tag) flushList();
      if (!list) list = { tag, items: [] };
      list.items.push(check ? { checked: check[1] !== ' ', text: check[2] } : (ul || ol)[1]);
      return;
    }
    flushList();
    para.push(line);
  });
  flush();
  return out.join('') || '<p><br></p>';
}

// A note as HTML for the editor: the first line is its title, a heading or Body
export function noteToHtml(note) {
  if (note.html != null) return note.html;
  if (note.md != null && !note.body?.length) return markdownToHtml(note.md);
  const t = note.heading ? 'h2' : 'p';
  const parts = (p) => (Array.isArray(p)
    ? p.map((x) => (typeof x === 'string' ? esc(x) : `<a href="#tour" data-action="tour" class="vn-inline-link">${esc(x.video)}</a>`)).join('')
    : esc(p).replace(/\n/g, '<br>'));
  return [`<${t}>${esc(note.title)}</${t}>`, ...note.body.map((p) => `<p>${parts(p)}</p>`)].join('');
}

export function htmlToMarkdown(html) {
  const div = document.createElement('div');
  div.innerHTML = html;
  const inline = (node) => Array.from(node.childNodes).map((n) => {
    if (n.nodeType === 3) return n.textContent.replace(/\u200b/g, '');
    if (n.nodeType !== 1 || n.classList.contains('vn-checkbox')) return '';
    const tag = n.nodeName.toLowerCase();
    const inner = inline(n);
    if (tag === 'br') return '\n';
    if (tag === 'b' || tag === 'strong') return `**${inner}**`;
    if (tag === 'i' || tag === 'em') return `*${inner}*`;
    if (tag === 's' || tag === 'strike') return `~~${inner}~~`;
    if (tag === 'u') return `<u>${inner}</u>`;
    if (n.classList.contains('vn-mention')) return `[${inner}](#person:${n.dataset.person})`;
    if (tag === 'a') return `[${inner}](${n.getAttribute('href') || ''})`;
    return inner;
  }).join('');
  const block = (el) => {
    const tag = el.nodeName.toLowerCase();
    if (el.classList?.contains('vn-file')) return `[${el.dataset.name}${el.dataset.ext ? `.${el.dataset.ext}` : ''}](attachment:${el.dataset.size})`;
    const level = /^h([1-6])$/.exec(tag);
    if (level) return `${'#'.repeat(Number(level[1]))} ${inline(el)}`;
    if (el.classList?.contains('vn-checklist')) return Array.from(el.children).map((li) => `- [${li.dataset.checked === 'true' ? 'x' : ' '}] ${inline(li).trim()}`).join('\n');
    if (tag === 'ul') return Array.from(el.children).map((li) => `- ${inline(li)}`).join('\n');
    if (tag === 'ol') return Array.from(el.children).map((li, i) => `${i + 1}. ${inline(li)}`).join('\n');
    if (el.classList?.contains('vn-table-wrap') || tag === 'table') {
      const rows = Array.from(el.querySelectorAll('tr')).map((tr) => `| ${Array.from(tr.children).map((td) => inline(td).replace(/\n/g, ' ').trim()).join(' | ')} |`);
      if (!rows.length) return '';
      const cols = el.querySelector('tr').children.length;
      return [rows[0], `|${' --- |'.repeat(cols)}`, ...rows.slice(1)].join('\n');
    }
    return inline(el);
  };
  return Array.from(div.children).map(block).join('\n\n');
}

// The same note as Markdown (6.4): the note's own Markdown, or one made from its text
export function noteToMarkdown(note) {
  if (note.md != null) return note.md;
  return htmlToMarkdown(noteToHtml(note));
}

// The title of a note written in Markdown: its first line without the syntax
export const markdownTitle = (md) => (md.split('\n').find((l) => l.trim()) || '')
  .replace(/^#{1,6}\s+|^[-*]\s+(\[[ xX]\]\s+)?|^\d+\.\s+/, '').replace(/\*\*|~~|<\/?u>/g, '').trim() || 'Untitled';
