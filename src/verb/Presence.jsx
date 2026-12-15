import React, { useEffect, useRef, useState } from 'react';
import { Button, Dialog, Popover } from 'react-aria-components';
import { collaborators, presenceSets } from './data.js';

const cx = (...a) => a.filter(Boolean).join(' ');
const focusRing = ({ isFocusVisible }) => (isFocusVisible ? 'effect-focus-neutral' : '');

/* 18. Presence: who has the note open, in the top bar.
   Up to 5 other people show as avatars; with more, the 4 who opened the note most recently and a counter (+8 for 12).
   Clicking the avatars or the counter opens the list of everyone here, 4 px below and aligned to the right edge (18.1).
   Hovering an avatar shows a card with the photo and name (18.2); on touch the card shows on tap.
   You never appear among the avatars, only first in the list. */
function Face({ person, size }) {
  if (!person.avatar) return <span className={cx('vn-avatar', `vn-avatar--${size}`, 'vn-avatar--initials')} aria-hidden="true">{person.initials}</span>;
  return <span className={cx('vn-avatar', `vn-avatar--${size}`)}><img src={person.avatar} alt="" /></span>;
}

export function Presence({ set: setName, initial = {}, Tip, isDesktop }) {
  const people = setName ? presenceSets[setName] : null; // null: the usual five of the other sections
  const others = people ? people.filter((p) => !p.you) : collaborators;
  const many = others.length > 5;
  const shown = many ? others.slice(0, 4) : others;
  const total = people ? people.length : others.length + 1;
  const groupRef = useRef(null);
  const [listOpen, setListOpen] = useState(false);
  const [card, setCard] = useState(null);
  // A scenario opens its list, card or tooltip once the fonts are in, so they sit under the final layout
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let live = true;
    document.fonts.ready.then(() => requestAnimationFrame(() => {
      if (!live) return;
      setReady(true);
      if (initial.list) setListOpen(true);
      if (initial.card) setCard(initial.card);
    }));
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const label = `${total} people here now`;
  const cardPerson = card != null ? shown.find((p) => p.name === card) : null;

  if (!people) {
    // Sections 3 to 17: the five avatars as before, a picture of who is here
    return (
      <div className="vn-avatars" aria-label={`In this note: ${others.map((c) => c.name).join(', ')}`} role="img">
        {others.map((c, i) => (
          <span key={c.name} className="vn-avatar vn-avatar--20" style={{ zIndex: others.length - i }}>
            <img src={c.avatar} alt="" />
            {c.online && <span className="vn-presence-dot" aria-hidden="true" />}
          </span>
        ))}
      </div>
    );
  }

  const counter = (
    <Button
      className={(s) => cx('vn-avatar-counter', focusRing(s))}
      aria-label={`+${total - shown.length}, ${label}, show everyone`}
      onPress={() => setListOpen(true)}
    >
      +{total - shown.length}
    </Button>
  );

  return (
    <div ref={groupRef} className="vn-presence" onMouseLeave={() => isDesktop && setCard(null)}>
      <div className="vn-avatars" role="group" aria-label={label}>
        {shown.map((p, i) => (
          <Button
            key={p.name}
            className={(s) => cx('vn-avatar-button', focusRing(s))}
            style={{ zIndex: shown.length - i + 1 }}
            aria-label={`${p.name}, show everyone here`}
            onHoverStart={() => setCard(p.name)}
            onFocus={() => setCard(p.name)}
            onBlur={() => setCard(null)}
            onPress={(e) => {
              // On touch a tap shows the name card; a click opens the list
              if (e.pointerType === 'touch') setCard((c) => (c === p.name ? null : p.name));
              else { setCard(null); setListOpen(true); }
            }}
          >
            <Face person={p} size={20} />
            {p.online && <span className="vn-presence-dot" aria-hidden="true" />}
          </Button>
        ))}
        {many && (isDesktop && Tip
          ? <Tip label={label} placement="bottom" offset={10} key={ready ? 'r' : 'w'} defaultOpen={ready && !!initial.counterTip}>{counter}</Tip>
          : counter)}
      </div>
      {cardPerson && !listOpen && (
        <div className="vn-person-card" role="tooltip">
          <Face person={cardPerson} size={40} />
          <span className="vn-person-card-name">{cardPerson.name}</span>
        </div>
      )}
      <Popover
        triggerRef={groupRef}
        isOpen={listOpen}
        onOpenChange={setListOpen}
        placement="bottom end"
        offset={4}
        className="vn-viewers motion-enter-menu motion-exit-menu"
      >
        <Dialog className="vn-viewers-inner" aria-label={label}>
          <p className="vn-viewers-head">{label}</p>
          {/* The list scrolls past 8 people, so it takes focus to scroll with the keyboard */}
          <ul className="vn-viewers-list" tabIndex={0} aria-label="People here now">
            {people.map((p) => (
              <li key={p.name} className="vn-viewers-row">
                <Face person={p} size={24} />
                <span className="vn-viewers-name">{p.name}{p.you ? ' (you)' : ''}</span>
              </li>
            ))}
          </ul>
        </Dialog>
      </Popover>
    </div>
  );
}
