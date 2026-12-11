import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Button, Menu, MenuItem, MenuTrigger, Popover, Separator } from 'react-aria-components';
import { Icon } from './icons.jsx';
import { LinkBar, LinkDialog } from './LinkTools.jsx';
import { MentionList, PersonCard } from './Mentions.jsx';
import { me, people } from './data.js';
import { checkItem, esc, fileCardHtml, htmlToMarkdown, linkHtml, markdownTitle, markdownToHtml, mentionHtml, noteToHtml, noteToMarkdown, tableHtml } from './rich.js';

export { markdownTitle, markdownToHtml, noteToHtml, noteToMarkdown, htmlToMarkdown };

const cx = (...a) => a.filter(Boolean).join(' ');
const focusRing = ({ isFocusVisible }) => (isFocusVisible ? 'effect-focus-neutral' : '');

// The text styles of the Body menu (7.4), each with its shortcut
export const TEXT_STYLES = [
  { tag: 'h1', label: 'Title', key: 'H1' },
  { tag: 'h2', label: 'Heading', key: 'H2' },
  { tag: 'h3', label: 'Subheading', key: 'H3' },
  { tag: 'h4', label: 'Small Heading', key: 'H4' },
  { tag: 'h5', label: 'Small Subheading', key: 'H5' },
  { tag: 'h6', label: 'Label', key: 'H6' },
  { tag: 'p', label: 'Body', key: 'P' },
];

const highlight = (text) => {
  const lines = text.split('\n');
  return lines.map((line, i) => {
    const syntax = /^#{1,6} /.test(line) || (/^\|/.test(line) && /^\|[-| ]+\|$/.test(lines[i + 1] || ''));
    return <span key={i} className={syntax ? 'vn-md-syntax' : undefined}>{line}{'\n'}</span>;
  });
};

// 6.4: the note as Markdown, editable. A text field over the same text drawn with its syntax colours (headings, a table
// header), so the colours stay while the person types; the rich text follows on every change.
export function MarkdownView({ text, onChange }) {
  return (
    <div className="vn-markdown-edit">
      <pre className="vn-markdown" aria-hidden="true">{highlight(text)}{' '}</pre>
      <textarea className="vn-markdown vn-markdown-input" aria-label="Note in Markdown" spellCheck={false} value={text} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

const FORMATS = [
  ['bold', 'Bold', 'bold'], ['italic', 'Italic', 'italic'], ['underline', 'Underline', 'underline'], ['strike', 'Strikethrough', 'strikeThrough'],
  ['numbered', 'Numbered list', 'insertOrderedList'], ['bullets', 'Bulleted list', 'insertUnorderedList'],
];

function ToolbarButton({ icon, label, active, onPress, Tip, forceHover, showTip }) {
  return (
    <Tip label={label} placement="top" defaultOpen={showTip}>
      <Button
        aria-label={label}
        aria-pressed={active}
        onPress={onPress}
        className={(s) => cx('vn-icon-button', 'vn-icon-button--32', active && 'is-active', forceHover && 'is-hovered', 'motion-feedback-hover', focusRing(s))}
      >
        <Icon name={icon} />
      </Button>
    </Tip>
  );
}

// Places the caret (collapsed) at the start or end of a node, or selects all of it
function place(node, where = 'end') {
  const r = document.createRange();
  r.selectNodeContents(node);
  if (where !== 'all') r.collapse(where === 'start');
  const sel = window.getSelection();
  sel.removeAllRanges();
  sel.addRange(r);
  return r;
}
// The caret as a number of characters from the start of the note, and back: the undo history keeps it with each state
const caretOffset = (root) => {
  const sel = window.getSelection();
  if (!sel.rangeCount || !root.contains(sel.anchorNode)) return null;
  const r = document.createRange();
  r.selectNodeContents(root);
  r.setEnd(sel.getRangeAt(0).endContainer, sel.getRangeAt(0).endOffset);
  return r.toString().length;
};
const placeAtOffset = (root, offset) => {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let left = offset ?? Infinity;
  let last = null;
  while (walker.nextNode()) {
    last = walker.currentNode;
    if (left <= last.textContent.length) {
      const r = document.createRange(); r.setStart(last, left); r.collapse(true);
      const sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(r);
      return r;
    }
    left -= last.textContent.length;
  }
  return place(last ? last.parentNode : root, 'end');
};
const blockOf = (root, node) => {
  let n = node && node.nodeType === 3 ? node.parentNode : node;
  while (n && n.parentNode !== root && n !== root) n = n.parentNode;
  return n && n !== root ? n : null;
};

const ROW_ACTIONS = [
  { id: 'row-above', label: 'Add row above', icon: 'arrow-up' },
  { id: 'row-below', label: 'Add row below', icon: 'arrow-down' },
  { id: 'row-delete', label: 'Delete row', icon: 'trash', danger: true },
];
const COL_ACTIONS = [
  { id: 'col-before', label: 'Add column before', icon: 'arrow-left' },
  { id: 'col-after', label: 'Add column after', icon: 'arrow-right' },
  { id: 'col-delete', label: 'Delete column', icon: 'trash', danger: true },
];

/* The handles of the active cell (10.2): ⋮ left of its row, ••• above its column. A handle selects its row or column
   (a 2 px outline) and opens its menu 4 px below (10.3, 10.4). */
function TableHandles({ wrapRef, cell, onAction, initialMenu }) {
  const [box, setBox] = useState(null);
  const [menu, setMenu] = useState(initialMenu || null);
  useLayoutEffect(() => {
    if (!cell || !wrapRef.current) { setBox(null); return undefined; }
    const measure = () => {
      const w = wrapRef.current.getBoundingClientRect();
      const table = cell.closest('table');
      const scroller = cell.closest('.vn-table-wrap');
      const t = table.getBoundingClientRect();
      const s = scroller.getBoundingClientRect();
      const row = cell.parentElement.getBoundingClientRect();
      const c = cell.getBoundingClientRect();
      const colCells = Array.from(table.rows).map((r) => r.cells[cell.cellIndex]).filter(Boolean);
      const colBottom = colCells[colCells.length - 1].getBoundingClientRect().bottom;
      setBox({
        row: { left: s.left - w.left - 18, top: row.top - w.top + (row.height - 24) / 2 },
        col: { left: c.left - w.left + (c.width - 24) / 2, top: t.top - w.top - 18 },
        rowRect: { left: Math.max(t.left, s.left) - w.left, top: row.top - w.top, width: Math.min(t.right, s.right) - Math.max(t.left, s.left), height: row.height },
        colRect: { left: c.left - w.left, top: t.top - w.top, width: c.width, height: colBottom - t.top },
        colVisible: c.right > s.left && c.left < s.right,
      });
    };
    measure();
    const scroller = cell.closest('.vn-table-wrap');
    scroller?.addEventListener('scroll', measure);
    window.addEventListener('resize', measure);
    return () => { scroller?.removeEventListener('scroll', measure); window.removeEventListener('resize', measure); };
  }, [cell, wrapRef]);
  if (!box) return null;
  const handle = (kind, items, pos, icon, label) => (
    <MenuTrigger isOpen={menu === kind} onOpenChange={(o) => setMenu(o ? kind : null)}>
      <Button
        aria-label={label}
        className={(s) => cx('vn-table-handle', `vn-table-handle--${kind}`, menu === kind && 'is-active', focusRing(s))}
        style={{ left: pos.left, top: pos.top }}
      >
        <Icon name={icon} />
      </Button>
      <Popover placement="bottom start" offset={4} className="vn-menu-popover vn-menu-popover--icons vn-menu-popover--table motion-enter-pop motion-exit-pop">
        <Menu aria-label={label} autoFocus="first" className="vn-menu" onAction={(id) => onAction(id)}>
          {items.map((a, i) => (
            <React.Fragment key={a.id}>
              {i === 2 && <Separator className="vn-menu-separator" />}
              <MenuItem id={a.id} textValue={a.label} className={(s) => cx('vn-menu-item', 'vn-menu-item--icon', a.danger && 'is-danger', focusRing(s))}>
                <Icon name={a.icon} />
                <span className="vn-menu-item-label">{a.label}</span>
              </MenuItem>
            </React.Fragment>
          ))}
        </Menu>
      </Popover>
    </MenuTrigger>
  );
  return (
    <>
      {menu === 'row' && <span className="vn-table-selection" style={box.rowRect} aria-hidden="true" />}
      {menu === 'col' && <span className="vn-table-selection" style={box.colRect} aria-hidden="true" />}
      {handle('row', ROW_ACTIONS, box.row, 'more-vertical', 'Row actions')}
      {box.colVisible && handle('col', COL_ACTIONS, box.col, 'more', 'Column actions')}
    </>
  );
}

/* The note editor (7 to 10): rich text, the first line is the title, the text toolbar at the bottom.
   8: "[ ] " or "[x] " at the start of a line makes a checklist item; Enter adds the next, Enter on an empty one ends it.
   9: Link opens Add link; a click on a link shows its bar; Cmd+click opens it.
   10: Table inserts a 3 × 3 table; the active cell shows the row and column handles; Tab moves, Tab or Return in the last
   cell adds a row.
   select: 'first' | 'start' | 'end' | { text } (selects that text) | { cell: [row, col] } | { link: index } */
// The top of the line a range sits on and the line's height: the people list and the person card open 4 px below it
const lineBox = (rect, el) => {
  const lh = parseFloat(getComputedStyle(el).lineHeight) || rect.height;
  const top = rect.top - (lh - rect.height) / 2;
  return { top, bottom: top + lh };
};
// A small PDF to open from the sample card (12.2): a real file needs the person's own upload
const samplePdfUrl = (title) => {
  const text = `BT /F1 18 Tf 72 720 Td (${title.replace(/[()\\]/g, '')}) Tj ET`;
  const pdf = `%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 612 792]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>endobj\n4 0 obj<</Length ${text.length}>>stream\n${text}\nendstream endobj\n5 0 obj<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF`;
  return URL.createObjectURL(new Blob([pdf], { type: 'application/pdf' }));
};

export function Editor({ note, noteId, onChange, onTour, onOpenNote, notesIndex, select, styleMenuOpen, initial = {}, isMobile, Tip }) {
  const ref = useRef(null);
  const wrapRef = useRef(null);
  const range = useRef(null);
  const pending = useRef(null);
  const [state, setState] = useState({ block: 'p' });
  const [cell, setCell] = useState(null);
  const [linkBar, setLinkBar] = useState(null); // the <a> whose bar is open
  const [linkDialog, setLinkDialog] = useState(null); // { mode, initial, anchor }
  const [mention, setMention] = useState(null); // 13.1: { box, query, items, active }
  const [card, setCard] = useState(null); // 13.4: { box, person, by, at }
  const cardTimer = useRef(null);
  const fileRef = useRef(null);
  const mentionRef = useRef(null);
  const dismissed = useRef(null); // the @ that Esc closed: its list stays closed until a new @
  mentionRef.current = mention;
  // Undo and redo (Cmd+Z, Cmd+Shift+Z, Ctrl+Y): every change of the note, typing merged into one step per pause
  const history = useRef({ stack: [], i: -1, at: 0 });

  const record = (el) => {
    const h = history.current;
    const html = el.innerHTML;
    if (h.stack[h.i]?.html === html) return;
    const now = Date.now();
    const entry = { html, caret: caretOffset(el), typing: !!h.typing };
    const merge = h.typing && h.stack[h.i]?.typing && now - h.at < 800;
    h.stack = h.stack.slice(0, h.i + 1);
    if (merge) h.stack[h.i] = entry; else { h.stack.push(entry); h.i += 1; }
    h.at = now;
    h.typing = false;
  };
  const step = (dir) => {
    const el = ref.current;
    const h = history.current;
    const j = h.i + dir;
    if (j < 0 || j >= h.stack.length) return;
    h.i = j;
    h.typing = false;
    el.innerHTML = h.stack[j].html;
    el.focus({ preventScroll: true });
    range.current = placeAtOffset(el, h.stack[j].caret);
    setCell(null); setLinkBar(null);
    const first = el.firstElementChild;
    const title = (first?.querySelector?.('.vn-check-text')?.textContent ?? first?.textContent ?? '').trim();
    onChange({ html: el.innerHTML, title: title || 'Untitled', md: undefined });
    document.dispatchEvent(new Event('selectionchange'));
  };

  const save = () => {
    const el = ref.current;
    if (!el) return;
    record(el);
    const first = el.firstElementChild;
    const title = (first?.querySelector?.('.vn-check-text')?.textContent ?? first?.textContent ?? el.textContent ?? '').trim();
    onChange({ html: el.innerHTML, title: title || 'Untitled', md: undefined });
  };

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.innerHTML = noteToHtml(note) || '<p><br></p>';
    history.current = { stack: [{ html: el.innerHTML, caret: null }], i: 0, at: 0 };
    if (select) el.focus({ preventScroll: true });
    let r;
    const first = el.firstElementChild || el;
    if (!select) r = null;
    else if (select === 'first') r = place(first, 'all');
    else if (select === 'start') r = place(first, 'start');
    else if (select === 'end') r = place(el, 'end');
    else if (select.text || select.caret) {
      const needle = select.text || select.caret;
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const i = walker.currentNode.textContent.indexOf(needle);
        if (i >= 0) {
          r = document.createRange();
          r.setStart(walker.currentNode, select.caret ? i + needle.length : i);
          r.setEnd(walker.currentNode, i + needle.length);
          const sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(r);
          break;
        }
      }
    } else if (select.cell) {
      const td = el.querySelectorAll('table')[0]?.rows[select.cell[0]]?.cells[select.cell[1]];
      if (td) { r = place(td, 'end'); setCell(td); }
    } else if (select.checkEnd) {
      const items = el.querySelectorAll('.vn-checklist li .vn-check-text');
      if (items.length) r = place(items[items.length - 1], 'end');
    }
    if (r) range.current = r.cloneRange();
    if (select?.link != null) {
      const a = el.querySelectorAll('a.vn-link')[select.link];
      if (a) setLinkBar(a);
    }
    if (initial.mention) requestAnimationFrame(() => detectMention());
    if (initial.personCard != null) {
      const a = el.querySelectorAll('.vn-mention')[initial.personCard];
      if (a) requestAnimationFrame(() => showCard(a));
    }
    if (initial.linkDialog) setLinkDialog({ mode: initial.linkDialog, initial: initial.linkValue || '', anchor: initial.linkDialog === 'edit' ? el.querySelector('a.vn-link') : null });
    // 8.1: the pointer over a checkbox; gone as soon as the real pointer moves
    if (initial.hoverCheck != null) {
      const box = el.querySelectorAll('.vn-checkbox')[initial.hoverCheck];
      if (box) {
        box.classList.add('is-hovered');
        el.addEventListener('pointermove', () => box.classList.remove('is-hovered'), { once: true });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [noteId]);

  // Cmd+Z / Cmd+Shift+Z / Ctrl+Y anywhere in the note (its text, the toolbar, a table handle), not in other fields
  const stepRef = useRef(null);
  stepRef.current = step;
  useEffect(() => {
    const onKey = (e) => {
      if (!(e.metaKey || e.ctrlKey) || e.altKey) return;
      const k = e.key.toLowerCase();
      if (k !== 'z' && k !== 'y') return;
      const t = e.target;
      const inNote = wrapRef.current?.contains(t) || t.closest?.('.vn-editor-toolbar') || t === document.body;
      if (!inNote) return;
      e.preventDefault();
      stepRef.current(k === 'y' || e.shiftKey ? 1 : -1);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  // The toolbar follows the selection: the style of the line, which formats are on, and the active table cell
  useEffect(() => {
    const read = () => {
      const sel = window.getSelection();
      if (!sel.rangeCount || !ref.current?.contains(sel.anchorNode)) return;
      range.current = sel.getRangeAt(0).cloneRange();
      const b = blockOf(ref.current, sel.anchorNode);
      const tag = b ? b.nodeName.toLowerCase() : 'p';
      const node = sel.anchorNode.nodeType === 3 ? sel.anchorNode.parentNode : sel.anchorNode;
      setCell(node?.closest?.('td') || null);
      detectMention();
      setHasSelection(!sel.isCollapsed);
      const q = (c) => { try { return document.queryCommandState(c); } catch { return false; } };
      setState({
        block: /^h[1-6]$/.test(tag) ? tag : 'p',
        bold: q('bold'), italic: q('italic'), underline: q('underline'), strikeThrough: q('strikeThrough'),
        insertOrderedList: q('insertOrderedList'), insertUnorderedList: q('insertUnorderedList'),
      });
    };
    document.addEventListener('selectionchange', read);
    read();
    return () => document.removeEventListener('selectionchange', read);
  }, []);

  const [hasSelection, setHasSelection] = useState(false);

  // ---------- 13. Mentions ----------
  // "@" plus what follows it before the caret opens the people list, filtered by it (13.1)
  function detectMention() {
    const el = ref.current;
    const sel = window.getSelection();
    if (!el || !sel.rangeCount || !sel.isCollapsed) { if (mentionRef.current) setMention(null); return; }
    let node = sel.anchorNode;
    let offset = sel.anchorOffset;
    // A caret placed on an element (the end of the note) sits after its last text
    if (node.nodeType === 1 && el.contains(node)) {
      let n = node.childNodes[offset - 1];
      while (n && n.nodeType === 1 && n.lastChild) n = n.lastChild;
      if (n && n.nodeType === 3) { node = n; offset = n.textContent.length; }
    }
    if (node.nodeType !== 3 || !el.contains(node) || node.parentNode.closest('.vn-mention, td a')) { if (mentionRef.current) setMention(null); return; }
    const before = node.textContent.slice(0, offset);
    const m = /(?:^|[\s\u00a0(])@([A-Za-z]*(?: [A-Za-z]*)?)$/.exec(before);
    if (!m) { if (mentionRef.current) setMention(null); return; }
    const query = m[1].toLowerCase();
    const items = people.filter((p) => !query || p.name.toLowerCase().startsWith(query) || p.name.toLowerCase().split(' ').some((w) => w.startsWith(query)));
    if (!items.length) { if (mentionRef.current) setMention(null); return; }
    const at = before.length - m[1].length - 1;
    if (dismissed.current && dismissed.current.node === node && dismissed.current.at === at) { if (mentionRef.current) setMention(null); return; }
    const r = document.createRange();
    r.setStart(node, at); r.setEnd(node, at + 1);
    const rect = r.getBoundingClientRect();
    const wrap = wrapRef.current.getBoundingClientRect();
    const line = lineBox(rect, node.parentNode);
    const prev = mentionRef.current;
    setMention({
      node, at, end: offset, query, items,
      // No row is highlighted until the arrow keys or the pointer pick one (13.1); Enter then takes the first
      active: prev && prev.query === query ? Math.min(prev.active, items.length - 1) : -1,
      // From the @, kept inside the note on a narrow screen
      box: { left: Math.max(0, Math.min(rect.left - wrap.left, wrap.width - 198)), top: line.bottom - wrap.top + 4 },
    });
  }
  // While the list is open the typed "@name" shows in the link colour (13.1), drawn with a CSS highlight
  useEffect(() => {
    const reg = typeof CSS !== 'undefined' && CSS.highlights;
    if (!reg) return undefined;
    if (!mention || !mention.node.isConnected) { reg.delete('vn-mention-query'); return undefined; }
    const r = document.createRange();
    r.setStart(mention.node, mention.at);
    r.setEnd(mention.node, Math.min(mention.end, mention.node.textContent.length));
    reg.set('vn-mention-query', new Highlight(r)); // eslint-disable-line no-undef
    return () => reg.delete('vn-mention-query');
  }, [mention]);

  const pickMention = (person) => {
    const m = mentionRef.current;
    const el = ref.current;
    if (!m) return;
    el.focus({ preventScroll: true });
    const r = document.createRange();
    r.setStart(m.node, m.at);
    r.setEnd(m.node, Math.min(m.end, m.node.textContent.length));
    r.deleteContents();
    const tmp = document.createElement('span');
    tmp.innerHTML = mentionHtml({ id: person.id, name: person.name, by: me.name, at: new Date().toISOString() });
    const a = tmp.firstChild;
    const after = document.createTextNode('\u200b');
    r.insertNode(after);
    r.insertNode(a);
    // The caret sits right after the name (13.3)
    const c = document.createRange(); c.setStart(after, 1); c.collapse(true);
    const sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(c);
    range.current = c;
    setMention(null);
    save();
  };
  const mentionKey = (e) => {
    const m = mentionRef.current;
    if (!m) return false;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const n = m.items.length;
      const from = m.active < 0 ? (e.key === 'ArrowDown' ? -1 : 0) : m.active;
      setMention({ ...m, active: (from + (e.key === 'ArrowDown' ? 1 : -1) + n) % n });
      return true;
    }
    if (e.key === 'Enter' || e.key === 'Tab') { e.preventDefault(); pickMention(m.items[Math.max(0, m.active)]); return true; }
    if (e.key === 'Escape') { e.preventDefault(); dismissed.current = { node: m.node, at: m.at }; setMention(null); return true; }
    return false;
  };
  // The person card: hover on desktop, tap on touch (13.4)
  const showCard = (a) => {
    clearTimeout(cardTimer.current);
    const person = people.find((p) => p.id === a.dataset.person);
    if (!person) return;
    const rect = a.getClientRects()[0] || a.getBoundingClientRect();
    const wrap = wrapRef.current.getBoundingClientRect();
    const line = lineBox(rect, a.parentNode);
    setCard({ a, person, by: a.dataset.by, at: a.dataset.at, box: { left: Math.max(0, Math.min(rect.left - wrap.left, wrap.width - 320)), top: line.bottom - wrap.top + 4 } });
  };
  const hideCard = (delay = 150) => { clearTimeout(cardTimer.current); cardTimer.current = setTimeout(() => setCard(null), delay); };

  // A tap or click anywhere else closes the person card
  useEffect(() => {
    if (!card) return undefined;
    const close = (e) => { if (!e.target.closest?.('.vn-person-card, .vn-mention')) setCard(null); };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, [card]);

  // ---------- 12. Attachments ----------
  // The paperclip (12.0): with text selected it adds a link (9.1), otherwise it opens the file picker
  const attachOrLink = () => {
    const r = range.current;
    if (r && !r.collapsed && ref.current.contains(r.commonAncestorContainer)) { openLinkDialog(); return; }
    fileRef.current?.click();
  };
  const finishUpload = (el) => {
    const tmp = document.createElement('div');
    tmp.innerHTML = fileCardHtml({ name: el.dataset.name, ext: el.dataset.ext, size: Number(el.dataset.size), url: el.dataset.url });
    el.replaceWith(tmp.firstChild);
    save();
  };
  // The card goes where the cursor was, uploads (12.1), then shows the file (12.2); the cursor moves under it
  const attachFile = (file) => {
    if (!file) return;
    restore();
    const el = ref.current;
    const sel = window.getSelection();
    const b = blockOf(el, sel.anchorNode);
    const dot = file.name.lastIndexOf('.');
    const name = dot > 0 ? file.name.slice(0, dot) : file.name;
    const ext = dot > 0 ? file.name.slice(dot + 1) : '';
    const tmp = document.createElement('div');
    tmp.innerHTML = fileCardHtml({ name, ext, size: file.size, uploading: true, url: URL.createObjectURL(file) });
    const cardEl = tmp.firstChild;
    const empty = b && !b.textContent.replace(/\u200b/g, '').trim() && b.nodeName === 'P';
    if (empty) b.before(cardEl); else if (b) b.after(cardEl); else el.append(cardEl);
    let next = cardEl.nextElementSibling;
    if (!next) { next = document.createElement('p'); next.innerHTML = '<br>'; cardEl.after(next); }
    range.current = place(next, 'start');
    save();
    setTimeout(() => { if (cardEl.isConnected) finishUpload(cardEl); }, 1400);
  };
  const removeFile = (cardEl) => {
    const next = cardEl.nextElementSibling;
    cardEl.remove();
    ref.current.focus({ preventScroll: true });
    if (next) range.current = place(next, 'start');
    save();
  };
  const openFile = (cardEl) => {
    if (cardEl.classList.contains('is-uploading')) return;
    let url = cardEl.dataset.url;
    if (!url) { url = samplePdfUrl(cardEl.dataset.name); cardEl.dataset.url = url; }
    window.open(url, '_blank', 'noopener');
    // Back in the note, the cursor waits on the line under the card
    const next = cardEl.nextElementSibling;
    if (next) { ref.current.focus({ preventScroll: true }); range.current = place(next, 'start'); }
  };

  const restore = () => {
    const el = ref.current;
    el.focus({ preventScroll: true });
    if (range.current) { const sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(range.current); }
  };
  // The toolbar takes the focus on press: put the selection back, then run the command
  const run = (command, value) => {
    restore();
    document.execCommand(command, false, value);
    save();
    document.dispatchEvent(new Event('selectionchange'));
  };

  // ---------- 8. Checklists and the Markdown shortcuts of a line ----------
  const autoformat = () => {
    const el = ref.current;
    const sel = window.getSelection();
    if (!sel.rangeCount) return false;
    const b = blockOf(el, sel.anchorNode);
    if (!b || b.nodeName !== 'P' || b.closest('td')) return false;
    const text = b.textContent.replace(/ /g, ' ');
    const m = /^\[( |x|X)?\] (.*)$/.exec(text) || /^(#{1,6}) (.*)$/.exec(text) || /^([-*]) (.*)$/.exec(text) || /^(1\.) (.*)$/.exec(text);
    if (!m) return false;
    const rest = esc(m[2] || '') || '<br>';
    let made;
    if (text.startsWith('[')) {
      const checked = (m[1] || ' ').toLowerCase() === 'x';
      const prev = b.previousElementSibling;
      const tmp = document.createElement('ul');
      tmp.innerHTML = checkItem(checked, rest);
      const li = tmp.firstElementChild;
      if (prev?.classList?.contains('vn-checklist')) { prev.appendChild(li); b.remove(); } else { tmp.className = 'vn-checklist'; b.replaceWith(tmp); }
      made = li.querySelector('.vn-check-text');
    } else if (m[1].startsWith('#')) {
      const h = document.createElement(`h${m[1].length}`);
      h.innerHTML = rest; b.replaceWith(h); made = h;
    } else {
      const list = document.createElement(m[1] === '1.' ? 'ol' : 'ul');
      list.innerHTML = `<li>${rest}</li>`; b.replaceWith(list); made = list.firstElementChild;
    }
    range.current = place(made, 'end');
    return true;
  };

  const checklistKey = (e) => {
    const sel = window.getSelection();
    const li = sel.anchorNode && (sel.anchorNode.nodeType === 3 ? sel.anchorNode.parentNode : sel.anchorNode).closest?.('.vn-checklist > li');
    if (!li) return false;
    const text = li.querySelector('.vn-check-text');
    const empty = !text.textContent.replace(/ /g, '').trim();
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      const list = li.parentElement;
      if (empty) {
        // Enter on an empty item ends the list: the line becomes normal text (8.2)
        const p = document.createElement('p'); p.innerHTML = '<br>';
        const after = Array.from(list.children).slice(Array.from(list.children).indexOf(li) + 1);
        li.remove();
        list.after(p);
        if (after.length) { const rest = document.createElement('ul'); rest.className = 'vn-checklist'; after.forEach((x) => rest.appendChild(x)); p.after(rest); }
        if (!list.children.length) list.remove();
        range.current = place(p, 'start');
      } else {
        // Enter adds the next item, unchecked, with what was after the caret
        const r = sel.getRangeAt(0);
        const tail = document.createRange();
        tail.setStart(r.endContainer, r.endOffset);
        tail.setEnd(text, text.childNodes.length);
        const moved = tail.extractContents();
        const tmp = document.createElement('ul');
        tmp.innerHTML = checkItem(false);
        const next = tmp.firstElementChild;
        const nextText = next.querySelector('.vn-check-text');
        if (moved.textContent) { nextText.innerHTML = ''; nextText.appendChild(moved); }
        if (!text.textContent) text.innerHTML = '<br>';
        li.after(next);
        range.current = place(nextText, 'start');
      }
      save();
      return true;
    }
    if (e.key === 'Backspace' && sel.isCollapsed && sel.getRangeAt(0).startOffset === 0 && empty) {
      e.preventDefault();
      const p = document.createElement('p'); p.innerHTML = '<br>';
      const list = li.parentElement;
      if (li === list.firstElementChild) list.before(p); else list.after(p);
      li.remove();
      if (!list.children.length) list.remove();
      range.current = place(p, 'start');
      save();
      return true;
    }
    return false;
  };

  // ---------- 10. Tables ----------
  const insertTable = () => {
    restore();
    const el = ref.current;
    const sel = window.getSelection();
    const b = blockOf(el, sel.anchorNode) || el.lastElementChild;
    const tmp = document.createElement('div');
    tmp.innerHTML = tableHtml([['', '', ''], ['', '', ''], ['', '', '']]) + '<p><br></p>';
    const nodes = Array.from(tmp.children);
    if (b) b.after(...nodes); else el.append(...nodes);
    const td = nodes[0].querySelector('td');
    range.current = place(td, 'start');
    setCell(td);
    save();
  };
  const newRow = (cols) => { const tr = document.createElement('tr'); for (let i = 0; i < cols; i += 1) { const td = document.createElement('td'); td.innerHTML = '<br>'; tr.appendChild(td); } return tr; };
  const tableAction = (id) => {
    if (!cell) return;
    const tr = cell.parentElement;
    const table = cell.closest('table');
    const wrap = cell.closest('.vn-table-wrap');
    const col = cell.cellIndex;
    let target = cell;
    if (id === 'row-above' || id === 'row-below') {
      const row = newRow(tr.cells.length);
      if (id === 'row-above') tr.before(row); else tr.after(row);
      target = row.cells[col];
    }
    if (id === 'row-delete') {
      const next = tr.nextElementSibling || tr.previousElementSibling;
      tr.remove();
      if (!table.rows.length) { const p = wrap.nextElementSibling; wrap.remove(); target = p; } else target = next.cells[Math.min(col, next.cells.length - 1)];
    }
    if (id === 'col-before' || id === 'col-after') {
      Array.from(table.rows).forEach((r) => { const td = document.createElement('td'); td.innerHTML = '<br>'; const ref0 = r.cells[col]; if (id === 'col-before') ref0.before(td); else ref0.after(td); });
      target = tr.cells[id === 'col-before' ? col : col + 1];
    }
    if (id === 'col-delete') {
      Array.from(table.rows).forEach((r) => r.cells[col]?.remove());
      if (!table.rows[0].cells.length) { const p = wrap.nextElementSibling; wrap.remove(); target = p; } else target = tr.cells[Math.min(col, tr.cells.length - 1)];
    }
    ref.current.focus({ preventScroll: true });
    if (target) range.current = place(target, 'end');
    setCell(target?.nodeName === 'TD' ? target : null);
    save();
  };
  const tableKey = (e) => {
    // Esc leaves the table: the caret goes to the line after it, so Tab never traps the keyboard in a table
    if (e.key === 'Escape') {
      const s0 = window.getSelection();
      const n0 = s0.anchorNode && (s0.anchorNode.nodeType === 3 ? s0.anchorNode.parentNode : s0.anchorNode);
      const wrap = n0?.closest?.('.vn-table-wrap');
      if (!wrap) return false;
      e.preventDefault();
      let next = wrap.nextElementSibling;
      if (!next) { next = document.createElement('p'); next.innerHTML = '<br>'; wrap.after(next); }
      range.current = place(next, 'start');
      setCell(null);
      return true;
    }
    // The cell under the caret now (the cell state can be a key press behind)
    const sel = window.getSelection();
    const node = sel.anchorNode && (sel.anchorNode.nodeType === 3 ? sel.anchorNode.parentNode : sel.anchorNode);
    const td = node?.closest?.('td');
    if (!td || !(e.key === 'Tab' || (e.key === 'Enter' && !e.shiftKey))) return false;
    const table = td.closest('table');
    const cells = Array.from(table.querySelectorAll('td'));
    const i = cells.indexOf(td);
    const last = i === cells.length - 1;
    if (e.key === 'Enter' && !last) return false;
    e.preventDefault();
    if (e.shiftKey && e.key === 'Tab') { if (i > 0) { range.current = place(cells[i - 1], 'end'); } return true; }
    if (last) {
      // Tab or Return in the last cell adds a row
      const row = newRow(td.parentElement.cells.length);
      td.parentElement.after(row);
      range.current = place(row.cells[0], 'start');
      save();
    } else range.current = place(cells[i + 1], 'end');
    return true;
  };

  // ---------- 9. Links ----------
  const openLinkDialog = () => { setLinkBar(null); setLinkDialog({ mode: 'add', initial: '' }); };
  // The dialog holds the focus until it has closed: run fn once it is gone (the style menu does the same, 7.4)
  const afterDialog = (fn, tries = 0) => {
    if (document.querySelector('.vn-dialog--link') && tries < 30) { setTimeout(() => afterDialog(fn, tries + 1), 20); return; }
    fn();
  };
  const applyLink = (payload) => {
    const dialog = linkDialog;
    setLinkDialog(null);
    afterDialog(() => insertLink(payload, dialog));
  };
  const insertLink = ({ href, note: target }, dialog) => {
    restore();
    if (dialog?.mode === 'edit' && dialog.anchor) {
      const a = dialog.anchor;
      const h = target ? `#note:${target.id}` : href;
      a.setAttribute('href', h);
      if (h.startsWith('#note:')) { a.dataset.note = 'true'; a.removeAttribute('target'); } else { delete a.dataset.note; a.setAttribute('target', '_blank'); }
      save();
      return;
    }
    const sel = window.getSelection();
    const r = range.current;
    const text = r && !r.collapsed ? r.toString() : (target ? target.title : href.replace(/^https?:\/\//, ''));
    const h = target ? `#note:${target.id}` : href;
    if (r && !r.collapsed) { sel.removeAllRanges(); sel.addRange(r); }
    document.execCommand('insertHTML', false, `${linkHtml(h, text)}`);
    // The cursor sits right after the link (9.3)
    save();
  };
  const removeLink = (a) => {
    const text = document.createTextNode(a.textContent);
    a.replaceWith(text);
    setLinkBar(null);
    setLinkDialog(null);
    ref.current.focus({ preventScroll: true });
    const r = document.createRange(); r.setStartAfter(text); r.collapse(true);
    const sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(r);
    range.current = r;
    save();
  };
  const linkLabel = (a) => {
    if (!a) return '';
    const href = a.getAttribute('href') || '';
    if (href.startsWith('#note:')) return notesIndex.find((n) => n.id === href.slice(6))?.title || a.textContent;
    return href.replace(/^https?:\/\//, '');
  };

  const style = TEXT_STYLES.find((t) => t.tag === state.block) || TEXT_STYLES[6];

  return (
    <>
      <div ref={wrapRef} className="vn-editor-wrap">
        <div
          ref={ref}
          className="vn-editor"
          contentEditable
          suppressContentEditableWarning
          role="textbox"
          aria-multiline="true"
          aria-label="Note"
          spellCheck
          onBeforeInput={() => { history.current.typing = true; }}
          onBlur={() => setMention(null)}
          onPointerOver={(e) => { const a = e.target.closest?.('.vn-mention'); if (a && e.pointerType === 'mouse') { clearTimeout(cardTimer.current); cardTimer.current = setTimeout(() => showCard(a), 200); } }}
          onPointerOut={(e) => { if (e.target.closest?.('.vn-mention') && e.pointerType === 'mouse') hideCard(); }}
          aria-controls={mention ? 'vn-mention-list' : undefined}
          aria-activedescendant={mention && (initial.mentionHover ?? mention.active) >= 0 ? `vn-mention-list-${initial.mentionHover ?? mention.active}` : undefined}
          onInput={() => { autoformat(); save(); }}
          onKeyDown={(e) => {
            const fileEl = e.target.closest?.('.vn-file');
            if (fileEl && (e.key === 'Enter' || e.key === ' ')) {
              e.preventDefault();
              if (e.target.closest('.vn-file-remove')) removeFile(fileEl); else openFile(fileEl);
              return;
            }
            if (mentionKey(e) || checklistKey(e) || tableKey(e)) return;
            if (!(e.metaKey || e.ctrlKey)) return;
            const k = e.key.toLowerCase();
            if (k === 'b' || k === 'i' || k === 'u') { e.preventDefault(); run({ b: 'bold', i: 'italic', u: 'underline' }[k]); }
            if (k === 'k') { e.preventDefault(); openLinkDialog(); }
          }}
          onClick={(e) => {
            const fileEl = e.target.closest('.vn-file');
            if (fileEl) {
              e.preventDefault();
              if (e.target.closest('.vn-file-remove')) removeFile(fileEl); else openFile(fileEl);
              return;
            }
            const who = e.target.closest('.vn-mention');
            if (who) { e.preventDefault(); showCard(who); return; }
            const box = e.target.closest('.vn-checkbox');
            if (box) {
              // Clicking the checkbox toggles it; clicking the text places the caret (8.0)
              e.preventDefault();
              const li = box.closest('li');
              const on = li.dataset.checked !== 'true';
              li.dataset.checked = String(on);
              box.setAttribute('aria-checked', String(on));
              save();
              return;
            }
            const tour = e.target.closest('[data-action="tour"]');
            if (tour) { e.preventDefault(); onTour(); return; }
            const a = e.target.closest('a.vn-link');
            if (a) {
              e.preventDefault();
              const href = a.getAttribute('href');
              if (e.metaKey || e.ctrlKey) {
                if (href.startsWith('#note:')) onOpenNote(href.slice(6)); else window.open(href, '_blank', 'noopener');
                return;
              }
              setLinkBar(a);
            }
          }}
        />
        {mention && (
          <MentionList
            id="vn-mention-list"
            box={mention.box}
            items={mention.items}
            active={initial.mentionHover ?? mention.active}
            onActive={(i) => setMention((m) => m && { ...m, active: i })}
            onPick={pickMention}
          />
        )}
        {card && (
          <PersonCard
            box={card.box}
            person={card.person}
            by={card.by}
            at={card.at}
            onEnter={() => clearTimeout(cardTimer.current)}
            onLeave={() => hideCard()}
          />
        )}
        <input ref={fileRef} type="file" hidden tabIndex={-1} aria-hidden="true" onChange={(e) => { attachFile(e.target.files?.[0]); e.target.value = ''; }} />
        <TableHandles wrapRef={wrapRef} cell={cell} onAction={tableAction} initialMenu={initial.tableMenu} key={cell ? 'cell' : 'none'} />
      </div>
      <div className="vn-editor-toolbar" role="toolbar" aria-label="Text formatting">
        <MenuTrigger defaultOpen={styleMenuOpen}>
          <Button className={(s) => cx('vn-style-button', 'motion-feedback-hover', focusRing(s))} aria-label={`Text style: ${style.label}`}>
            <span>{style.label}</span>
            <Icon name="chevron-down" />
          </Button>
          <Popover placement="top start" offset={4} className="vn-menu-popover vn-menu-popover--dropdown vn-menu-popover--styles motion-enter-pop motion-exit-pop">
            <Menu
              aria-label="Text styles"
              autoFocus="first"
              className="vn-menu"
              selectionMode="single"
              selectedKeys={[style.tag]}
              onAction={(tag) => {
                // The menu holds the focus while it is open: apply the style once it has closed and given the focus back
                pending.current = tag;
                setTimeout(() => { if (pending.current === tag) { pending.current = null; run('formatBlock', tag); } }, 220);
              }}
            >
              {TEXT_STYLES.map((t) => (
                <MenuItem key={t.tag} id={t.tag} textValue={t.label} className={(s) => cx('vn-menu-item', 'vn-menu-item--style', focusRing(s))}>
                  {({ isSelected }) => (
                    <>
                      <span className={cx('vn-menu-item-label', isSelected && 'is-current')}>{t.label}</span>
                      <kbd className="vn-style-key">{t.key}</kbd>
                    </>
                  )}
                </MenuItem>
              ))}
            </Menu>
          </Popover>
        </MenuTrigger>
        {FORMATS.map(([icon, label, command]) => (
          <ToolbarButton key={icon} icon={icon} label={label} active={!!state[command]} onPress={() => run(command)} Tip={Tip} />
        ))}
        <ToolbarButton icon="table" label="Table" onPress={insertTable} Tip={Tip} forceHover={initial.hoverTable} showTip={initial.hoverTable} />
        <ToolbarButton icon="link" label={hasSelection ? 'Add link' : 'Attach file'} onPress={attachOrLink} Tip={Tip} forceHover={initial.hoverLink || initial.hoverAttach} showTip={initial.hoverLink} />
      </div>
      <LinkDialog
        isOpen={!!linkDialog}
        mode={linkDialog?.mode}
        initial={linkDialog?.initial || ''}
        notesIndex={notesIndex}
        isMobile={isMobile}
        onSubmit={applyLink}
        onRemove={() => { const a = linkDialog?.anchor; setLinkDialog(null); if (a) afterDialog(() => removeLink(a)); }}
        onClose={() => { setLinkDialog(null); afterDialog(restore); }}
      />
      <LinkBar
        anchor={linkBar}
        isNote={!!linkBar?.getAttribute('href')?.startsWith('#note:')}
        onOpen={() => {
          // Open URL opens the address in a new window; a link to a note opens that note (9.6)
          const href = linkBar.getAttribute('href');
          setLinkBar(null);
          if (href.startsWith('#note:')) onOpenNote(href.slice(6)); else window.open(href, '_blank', 'noopener');
        }}
        Tip={Tip}
        onClose={() => setLinkBar(null)}
        onCopy={() => { try { navigator.clipboard?.writeText(linkBar.href); } catch { /* not allowed in a frame */ } }}
        onEdit={() => { const a = linkBar; setLinkBar(null); setLinkDialog({ mode: 'edit', initial: a.getAttribute('href').startsWith('#note:') ? linkLabel(a) : a.getAttribute('href'), anchor: a }); }}
        onRemove={() => removeLink(linkBar)}
      />
    </>
  );
}
