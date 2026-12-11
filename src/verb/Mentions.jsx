import React from 'react';

const cx = (...a) => a.filter(Boolean).join(' ');

// "2 days ago", from the time a mention was made
export function timeAgo(iso) {
  const t = Date.parse(iso);
  if (!t) return 'just now';
  const min = Math.round((Date.now() - t) / 60000);
  if (min < 1) return 'just now';
  if (min < 60) return `${min} minute${min === 1 ? '' : 's'} ago`;
  const h = Math.round(min / 60);
  if (h < 24) return `${h} hour${h === 1 ? '' : 's'} ago`;
  const d = Math.round(h / 24);
  return `${d} day${d === 1 ? '' : 's'} ago`;
}

/* The people list under @ (13.1, 13.2): 4 px under the line, from the @. Arrow keys move the highlight, Enter or Tab
   picks, Esc closes; the pointer highlights a row (desktop) and a click picks it. The note keeps the focus. */
export function MentionList({ id, box, items, active, onActive, onPick }) {
  return (
    <div className="vn-mention-list motion-enter-pop" style={{ left: box.left, top: box.top }} role="listbox" id={id} aria-label="People">
      {items.map((p, i) => (
        <div
          key={p.id}
          id={`${id}-${i}`}
          role="option"
          aria-selected={i === active}
          className={cx('vn-mention-option', i === active && 'is-active')}
          onPointerEnter={(e) => e.pointerType === 'mouse' && onActive(i)}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => onPick(p)}
        >
          <img className="vn-mention-avatar" src={p.avatar} alt="" />
          <span className="vn-mention-name">{p.name}</span>
        </div>
      ))}
    </div>
  );
}

/* The card of a mentioned person (13.4): hover on desktop, tap on tablet and mobile. Photo, full name and who mentioned
   them, nothing else. */
export function PersonCard({ box, person, by, at, onEnter, onLeave }) {
  return (
    <div className="vn-person-card motion-enter-pop" style={{ left: box.left, top: box.top }} role="dialog" aria-label={person.name} onPointerEnter={onEnter} onPointerLeave={onLeave}>
      <img className="vn-person-avatar" src={person.avatar} alt="" />
      <div className="vn-person-text">
        <p className="vn-person-name">{person.name}</p>
        <p className="vn-person-meta">{by ? `Mentioned by ${by}, ${timeAgo(at)}` : `Mentioned ${timeAgo(at)}`}</p>
      </div>
    </div>
  );
}
