import React, { useEffect, useRef, useState } from 'react';
import {
  Button, Dialog, Heading, Menu, MenuItem, MenuTrigger, Modal, ModalOverlay, Popover, Separator,
} from 'react-aria-components';
import { Icon } from './icons.jsx';
import { DEC16 } from './version.js';
import { sharePeople, sharePage } from './data.js';

const cx = (...a) => a.filter(Boolean).join(' ');
const focusRing = ({ isFocusVisible }) => (isFocusVisible ? 'effect-focus-neutral' : '');

/* 16. Sharing: the Share pop-up of a page and Folder settings (Figma 16.0 to 16.12).
   "On this page" lists the roles given on the page; every parent folder has its own list, locked, changed only in that
   folder's settings. The higher of the two roles applies: the lower one is greyed out with "Overridden: X applies".
   A role menu never offers a role that would change nothing (at or below the inherited one), and the last owner of a
   page can't be lowered or removed. Picking someone in the invite field adds them to "To invite" with their own role. */
const ROLES = ['Viewer', 'Editor', 'Owner'];
const rank = (r) => (r ? ROLES.indexOf(r) : -1);
const higher = (a, b) => (rank(a) >= rank(b) ? a : b);

function Avatar({ person, faded }) {
  if (person.invited) {
    return (
      <span className={cx('vn-share-avatar', 'is-placeholder', faded && 'is-faded')} aria-hidden="true">
        <svg viewBox="0 0 38 33" width="38" height="33"><path d="M10.953 10.922C10.953 6.61585 14.4438 3.125 18.75 3.125C23.0562 3.125 26.547 6.61585 26.547 10.922C26.547 15.2282 23.0562 18.7191 18.75 18.7191C14.4438 18.7191 10.953 15.2282 10.953 10.922ZM10.3467 21.7219C13.1411 20.6024 16.4674 20.0418 18.75 20.0418C21.0326 20.0418 24.3589 20.6024 27.1533 21.7219C28.5518 22.2821 29.9133 23.02 30.9498 23.9766C31.9968 24.9428 32.8125 26.2346 32.8125 27.8388V29.4052C32.8125 31.1161 31.4255 32.5031 29.7146 32.5031H7.78543C6.07449 32.5031 4.6875 31.1161 4.6875 29.4052V27.8388C4.6875 26.2346 5.50324 24.9428 6.55015 23.9766C7.58666 23.02 8.94821 22.2821 10.3467 21.7219Z" fillRule="evenodd" /></svg>
      </span>
    );
  }
  if (!person.avatar) {
    return <span className={cx('vn-share-avatar', 'is-initials', faded && 'is-faded')} aria-hidden="true">{person.initials}</span>;
  }
  return <span className={cx('vn-share-avatar', faded && 'is-faded')}><img src={person.avatar} alt="" /></span>;
}

// The role menu (16.1, 16.8, 16.9, 16.10, 16.12): Viewer, Editor and Owner, the current one in Medium; a role at or below the
// inherited one is disabled with the reason; Remove under a divider. It opens 4 px below the role, left-aligned on desktop and
// right-aligned on tablet and mobile, where it would leave the dialog.
function RoleMenu({ role, inherited, lastOwner, removable, onPick, onRemove, defaultOpen, isDesktop, label, disabled, onOpenChange }) {
  const reason = (r) => {
    if (lastOwner && r !== 'Owner') return 'A page needs at least one owner';
    if (inherited && rank(r) < rank(inherited)) return `Lower than inherited ${inherited}`;
    if (inherited && r === inherited) return `Same as inherited ${inherited}`;
    return null;
  };
  const disabledKeys = [...ROLES.filter(reason), ...(lastOwner ? ['remove'] : [])];
  // A scenario opens the menu once the fonts are in, so it sits under the role's final position
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!defaultOpen) return undefined;
    let live = true;
    document.fonts.ready.then(() => requestAnimationFrame(() => { if (live) { setOpen(true); onOpenChange?.(true); } }));
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <MenuTrigger isOpen={open} onOpenChange={(o) => { setOpen(o); onOpenChange?.(o); }}>
      <Button aria-label={label} className={(s) => cx('vn-share-role', 'is-menu', disabled && 'is-overridden', focusRing(s))}>
        {role}
        <Icon name="chevron-down" className="motion-feedback-rotate" />
      </Button>
      <Popover placement={isDesktop ? 'bottom start' : 'bottom end'} offset={4} className="vn-menu-popover vn-menu-popover--role motion-enter-pop motion-exit-pop">
        <Menu
          className="vn-menu"
          // Focus starts on the current role (WCAG 2.4.7: the open menu always shows where the keyboard is)
          autoFocus={defaultOpen ? false : disabledKeys.includes(role) ? 'first' : true} // a scenario's open menu shows no focus ring (16.9)
          selectionMode="single"
          selectedKeys={[role]}
          disabledKeys={disabledKeys}
          onAction={(k) => (k === 'remove' ? onRemove() : onPick(k))}
        >
          {ROLES.map((r) => {
            const why = reason(r);
            return (
              <MenuItem key={r} id={r} textValue={r} className={(st) => cx('vn-menu-item', 'vn-menu-item--role', why && 'has-reason', r === role && !why && 'is-current', focusRing(st))}>
                <span className="vn-role-label">{r}</span>
                {why && <span className="vn-role-reason">{why}</span>}
              </MenuItem>
            );
          })}
          {removable && <Separator className="vn-menu-separator vn-menu-separator--role" />}
          {removable && (
            <MenuItem id="remove" textValue="Remove" className={(st) => cx('vn-menu-item', 'vn-menu-item--role', 'is-danger', lastOwner && 'has-reason', focusRing(st))}>
              <span className="vn-role-label">Remove</span>
              {lastOwner && <span className="vn-role-reason">A page needs at least one owner</span>}
            </MenuItem>
          )}
        </Menu>
      </Popover>
    </MenuTrigger>
  );
}

function Row({ person, sub, subTone, faded, active, children, you }) {
  return (
    <li className={cx('vn-share-row', active && 'is-active')}>
      <Avatar person={person} faded={faded} />
      <span className="vn-share-who">
        <span className={cx('vn-share-name', faded && 'is-disabled', person.invited && 'is-invited')}>{person.invited ? person.email : person.name}{you ? ' (you)' : ''}</span>
        <span className={cx('vn-share-sub', faded && 'is-disabled', subTone)}>{sub}</span>
      </span>
      {children}
    </li>
  );
}

function Group({ label, action, children }) {
  return (
    <section className="vn-share-group" aria-label={label}>
      <div className="vn-share-group-head">
        <h3 className="vn-share-group-label">{label}</h3>
        {action}
      </div>
      <ul className="vn-share-list">{children}</ul>
    </section>
  );
}

export function ShareDialog({ initial = {}, onClose, Tip, isDesktop, isMobile }) {
  const page = sharePage;
  const me = initial.as || (initial.view === 'folder' ? page.folderOwner : 'andrew');
  const viewer = !!initial.as; // 16.4: an editor or viewer sees the people, no invite field, no menus
  const [view, setView] = useState(initial.view || 'page');
  const [direct, setDirect] = useState(() => initial.direct || (initial.long ? [...page.direct, ...page.longExtra] : page.direct));
  const [folder, setFolder] = useState(() => initial.folder || page.folder);
  const [toInvite, setToInvite] = useState(() => initial.toInvite || []);
  const [query, setQuery] = useState('');
  const [activeRow, setActiveRow] = useState(initial.menu || null);
  const [copied, setCopied] = useState(false);
  const inputRef = useRef(null);
  // 16.7 opens its tooltip once the fonts are in, so it centres on the role's final width
  const [fontsReady, setFontsReady] = useState(false);
  useEffect(() => { document.fonts.ready.then(() => requestAnimationFrame(() => setFontsReady(true))); }, []);

  const people = direct;
  const inheritedOf = (id) => folder.find((f) => f.id === id)?.role || null;
  const directOf = (id) => people.find((d) => d.id === id)?.role || null;
  const effective = (id) => higher(directOf(id), inheritedOf(id));
  const owners = new Set([...people, ...folder].map((p) => p.id).filter((id) => effective(id) === 'Owner'));

  const setRole = (id, role) => setDirect((list) => list.map((d) => (d.id === id ? { ...d, role } : d)));
  const remove = (id) => setDirect((list) => list.filter((d) => d.id !== id));
  const setFolderRole = (id, role) => setFolder((list) => list.map((d) => (d.id === id ? { ...d, role } : d)));
  const removeFolder = (id) => setFolder((list) => list.filter((d) => d.id !== id));

  // The people the invite field suggests: everyone in the workspace who has no role on the page yet and isn't picked
  const q = query.trim().toLowerCase();
  const suggestions = q ? Object.entries(sharePeople)
    .filter(([id]) => !people.some((d) => d.id === id) && !toInvite.some((t) => t.id === id))
    .filter(([, p]) => p.name.toLowerCase().includes(q) || p.email.includes(q))
    .slice(0, 5) : [];
  const pick = (id) => {
    const inh = view === 'page' ? inheritedOf(id) : null;
    const role = inh ? ROLES[Math.min(rank(inh) + 1, 2)] : 'Viewer';
    setToInvite((list) => [...list, { id, role }]);
    setQuery('');
    inputRef.current?.focus();
  };
  const invite = () => {
    const add = toInvite.map((t) => ({ ...t, invited: true }));
    if (view === 'page') setDirect((list) => [...list, ...add]);
    else setFolder((list) => [...list, ...add]);
    setToInvite([]);
  };
  const copyLink = () => {
    try { navigator.clipboard?.writeText(`https://notes.verb.com/${view === 'page' ? 'p' : 'f'}/due-diligence`); } catch { /* the prototype has no clipboard in some frames */ }
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const person = (d) => ({ ...sharePeople[d.id], invited: d.invited });
  const youOf = (id) => id === me;

  // A direct role on the page or the folder: a menu for an owner, plain text for a viewer
  const roleCell = (d, { inherited, scope }) => {
    const key = `${scope}:${d.id}`;
    const overridden = inherited && rank(inherited) > rank(d.role);
    if (viewer) return <span className="vn-share-role is-text">{d.role}</span>;
    const lastOwner = d.role === 'Owner' && owners.size === 1 && owners.has(d.id);
    return (
      <RoleMenu
        role={d.role}
        inherited={inherited}
        lastOwner={scope !== 'invite' && lastOwner}
        removable={scope !== 'invite'}
        isDesktop={isDesktop}
        disabled={overridden}
        defaultOpen={initial.menu === key}
        label={`${d.role}, change the role of ${sharePeople[d.id].name}`}
        onOpenChange={(o) => setActiveRow(o ? key : null)}
        onPick={(r) => (scope === 'invite' ? setToInvite((l) => l.map((t) => (t.id === d.id ? { ...t, role: r } : t))) : scope === 'folder' ? setFolderRole(d.id, r) : setRole(d.id, r))}
        onRemove={() => (scope === 'folder' ? removeFolder(d.id) : remove(d.id))}
      />
    );
  };

  // A role from a parent folder: locked, with a tooltip that says where to change it (16.7)
  const lockedCell = (f) => {
    if (viewer) return <span className="vn-share-role is-text">{f.role}</span>;
    const lock = (
      <Button aria-disabled="true" aria-label={`${f.role}, inherited from ${page.folderName}. Change it in the folder settings.`} className={(s) => cx('vn-share-role', 'is-locked', focusRing(s))}>
        {DEC16 && <Icon name="lock" />}
        {f.role}
        {!DEC16 && <Icon name="lock" />}
      </Button>
    );
    return Tip ? <Tip label={<span className="vn-tip-wrap">{`Inherited from ${page.folderName}. Change it in the folder settings.`}</span>} placement="top" offset={10} key={fontsReady ? 'ready' : 'wait'} defaultOpen={fontsReady && initial.tip === f.id}>{lock}</Tip> : lock;
  };

  const field = !viewer && (
    <div className={cx('vn-share-invite', isMobile && 'is-stacked')}>
      <div className="vn-share-field-wrap">
        <input
          ref={inputRef}
          // eslint-disable-next-line jsx-a11y/no-autofocus
          autoFocus={!!initial.focus}
          className="vn-share-field"
          type="text"
          placeholder="Email"
          aria-label="Invite by name or email"
          role="combobox"
          aria-expanded={!!suggestions.length}
          aria-controls={suggestions.length ? 'vn-share-suggestions' : undefined}
          aria-autocomplete="list"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter' && suggestions.length) { e.preventDefault(); pick(suggestions[0][0]); } }}
        />
        {!!suggestions.length && (
          <ul id="vn-share-suggestions" role="listbox" className="vn-share-suggestions" aria-label="People in the workspace">
            {suggestions.map(([id, p]) => (
              // eslint-disable-next-line jsx-a11y/click-events-have-key-events
              <li key={id} role="option" aria-selected={false} className="vn-share-suggestion" onMouseDown={(e) => { e.preventDefault(); pick(id); }}>
                <Avatar person={p} />
                <span className="vn-share-who"><span className="vn-share-name">{p.name}</span><span className="vn-share-sub">{p.email}</span></span>
              </li>
            ))}
          </ul>
        )}
      </div>
      <Button className={(s) => cx('vn-link-submit', 'vn-share-submit', focusRing(s))} isDisabled={!toInvite.length} onPress={invite}>Invite</Button>
    </div>
  );

  const inviteGroup = !!toInvite.length && (
    <Group label="To invite">
      {toInvite.map((t) => {
        const inh = view === 'page' ? inheritedOf(t.id) : null;
        const p = sharePeople[t.id];
        return (
          <li key={t.id} className={cx('vn-share-row', 'vn-share-row--invite', activeRow === `invite:${t.id}` && 'is-active')}>
            <Avatar person={p} />
            <span className="vn-share-who">
              <span className="vn-share-name">{p.name}</span>
              <span className="vn-share-sub">{inh ? `Has ${inh} from ${page.folderName}` : p.email}</span>
            </span>
            {roleCell(t, { inherited: inh, scope: 'invite' })}
            <Button aria-label={`Remove ${p.name} from the invite`} className={(s) => cx('vn-icon-button', 'vn-icon-button--40', 'vn-share-unpick', 'motion-feedback-hover', 'motion-feedback-press', focusRing(s))} onPress={() => setToInvite((l) => l.filter((x) => x.id !== t.id))}>
              <Icon name="close" />
            </Button>
          </li>
        );
      })}
    </Group>
  );

  const pageLists = (
    <>
      <Group label="On this page">
        {people.map((d) => {
          const inh = inheritedOf(d.id);
          const overridden = inh && rank(inh) > rank(d.role);
          return (
            <Row
              key={d.id}
              person={person(d)}
              you={youOf(d.id)}
              faded={overridden && !viewer}
              active={activeRow === `page:${d.id}`}
              sub={d.invited ? 'Invite sent' : overridden ? `Overridden: ${inh} applies` : sharePeople[d.id].email}
              subTone={overridden && viewer ? 'is-disabled' : null}
            >
              {roleCell(d, { inherited: inh, scope: 'page' })}
            </Row>
          );
        })}
      </Group>
      <Group
        label={`From ${page.folderName}`}
        action={(
          <Button className={(s) => cx('vn-share-folder-settings', 'motion-feedback-hover', 'motion-feedback-press', focusRing(s))} onPress={() => { setView('folder'); setToInvite([]); setQuery(''); }}>
            <Icon name="settings" />
            Folder settings
          </Button>
        )}
      >
        {folder.map((f) => {
          const dr = directOf(f.id);
          const overridden = dr && rank(dr) > rank(f.role);
          return (
            <Row
              key={f.id}
              person={person(f)}
              you={youOf(f.id) && !people.some((d) => d.id === f.id)}
              faded={overridden}
              sub={overridden ? `Overridden: ${dr} applies` : sharePeople[f.id].email}
            >
              {lockedCell(f)}
            </Row>
          );
        })}
      </Group>
    </>
  );

  // Folder settings (16.5): the same layout; its roles apply to every page and subfolder inside
  const folderOrder = [page.folderOwner, ...folder.map((f) => f.id).filter((id) => id !== page.folderOwner)];
  const folderLists = (
    <Group label="On this folder">
      {folderOrder.map((id) => folder.find((f) => f.id === id)).filter(Boolean).map((f) => (
        <Row key={f.id} person={person(f)} you={f.id === page.folderOwner} active={activeRow === `folder:${f.id}`} sub={f.invited ? 'Invite sent' : sharePeople[f.id].email}>
          {roleCell(f, { scope: 'folder' })}
        </Row>
      ))}
    </Group>
  );

  const title = view === 'page' ? 'Share' : page.folderName;
  return (
    <ModalOverlay isOpen onOpenChange={(o) => !o && onClose()} isDismissable className="vn-scrim vn-scrim--dialog vn-scrim--share motion-enter-scrim motion-exit-scrim">
      <Modal className="vn-dialog vn-share motion-enter-dialog motion-exit-dialog">
        <Dialog className="vn-share-inner" aria-label={view === 'page' ? 'Share Due diligence - NovaTech' : `Folder settings: ${page.folderName}`}>
          <div className="vn-dialog-top vn-dialog-top--link">
            <Heading slot="title" className="vn-dialog-title">{title}</Heading>
            <Button className={(s) => cx('vn-icon-button', 'vn-icon-button--40', 'vn-icon-button--square', 'motion-feedback-hover', 'motion-feedback-press', focusRing(s))} aria-label="Close" onPress={onClose}>
              <Icon name="close" />
            </Button>
          </div>
          <div className="vn-share-content">
            <div className="vn-share-link">
              <Button className={(s) => cx('vn-share-copy', 'motion-feedback-hover', 'motion-feedback-press', focusRing(s))} onPress={copyLink}>
                <Icon name="copy" size={isMobile ? 16 : 20} />
                {copied ? 'Link copied' : 'Copy link'}
              </Button>
              <span className="vn-share-access">Only people with access</span>
            </div>
            {field}
            {viewer && <p className="vn-share-hint">Only owners can change who has access to this page.</p>}
            {view === 'folder' && <p className="vn-share-hint">Members have access to this folder and its subfolders</p>}
            {/* To invite stays above the lists; only On this page and From the folder scroll (16.2, 16.6) */}
            {inviteGroup}
            <div className={cx('vn-share-scroll', initial.long && 'is-long')}>
              {view === 'page' ? pageLists : folderLists}
            </div>
          </div>
        </Dialog>
      </Modal>
    </ModalOverlay>
  );
}
