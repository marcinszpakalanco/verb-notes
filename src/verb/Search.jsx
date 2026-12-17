import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Button, Checkbox, Dialog, Modal, ModalOverlay } from 'react-aria-components';
import { Icon } from './icons.jsx';
import { DEC16 } from './version.js';

const cx = (...a) => a.filter(Boolean).join(' ');
const focusRing = ({ isFocusVisible }) => (isFocusVisible ? 'effect-focus-neutral' : '');

// Recently edited pages before a query (14.0), grouped by day
export const RECENT_GROUPS = [
  ['Today', ['series-a', 'q2', 'investor-update']],
  ['Yesterday', ['pricing', 'due-diligence', 'term-sheet']],
  ['Last 7 days', ['update-draft', 'board-feedback', 'welcome']],
];

// The plain text of a note: its Markdown, its HTML or its paragraphs
function textOf(note) {
  if (note.md) {
    // The first line repeats the title (a heading or not), so the excerpt starts with the body
    const norm = (t) => t.replace(/^#+\s*/, '').replace(/[—–]/g, '-').trim().toLowerCase();
    const [head, ...lines] = note.md.trimStart().split('\n');
    const md = /^#/.test(head) || norm(head) === norm(note.title) ? lines.join('\n') : note.md;
    return md
      .replace(/^#+\s*/gm, '').replace(/^\s*[-*]\s+(\[[ x]\]\s*)?/gm, '').replace(/^\|?\s*-{3,}.*$/gm, '')
      .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[*_`|]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  if (note.html) return note.html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  return (note.body || []).map((p) => (Array.isArray(p) ? p.map((x) => (typeof x === 'string' ? x : x.video || '')).join('') : p)).join(' ');
}

// The text with its first match in a highlight (Figma "highlight": Snackbar/bg/warning, radius 4)
function Marked({ text, query }) {
  const i = query ? text.toLowerCase().indexOf(query.toLowerCase()) : -1;
  if (i < 0) return text;
  return <>{text.slice(0, i)}<mark className="vn-search-mark">{text.slice(i, i + query.length)}</mark>{text.slice(i + query.length)}</>;
}

// The excerpt of a content match: the sentence with the match on the first line, the text after it on the second
function excerpt(text, query) {
  const i = text.toLowerCase().indexOf(query.toLowerCase());
  let start = Math.max(text.lastIndexOf('. ', i) + 2, 0);
  if (start === 1) start = 0;
  if (i - start > 40) start = text.lastIndexOf(' ', i - 30) + 1;
  const endDot = text.indexOf('. ', i + query.length);
  const end = endDot < 0 ? text.length : endDot + 1;
  return { first: (start > 0 && text[start - 2] !== '.' ? '…' : '') + text.slice(start, end), rest: text.slice(end).trim() };
}

function where(tree, note) {
  const t = tree[note.folder];
  return t ? t.node.name : '';
}

/* Search (Figma 14): titles and content, archived pages on request. Desktop: a dialog; tablet and mobile: full screen.
   initial: { query, archived, hidden, noRecent } from a scenario. */
export function SearchDialog({ ws, initial = {}, onClose, Tip }) {
  const { notes, tree, actions, isDesktop } = ws;
  const [query, setQuery] = useState(initial.query || '');
  const [archived, setArchived] = useState(!!initial.archived);
  const [hidden, setHidden] = useState(initial.hidden || []);
  const [active, setActive] = useState(0);
  const inputRef = useRef(null);
  const listRef = useRef(null);
  const q = query.trim();

  const groups = useMemo(() => {
    if (!q) return [];
    const ql = q.toLowerCase();
    const live = [];
    const arch = [];
    Object.entries(notes).forEach(([id, n]) => {
      const root = tree[n.folder]?.path[0]?.id;
      if (!root || root === 'trash') return;
      const inTitle = n.title.toLowerCase().includes(ql);
      const text = textOf(n);
      const inText = text.toLowerCase().includes(ql);
      if (!inTitle && !inText) return;
      const item = { id, title: n.title, where: where(tree, n), inTitle, ex: inText ? excerpt(text, q) : null };
      (root === 'archive' ? arch : live).push(item);
    });
    const out = [
      ['Page titles', live.filter((r) => r.inTitle).map((r) => ({ ...r, ex: null }))],
      ['In content', live.filter((r) => r.ex).map((r) => ({ ...r, titleMark: false }))],
    ];
    if (archived) out.push(['Archive', arch.map((r) => (r.inTitle ? { ...r, ex: null } : r))]);
    return out.filter(([, items]) => items.length);
  }, [q, archived, notes, tree]);
  const flat = groups.flatMap(([label, items]) => items.map((r) => ({ ...r, key: `${label}:${r.id}` })));

  useEffect(() => setActive(0), [q, archived]);
  useEffect(() => {
    const el = listRef.current?.querySelector('[aria-selected="true"]');
    el?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const open = (id) => { actions.openNote(id); onClose(); };
  const onKeyDown = (e) => {
    if (!flat.length) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, flat.length - 1)); }
    if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
    if (e.key === 'Enter') { e.preventDefault(); open(flat[active].id); }
  };

  const recent = initial.noRecent ? [] : RECENT_GROUPS
    .map(([label, ids]) => [label, ids.filter((id) => notes[id] && !hidden.includes(id))])
    .filter(([, ids]) => ids.length);

  let n = -1;
  const body = q ? (
    flat.length ? (
      <div ref={listRef} id="vn-search-results" role="listbox" aria-label="Search results" className="vn-search-body">
        {groups.map(([label, items]) => (
          <div key={label} role="group" aria-labelledby={`vn-search-g-${label}`}>
            <p id={`vn-search-g-${label}`} className="vn-search-group" role="presentation">{label}</p>
            {items.map((r) => {
              n += 1;
              const idx = n;
              return (
                <div
                  key={`${label}:${r.id}`}
                  id={`vn-search-opt-${idx}`}
                  role="option"
                  aria-selected={idx === active}
                  className={cx('vn-search-result', idx === active && 'is-active')}
                  onPointerMove={() => setActive(idx)}
                  onClick={() => open(r.id)}
                >
                  <Icon name="file" size={24} className="vn-search-result-icon" />
                  <span className="vn-search-result-text">
                    <span className="vn-search-result-title">{r.ex && label !== 'Archive' ? r.title : <Marked text={r.title} query={q} />}</span>
                    <span className="vn-search-result-where">{r.where}</span>
                    {r.ex && (
                      <span className="vn-search-excerpt">
                        <span className="vn-search-excerpt-line"><Marked text={r.ex.first} query={q} /></span>
                        {r.ex.rest && <span className="vn-search-excerpt-rest">{r.ex.rest}</span>}
                      </span>
                    )}
                  </span>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    ) : (
      <div className="vn-search-body vn-search-body--empty">
        <div className="vn-search-empty" role="status">
          <p className="vn-search-empty-title">No results</p>
          <p className="vn-search-empty-hint">{DEC16 ? 'We looked in page titles and content. Try fewer words.' : 'We looked in page titles and content. Try fewer words or include archived pages.'}</p>
        </div>
      </div>
    )
  ) : recent.length ? (
    <div className="vn-search-body vn-search-body--recent">
      {recent.map(([label, ids]) => (
        <section key={label} aria-label={label}>
          <p className="vn-search-group vn-search-group--recent">{label}</p>
          <ul className="vn-search-recent">
            {ids.map((id) => (
              <li key={id} className={cx('vn-search-recent-row', initial.hover === id && 'is-hovered')}>
                <Button className={(s) => cx('vn-search-recent-open', focusRing(s))} onPress={() => open(id)}>{notes[id].title}</Button>
                {(() => {
                  const hide = (
                    <Button
                      aria-label={`Hide ${notes[id].title} from this list`}
                      className={(s) => cx('vn-search-hide', 'vn-icon-button', 'vn-icon-button--32', focusRing(s))}
                      onPress={() => setHidden((h) => [...h, id])}
                    >
                      <Icon name="close" />
                    </Button>
                  );
                  return isDesktop && Tip ? <Tip label="Hide from this list" placement="right" defaultOpen={initial.hover === id}>{hide}</Tip> : hide;
                })()}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  ) : (
    <div className="vn-search-body vn-search-body--empty">
      <div className="vn-search-empty" role="status"><p className="vn-search-empty-title">No recent pages.</p></div>
    </div>
  );

  return (
    <ModalOverlay
      isOpen
      onOpenChange={(o) => !o && onClose()}
      isDismissable
      className={cx('vn-scrim', isDesktop ? 'vn-scrim--dialog' : 'vn-scrim--full', 'motion-enter-scrim', 'motion-exit-scrim')}
    >
      <Modal className={cx('vn-search-dialog', !isDesktop && 'is-full', 'motion-enter-dialog', 'motion-exit-dialog')}>
        <Dialog aria-label="Search" className="vn-search-dialog-inner">
          <div className="vn-search-top">
            <input
              ref={inputRef}
              autoFocus
              className="vn-search-field"
              type="text"
              placeholder="Search"
              aria-label="Search pages"
              role="combobox"
              aria-expanded={!!flat.length}
              aria-controls={flat.length ? 'vn-search-results' : undefined}
              aria-activedescendant={flat.length ? `vn-search-opt-${active}` : undefined}
              aria-autocomplete="list"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={onKeyDown}
            />
            {q && (
              <Button
                aria-label="Clear search"
                className={(s) => cx('vn-icon-button', isDesktop ? 'vn-icon-button--32' : 'vn-icon-button--40', 'motion-feedback-hover', 'motion-feedback-press', focusRing(s))}
                onPress={() => { setQuery(''); inputRef.current?.focus(); }}
              >
                <Icon name="close" />
              </Button>
            )}
            {!isDesktop && <Button className={(s) => cx('vn-search-cancel', focusRing(s))} onPress={onClose}>Cancel</Button>}
          </div>
          {body}
          {/* Dec 16: no Archive folder, so no archived pages to include (14.1) */}
          {q && !DEC16 && (
            <div className="vn-search-footer">
              <Checkbox isSelected={archived} onChange={setArchived} className={(s) => cx('vn-search-check', focusRing(s))}>
                <span className="vn-search-check-box" aria-hidden="true">
                  <svg viewBox="0 0 12 12"><path d="M3 6.2 L5.1 8.3 L9.2 4.2" /></svg>
                </span>
                Include archived pages
              </Checkbox>
            </div>
          )}
        </Dialog>
      </Modal>
    </ModalOverlay>
  );
}
