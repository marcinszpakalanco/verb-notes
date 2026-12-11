import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Button, Menu, MenuItem, MenuTrigger, Popover } from 'react-aria-components';
import { Icon } from './icons.jsx';

const cx = (...a) => a.filter(Boolean).join(' ');
const focusRing = ({ isFocusVisible }) => (isFocusVisible ? 'effect-focus-neutral' : '');
const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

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

// The same note as Markdown (6.4): the note's own Markdown, or one made from its text
export function noteToMarkdown(note) {
  if (note.md != null) return note.md; // written in Markdown, or the note's own Markdown not yet edited as rich text
  const div = document.createElement('div');
  div.innerHTML = noteToHtml(note);
  const inline = (node) => Array.from(node.childNodes).map((n) => {
    if (n.nodeType === 3) return n.textContent;
    const tag = n.nodeName.toLowerCase();
    const inner = inline(n);
    if (tag === 'br') return '\n';
    if (tag === 'b' || tag === 'strong') return `**${inner}**`;
    if (tag === 'i' || tag === 'em') return `*${inner}*`;
    if (tag === 's' || tag === 'strike') return `~~${inner}~~`;
    if (tag === 'u') return `<u>${inner}</u>`;
    if (tag === 'a') return `[${inner}](${n.getAttribute('href') || ''})`;
    return inner;
  }).join('');
  return Array.from(div.children).map((el) => {
    const tag = el.nodeName.toLowerCase();
    const level = /^h([1-6])$/.exec(tag);
    if (level) return `${'#'.repeat(Number(level[1]))} ${inline(el)}`;
    if (tag === 'ul') return Array.from(el.children).map((li) => `- ${inline(li)}`).join('\n');
    if (tag === 'ol') return Array.from(el.children).map((li, i) => `${i + 1}. ${inline(li)}`).join('\n');
    return inline(el);
  }).join('\n\n');
}

// Markdown back to the note's rich text: headings, lists, paragraphs (lines kept), bold, italic, strike, underline, links
export function markdownToHtml(md) {
  const inline = (t) => esc(t)
    .replace(/&lt;u&gt;(.*?)&lt;\/u&gt;/g, '<u>$1</u>')
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
    .replace(/~~(.+?)~~/g, '<s>$1</s>')
    .replace(/(^|[^*])\*([^*]+)\*/g, '$1<i>$2</i>')
    .replace(/\[([^\]]+)\]\(#tour\)/g, '<a href="#tour" data-action="tour" class="vn-inline-link">$1</a>')
    .replace(/\[([^\]]+)\]\(([^)]*)\)/g, '<a href="$2">$1</a>');
  const out = [];
  let para = [];
  let list = null;
  const flush = () => {
    if (para.length) { out.push(`<p>${para.map(inline).join('<br>')}</p>`); para = []; }
    if (list) { out.push(`<${list.tag}>${list.items.map((i) => `<li>${inline(i)}</li>`).join('')}</${list.tag}>`); list = null; }
  };
  md.split('\n').forEach((line) => {
    const h = /^(#{1,6})\s+(.*)$/.exec(line);
    const ul = /^[-*]\s+(.*)$/.exec(line);
    const ol = /^\d+\.\s+(.*)$/.exec(line);
    if (!line.trim()) { flush(); return; }
    if (h) { flush(); out.push(`<h${h[1].length}>${inline(h[2])}</h${h[1].length}>`); return; }
    if (ul || ol) {
      const tag = ul ? 'ul' : 'ol';
      if (para.length) { out.push(`<p>${para.map(inline).join('<br>')}</p>`); para = []; }
      if (list && list.tag !== tag) flush();
      if (!list) list = { tag, items: [] };
      list.items.push((ul || ol)[1]);
      return;
    }
    if (list) flush();
    para.push(line);
  });
  flush();
  return out.join('') || '<p><br></p>';
}

// The title of a note written in Markdown: its first line without the syntax
export const markdownTitle = (md) => (md.split('\n').find((l) => l.trim()) || '')
  .replace(/^#{1,6}\s+|^[-*]\s+|^\d+\.\s+/, '').replace(/\*\*|~~|<\/?u>/g, '').trim() || 'Untitled';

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
  const ref = useRef(null);
  return (
    <div className="vn-markdown-edit">
      <pre className="vn-markdown" aria-hidden="true">{highlight(text)}{' '}</pre>
      <textarea
        ref={ref}
        className="vn-markdown vn-markdown-input"
        aria-label="Note in Markdown"
        spellCheck={false}
        value={text}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

const FORMATS = [
  ['bold', 'Bold', 'bold'], ['italic', 'Italic', 'italic'], ['underline', 'Underline', 'underline'], ['strike', 'Strikethrough', 'strikeThrough'],
  ['numbered', 'Numbered list', 'insertOrderedList'], ['bullets', 'Bulleted list', 'insertUnorderedList'],
];
const LATER = [['table', 'Table'], ['image', 'Image'], ['link', 'Link']];

function ToolbarButton({ icon, label, active, onPress, Tip }) {
  return (
    <Tip label={label} placement="top">
      <Button
        aria-label={label}
        aria-pressed={active}
        onPress={onPress}
        className={(s) => cx('vn-icon-button', 'vn-icon-button--32', active && 'is-active', 'motion-feedback-hover', focusRing(s))}
      >
        <Icon name={icon} />
      </Button>
    </Tip>
  );
}

/* The note editor (7.0 to 7.5): the note as editable rich text, the first line is the title, and the text toolbar at the
   bottom (its Body menu holds the text styles). select: 'first' selects the first line, 'end' puts the cursor at the end. */
export function Editor({ note, noteId, onChange, onTour, select, styleMenuOpen, Tip }) {
  const ref = useRef(null);
  const range = useRef(null);
  const pending = useRef(null);
  const [state, setState] = useState({ block: 'p' });

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.innerHTML = noteToHtml(note) || '<p><br></p>';
    if (!select) return;
    el.focus();
    const r = document.createRange();
    const first = el.firstElementChild || el;
    if (select === 'first') r.selectNodeContents(first);
    else { r.selectNodeContents(select === 'start' ? first : el); r.collapse(select === 'start'); }
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(r);
    range.current = r.cloneRange();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [noteId]);

  // The toolbar follows the selection: the style of the line, and which formats are on
  useEffect(() => {
    const read = () => {
      const sel = window.getSelection();
      if (!sel.rangeCount || !ref.current?.contains(sel.anchorNode)) return;
      range.current = sel.getRangeAt(0).cloneRange();
      let n = sel.anchorNode.nodeType === 3 ? sel.anchorNode.parentNode : sel.anchorNode;
      while (n && n.parentNode !== ref.current && n !== ref.current) n = n.parentNode;
      const tag = n && n !== ref.current ? n.nodeName.toLowerCase() : 'p';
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

  const save = () => {
    const el = ref.current;
    const title = (el.firstElementChild?.textContent || el.textContent || '').trim();
    onChange({ html: el.innerHTML, title: title || 'Untitled', md: undefined });
  };
  // The toolbar takes the focus on press: put the selection back, then run the command
  const run = (command, value) => {
    const el = ref.current;
    el.focus();
    if (range.current) { const sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(range.current); }
    document.execCommand(command, false, value);
    save();
    document.dispatchEvent(new Event('selectionchange'));
  };
  const style = TEXT_STYLES.find((t) => t.tag === state.block) || TEXT_STYLES[6];

  return (
    <>
      <div
        ref={ref}
        className="vn-editor"
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-multiline="true"
        aria-label="Note"
        spellCheck
        onInput={save}
        onKeyDown={(e) => {
          if (!(e.metaKey || e.ctrlKey)) return;
          const k = e.key.toLowerCase();
          if (k === 'b' || k === 'i' || k === 'u') { e.preventDefault(); run({ b: 'bold', i: 'italic', u: 'underline' }[k]); }
        }}
        onClick={(e) => {
          const link = e.target.closest('[data-action="tour"]');
          if (link) { e.preventDefault(); onTour(); }
        }}
      />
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
        {LATER.map(([icon, label]) => <ToolbarButton key={icon} icon={icon} label={label} Tip={Tip} />)}
      </div>
    </>
  );
}
