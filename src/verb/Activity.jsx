import React, { useEffect, useRef, useState } from 'react';
import { Button, Dialog, Heading, OverlayArrow, Popover, Tooltip, TooltipTrigger } from 'react-aria-components';
import { Icon } from './icons.jsx';
import { activity } from './data.js';

const cx = (...a) => a.filter(Boolean).join(' ');
const focusRing = ({ isFocusVisible }) => (isFocusVisible ? 'effect-focus-neutral' : '');

// 19.0: the date in the top bar. Hovering it (desktop) or tapping it (touch) shows who last edited the note and who
// created it; Activity opens the edit history panel (19.2), the only way to it.
// Dec 16 (6.5): fullDate set: the date is short (no year) and hovering it shows the full date in a tooltip 4 px below;
// a click or tap still opens the details.
export function NoteDate({ date, fullDate, initialTip, initialOpen, onActivity, isDesktop }) {
  const ref = useRef(null);
  const [open, setOpen] = useState(false);
  const [byHover, setByHover] = useState(false);
  const timer = useRef(null);
  useEffect(() => {
    if (!initialOpen) return undefined;
    let raf;
    document.fonts?.ready.then(() => { raf = requestAnimationFrame(() => { setByHover(true); setOpen(true); }); });
    return () => cancelAnimationFrame(raf);
  }, [initialOpen]);
  const hoverOpen = () => { if (!isDesktop || fullDate) return; clearTimeout(timer.current); timer.current = setTimeout(() => { setByHover(true); setOpen(true); }, 300); };
  const hoverClose = () => { if (!byHover) { clearTimeout(timer.current); return; } clearTimeout(timer.current); timer.current = setTimeout(() => setOpen(false), 200); };
  useEffect(() => () => clearTimeout(timer.current), []);
  const { edited, created } = activity.details;
  const button = (
      <Button
        ref={ref}
        className={(s) => cx('vn-note-date', 'vn-note-date-button', focusRing(s))}
        aria-label={`${fullDate || date}, edited by ${edited.name}. Show details`}
        aria-expanded={open}
        onPress={() => { clearTimeout(timer.current); setByHover(false); setOpen((o) => !o); }}
        onHoverStart={hoverOpen}
        onHoverEnd={hoverClose}
      >
        {date}
      </Button>
  );
  return (
    <>
      {fullDate ? (
        <TooltipTrigger delay={500} closeDelay={0} defaultOpen={initialTip}>
          {button}
          <Tooltip placement="bottom" offset={4} className="vn-tooltip motion-enter-slide motion-exit-slide">
            <OverlayArrow className="vn-tooltip-arrow">
              <svg width={12} height={6} viewBox="0 0 12 6" aria-hidden="true"><path d="M0 6 L6 0 L12 6 Z" /></svg>
            </OverlayArrow>
            {fullDate}
          </Tooltip>
        </TooltipTrigger>
      ) : button}
      <Popover
        triggerRef={ref}
        isOpen={open}
        onOpenChange={setOpen}
        isNonModal={byHover}
        placement="bottom start"
        offset={4}
        className="vn-menu-popover vn-details motion-enter-pop motion-exit-pop"
      >
        <Dialog className="vn-details-dialog" aria-label="Note details" onMouseEnter={() => clearTimeout(timer.current)} onMouseLeave={hoverClose}>
          <dl className="vn-details-list">
            <div className="vn-details-row"><dt>Edited by <span>{edited.name}</span></dt><dd>{edited.date}</dd></div>
            <div className="vn-details-row"><dt>Created by <span>{created.name}</span></dt><dd>{created.date}</dd></div>
          </dl>
          <span className="vn-details-separator" aria-hidden="true" />
          <Button className={(s) => cx('vn-menu-item', 'vn-details-activity', focusRing(s))} onPress={() => { setOpen(false); onActivity(); }}>
            <Icon name="clock-rewind" />
            <span>Activity</span>
          </Button>
        </Dialog>
      </Popover>
    </>
  );
}

// 19.2, 19.3: the Activity panel. Every edit, newest first, grouped by day. Hovering or focusing an entry highlights
// that person's changes in the note; a click (or Enter) keeps the highlight until another entry or the same one is pressed.
// On mobile the panel covers the note, so a tap shows the note with the highlight (19.3.b) and the panel closes.
const entryKey = (day, i) => `${day}-${i}`;
const whoOf = (key) => {
  if (!key) return null;
  const [label, i] = [key.slice(0, key.lastIndexOf('-')), +key.slice(key.lastIndexOf('-') + 1)];
  return activity.days.find((d) => d.label === label)?.entries[i]?.who || null;
};
export function ActivityPanel({ onClose, highlight, onHighlight, onPick, isMobile }) {
  const [pinned, setPinned] = useState(highlight || null);
  const [hover, setHover] = useState(null);
  useEffect(() => { onHighlight(whoOf(hover || pinned)); }, [hover, pinned]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <aside className={cx('vn-activity', isMobile && 'is-mobile')} aria-labelledby="vn-activity-title">
      <div className="vn-activity-head">
        <Heading level={2} id="vn-activity-title" className="vn-activity-title">Activity</Heading>
        <Button aria-label="Close Activity" className={(s) => cx('vn-icon-button', 'vn-icon-button--40', 'vn-icon-button--square', 'motion-feedback-hover', 'motion-feedback-press', focusRing(s))} onPress={onClose}>
          <Icon name="close" />
        </Button>
      </div>
      <div className="vn-activity-scroll">
        {activity.days.map((day) => (
          <section key={day.label} className="vn-activity-day" aria-label={day.label}>
            <h3 className="vn-activity-day-label">{day.label}</h3>
            <ul className="vn-activity-list">
              {day.entries.map((e, i) => {
                const p = activity.people[e.who];
                const key = entryKey(day.label, i);
                const on = (hover || pinned) === key;
                return (
                  <li key={i}>
                    <Button
                      className={(s) => cx('vn-activity-entry', on && 'is-on', focusRing(s))}
                      style={{ '--vn-person': p.color, '--vn-person-bg': p.tint }}
                      aria-pressed={pinned === key}
                      aria-description="Highlights their changes in the note"
                      onHoverStart={(ev) => { if (ev.pointerType === 'mouse') setHover(key); }}
                      onHoverEnd={() => setHover((h) => (h === key ? null : h))}
                      onFocus={() => setHover(key)}
                      onBlur={() => setHover((h) => (h === key ? null : h))}
                      onPress={() => { if (isMobile) { onPick(key, e.who); return; } setPinned((x) => (x === key ? null : key)); }}
                    >
                      <span className="vn-activity-bar" aria-hidden="true" />
                      <span className="vn-activity-avatar" aria-hidden="true"><img src={p.avatar} alt="" /></span>
                      <span className="vn-activity-text"><span className="vn-activity-name">{p.short}</span> made edits</span>
                      {e.time && <>{' '}<span className="vn-activity-time">{e.time}</span></>}
                      <span className="vn-sr-only">{`, ${day.label}`}</span>
                    </Button>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </aside>
  );
}

// 19.3: the person's changes in the note, in their colour, with "Albert’s edits" under the end of the change.
// The range is found by its first and last words, so it follows the text when it wraps at another width.
export function ChangeHighlight({ who, wrapRef }) {
  const [boxes, setBoxes] = useState(null);
  // A passive effect: the wrap's ref is attached only after this child's layout effects
  useEffect(() => {
    const wrap = wrapRef.current;
    const p = who && activity.people[who];
    if (!wrap || !p) { setBoxes(null); return undefined; }
    const editor = wrap.querySelector('.vn-editor');
    const place = () => {
      const box = wrap.getBoundingClientRect();
      const walker = document.createTreeWalker(editor, NodeFilter.SHOW_TEXT);
      let node;
      while ((node = walker.nextNode())) {
        const a = node.data.indexOf(p.change.from);
        const b = node.data.indexOf(p.change.to);
        if (a < 0 || b < 0) continue;
        const range = document.createRange();
        range.setStart(node, a);
        range.setEnd(node, b + p.change.to.length);
        const cs = getComputedStyle(node.parentElement);
        const line = parseFloat(cs.lineHeight);
        const para = node.parentElement.getBoundingClientRect();
        const right = para.right - box.left - parseFloat(cs.paddingRight || 0);
        // One box per line, as tall as the line (Figma: 18 at 14 px text). Lines the change runs on from reach the
        // right edge of the text, as in Figma; the last one ends with the change.
        const byLine = [];
        [...range.getClientRects()].filter((r) => r.width > 0).forEach((r) => {
          const y = r.top - box.top + (r.height - line) / 2;
          const same = byLine.find((l) => Math.abs(l.y - y) < 2);
          if (same) { const x2 = Math.max(same.x + same.w, r.right - box.left); same.x = Math.min(same.x, r.left - box.left); same.w = x2 - same.x; } else byLine.push({ x: r.left - box.left, y, w: r.width, h: line });
        });
        const rects = byLine.map((l, i) => (i < byLine.length - 1 ? { ...l, w: right - l.x } : l));
        setBoxes({ rects, p });
        return;
      }
      setBoxes(null);
    };
    place();
    document.fonts?.ready.then(place);
    const ro = new ResizeObserver(place);
    ro.observe(wrap);
    // The editor fills its text after mount and on every edit
    const mo = new MutationObserver(place);
    if (editor) mo.observe(editor, { childList: true, subtree: true, characterData: true });
    return () => { ro.disconnect(); mo.disconnect(); };
  }, [who, wrapRef]);
  if (!boxes || !boxes.rects.length) return null;
  const last = boxes.rects[boxes.rects.length - 1];
  return (
    <div className="vn-change" aria-hidden="true" style={{ '--vn-person-hl': boxes.p.highlight, '--vn-person-label': boxes.p.label }}>
      {boxes.rects.map((r, i) => <span key={i} className="vn-change-line" style={{ left: r.x, top: r.y, width: r.w, height: r.h }} />)}
      <span className="vn-change-label" style={{ left: last.x + last.w, top: last.y + last.h + 4 }}>{`${boxes.p.short}’s edits`}</span>
    </div>
  );
}
