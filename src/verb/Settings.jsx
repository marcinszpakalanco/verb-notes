import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Button, Checkbox, ComboBox, Dialog, Heading, Input, ListBox, ListBoxItem, Menu, MenuItem, MenuTrigger, Modal,
  ModalOverlay, Popover, Select, SelectValue,
} from 'react-aria-components';
import { Icon } from './icons.jsx';
import { LogoJewel } from './Logo.jsx';
import { me, orgPeople, workspaceInfo } from './data.js';

const cx = (...a) => a.filter(Boolean).join(' ');
const focusRing = ({ isFocusVisible }) => (isFocusVisible ? 'effect-focus-neutral' : '');

// The 14 shortcuts the editor supports (APP-3389, Notion "Supported markdown shortcuts (Verb Notes)"; Kirill, Dec 16).
// Both versions list them; Dec 16 shows them in zebra rows at 16 px (22.0, APP-3407).
const SHORTCUTS = [
  ['Heading 1', ['#', 'space']], ['Heading 2', ['##', 'space']], ['Heading 3', ['###', 'space']],
  ['Bullet list', ['-', 'space']], ['Numbered list', ['1.', 'space']], ['Checklist', ['[ ]', 'space']],
  ['Quote', ['>', 'space']], ['Divider', ['---']],
  ['Bold', ['**text**']], ['Italic', ['*text*']], ['Strikethrough', ['~~text~~']],
  ['Inline code', ['`code`']], ['Code block', ['```', 'Enter']], ['Mention', ['@']],
];
const ROLE_BADGE = { Owner: 'is-owner', Moderator: 'is-moderator', Member: 'is-member', Invited: 'is-invited', Team: 'is-plan' };

export function Badge({ children }) {
  return <span className={cx('vn-badge', ROLE_BADGE[children])}>{children}</span>;
}

function Face({ person, size = 16 }) {
  if (person.avatar) return <span className={`vn-face vn-face--${size}`} aria-hidden="true"><img src={person.avatar} alt="" /></span>;
  return <span className={cx(`vn-face vn-face--${size}`, 'is-initials')} aria-hidden="true">{person.initials || ''}</span>;
}

// 22.0 / 23.0: Settings, a page in the note area. Profile from Google (read-only), the workspace with the person's role,
// Markdown shortcuts, About, Sign out.
export function SettingsPage({ workspace, onWorkspace, onSignOut, isMobile }) {
  return (
    <div className="vn-settings">
      <div className="vn-settings-column">
        <section className="vn-settings-profile" aria-label="Profile">
          <span className="vn-settings-photo"><img src={me.avatar} alt="" /></span>
          <div className="vn-settings-fields">
            <label className="vn-settings-row">
              <span className="vn-settings-label">Full name</span>
              <input className="vn-settings-field" value={me.name} readOnly />
            </label>
            <label className="vn-settings-row">
              <span className="vn-settings-label">Email</span>
              <input className="vn-settings-field" value={me.email} readOnly />
            </label>
          </div>
          <p className="vn-settings-help">Synced from your Google account. Change your name or photo in Google.</p>
        </section>

        <section className="vn-settings-section" aria-labelledby="vn-set-ws">
          <h2 id="vn-set-ws" className="vn-settings-title vn-settings-title--ws">Workspaces</h2>
          {/* 23.0: clicking the workspace opens its settings (23.1) */}
          <Button className={(s) => cx('vn-settings-ws', 'motion-feedback-hover', focusRing(s))} onPress={onWorkspace} aria-description="Opens workspace settings">
            <span className="vn-settings-ws-logo" aria-hidden="true"><LogoJewel size={36} /></span>
            <span className="vn-settings-ws-text">
              <span className="vn-settings-ws-name">{workspace.name}</span>
              <span className="vn-settings-ws-sub">Current workspace</span>
            </span>
            <Badge>Owner</Badge>
          </Button>
        </section>

        <section className="vn-settings-section" aria-labelledby="vn-set-md">
          <h2 id="vn-set-md" className="vn-settings-title">Markdown shortcuts</h2>
          <dl className="vn-shortcuts">
            {SHORTCUTS.map(([label, keys]) => (
              <div key={label} className="vn-shortcuts-row">
                <dt>{label}</dt>
                <dd>{keys.map((k) => <kbd key={k}>{k}</kbd>)}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="vn-settings-section" aria-labelledby="vn-set-about">
          <h2 id="vn-set-about" className="vn-settings-title">About</h2>
          <p className="vn-settings-version">Version <span>{workspaceInfo.version}</span></p>
        </section>

        <section className="vn-settings-section" aria-labelledby="vn-set-account">
          <h2 id="vn-set-account" className="vn-settings-title">Account</h2>
          <Button className={(s) => cx('vn-settings-signout', 'motion-feedback-hover', 'motion-feedback-press', focusRing(s))} onPress={onSignOut}>
            <Icon name="sign-out" />
            <span>Sign out</span>
          </Button>
        </section>
        {isMobile && <span className="vn-settings-end" aria-hidden="true" />}
      </div>
    </div>
  );
}

// 22.2: the avatar in the top bar. A menu 4 px under it on desktop, a bottom sheet on touch (the sheet comes from the
// workspace's own Sheet, so this only renders the desktop menu).
export function AvatarMenu({ isDesktop, onSettings, onSignOut, onSheet, defaultOpen }) {
  const avatar = <span className="vn-avatar vn-avatar--32"><img src={me.avatar} alt="" /></span>;
  if (!isDesktop) {
    return <Button aria-label={`${me.name}: account`} className={(s) => cx('vn-topbar-avatar', 'vn-avatar-trigger', focusRing(s))} onPress={onSheet}>{avatar}</Button>;
  }
  return (
    <MenuTrigger defaultOpen={defaultOpen}>
      <Button aria-label={`${me.name}: account`} className={(s) => cx('vn-topbar-avatar', 'vn-avatar-trigger', focusRing(s))}>{avatar}</Button>
      <Popover placement="bottom end" offset={4} className="vn-menu-popover vn-menu-popover--icons motion-enter-pop motion-exit-pop">
        <Menu aria-label="Account" className="vn-menu" onAction={(k) => (k === 'settings' ? onSettings() : onSignOut())}>
          <MenuItem id="settings" textValue="Settings" className={(s) => cx('vn-menu-item', 'vn-menu-item--icon', focusRing(s))}>
            <Icon name="settings16" /><span className="vn-menu-item-label">Settings</span>
          </MenuItem>
          <MenuItem id="sign-out" textValue="Sign out" className={(s) => cx('vn-menu-item', 'vn-menu-item--icon', focusRing(s))}>
            <Icon name="sign-out" /><span className="vn-menu-item-label">Sign out</span>
          </MenuItem>
        </Menu>
      </Popover>
    </MenuTrigger>
  );
}

// 23.1, 23.2, 23.8, 23.9: workspace settings, a panel on the right (full width on mobile). The numbers, the details, the
// Members table (wider than the panel: it scrolls sideways), Add member for owners, Actions (not in the MVP: disabled).
export function WorkspacePanel({ workspace, members, initial = {}, onClose, onAdd, onRemove, isDesktop, Tip, openSheet }) {
  const scrollRef = useRef(null);
  useEffect(() => {
    if (initial.scrolled && scrollRef.current) scrollRef.current.scrollLeft = scrollRef.current.scrollWidth;
  }, [initial.scrolled]);
  const owner = members.find((m) => m.role === 'Owner');
  const disabledTip = 'Coming in the next version';
  return (
    <aside className="vn-wspanel" aria-labelledby="vn-wspanel-title">
      <div className="vn-wspanel-head">
        <span className="vn-wspanel-logo" aria-hidden="true"><LogoJewel size={24} /></span>
        <h2 id="vn-wspanel-title" className="vn-wspanel-name">{workspace.name}</h2>
        <Button aria-label="Close workspace settings" className={(s) => cx('vn-icon-button', 'vn-icon-button--40', 'vn-icon-button--square', 'motion-feedback-hover', 'motion-feedback-press', focusRing(s))} onPress={onClose}>
          <Icon name="close" />
        </Button>
      </div>
      <dl className="vn-wspanel-stats">
        <div><dd>{workspaceInfo.documents}</dd><dt>Documents</dt></div>
        <div><dd>{workspaceInfo.folders}</dd><dt>Folders</dt></div>
        <div><dd>{members.length}</dd><dt>Members</dt></div>
      </dl>
      <section className="vn-wspanel-section" aria-labelledby="vn-wsp-details">
        <h3 id="vn-wsp-details" className="vn-wspanel-title">Details</h3>
        <dl className="vn-details-table">
          <div><dt>Owner</dt><dd><Face person={owner} />{owner.name}</dd></div>
          <div><dt>Last active</dt><dd>{workspaceInfo.lastActive}</dd></div>
        </dl>
      </section>
      <section className="vn-wspanel-section" aria-labelledby="vn-wsp-members">
        <h3 id="vn-wsp-members" className="vn-wspanel-title">Members</h3>
        {/* The table scrolls sideways; it takes focus so it can be scrolled with the keyboard (23.2) */}
        <div ref={scrollRef} className="vn-members-scroll" tabIndex={0} role="region" aria-label="Members table, scrolls sideways">
          <table className="vn-members">
            <thead><tr><th scope="col">Name</th><th scope="col">Email</th><th scope="col">Role</th><th scope="col">Added</th></tr></thead>
            <tbody>
              {members.map((m) => (
                <tr key={m.id} className={cx(initial.menu === m.id && 'is-active')}>
                  <td><span className="vn-members-person"><Face person={m.invited ? { initials: '' } : m} />{m.invited ? 'Not signed in yet' : m.name}</span></td>
                  <td><a href={`mailto:${m.email}`} className="vn-members-email">{m.email}</a></td>
                  <td><Badge>{m.invited ? 'Invited' : m.role}</Badge></td>
                  <td className="vn-members-added">
                    {m.added}
                    {/* 23.9: only invited people can be removed in the MVP; owners can't remove themselves */}
                    {m.invited && (
                      <RowMenu
                        person={m}
                        isDesktop={isDesktop}
                        defaultOpen={initial.menu === m.id}
                        onRemove={() => onRemove(m)}
                        openSheet={openSheet}
                      />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Button className={(s) => cx('vn-add-member', 'motion-feedback-hover', 'motion-feedback-press', focusRing(s))} onPress={onAdd}>
          <Icon name="plus" />
          <span>Add member</span>
        </Button>
      </section>
      <section className="vn-wspanel-section vn-wspanel-actions" aria-labelledby="vn-wsp-actions">
        <h3 id="vn-wsp-actions" className="vn-wspanel-title">Actions</h3>
        {['Transfer ownership', 'Archive workspace', 'Delete workspace'].map((a) => (
          <Tip key={a} label={disabledTip} placement="bottom start">
            <Button aria-disabled="true" aria-description={disabledTip} className={(s) => cx('vn-wspanel-action', focusRing(s))}>{a}</Button>
          </Tip>
        ))}
      </section>
    </aside>
  );
}

function RowMenu({ person, isDesktop, defaultOpen, onRemove, openSheet }) {
  const label = `More for ${person.email}`;
  if (!isDesktop) {
    return (
      <Button aria-label={label} className={(s) => cx('vn-members-more', focusRing(s))} onPress={() => openSheet({ label: `${person.email} actions`, items: [{ id: 'remove', label: 'Remove member', icon: 'sheet-delete', danger: true }], onAction: onRemove })}>
        <Icon name="more-vertical" />
      </Button>
    );
  }
  return (
    <MenuTrigger defaultOpen={defaultOpen}>
      <Button aria-label={label} className={(s) => cx('vn-members-more', focusRing(s))}><Icon name="more-vertical" /></Button>
      <Popover placement="bottom end" offset={4} className="vn-menu-popover vn-menu-popover--icons motion-enter-pop motion-exit-pop">
        <Menu aria-label={`${person.email} actions`} className="vn-menu" onAction={onRemove}>
          <MenuItem id="remove" textValue="Remove member" className={(s) => cx('vn-menu-item', 'vn-menu-item--icon', 'is-danger', focusRing(s))}>
            <Icon name="trash" /><span className="vn-menu-item-label">Remove member</span>
          </MenuItem>
        </Menu>
      </Popover>
    </MenuTrigger>
  );
}

// 23.10: remove an invited person
export function RemoveMemberDialog({ person, onRemove, onClose }) {
  return (
    <ModalOverlay isOpen onOpenChange={(o) => !o && onClose()} isDismissable className="vn-scrim vn-scrim--dialog motion-enter-scrim motion-exit-scrim">
      <Modal className="vn-dialog vn-confirm motion-enter-dialog motion-exit-dialog">
        <Dialog role="alertdialog" className="vn-confirm-inner" aria-label={`Remove ${person.email}?`}>
          <div className="vn-dialog-top vn-dialog-top--link">
            <Heading slot="title" className="vn-dialog-title">{`Remove ${person.email}?`}</Heading>
            <Button className={(s) => cx('vn-icon-button', 'vn-icon-button--40', 'vn-icon-button--square', 'motion-feedback-hover', 'motion-feedback-press', focusRing(s))} aria-label="Close" onPress={onClose}><Icon name="close" /></Button>
          </div>
          <p className="vn-confirm-text">He won't be able to sign in to Startups. You can add him again later.</p>
          <div className="vn-confirm-bottom">
            <Button className={(s) => cx('vn-button-danger', 'motion-feedback-hover', 'motion-feedback-press', focusRing(s))} onPress={onRemove}>Remove</Button>
          </div>
        </Dialog>
      </Modal>
    </ModalOverlay>
  );
}

// 23.3 to 23.7: Add someone. An email (people of the organization are suggested 4 px under the field), a workspace role,
// the folders with everything inside them, one role for those folders. Add to workspace is off until there is an email
// and a folder. Then a confirmation: a sign-in link for someone from outside, none for someone from the organization.
const flat = (folders) => folders.filter((f) => !f.virtual);
const descendants = (f) => (f.children || []).flatMap((c) => [c.id, ...descendants(c)]);
const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

export function AddMemberDialog({ workspace, folders, initial = {}, onAdd, onClose, isMobile }) {
  const [step, setStep] = useState(initial.step || 'form');
  const [email, setEmail] = useState(initial.email || '');
  const [picked, setPicked] = useState(initial.picked ? orgPeople.find((p) => p.id === initial.picked) : null);
  const [role, setRole] = useState('Member');
  const [folderRole, setFolderRole] = useState('Editor');
  const [checked, setChecked] = useState(initial.checked || []);
  const [open, setOpen] = useState(initial.open || []);
  const [added, setAdded] = useState(initial.added || null);
  const tops = flat(folders);
  const byId = useMemo(() => {
    const m = {};
    const walk = (list, parent) => list.forEach((f) => { m[f.id] = { f, parent }; if (f.children) walk(f.children, f.id); });
    walk(tops, null);
    return m;
  }, [tops]);
  const included = (id) => { let p = byId[id]?.parent; while (p) { if (checked.includes(p)) return true; p = byId[p]?.parent; } return false; };
  const toggle = (f, on) => setChecked((c) => (on ? [...c.filter((x) => !descendants(f).includes(x)), f.id] : c.filter((x) => x !== f.id)));
  const canAdd = isEmail(email) && checked.length > 0;
  const suggestions = email.trim().length >= 1 && !picked ? orgPeople.filter((p) => `${p.name} ${p.email}`.toLowerCase().includes(email.trim().toLowerCase())) : [];
  const submit = () => {
    if (!canAdd) return;
    const person = picked || { email: email.trim() };
    setAdded(person);
    setStep(picked ? 'added-org' : 'added');
    onAdd(person, role);
  };
  const rows = [];
  const walk = (list, depth) => list.forEach((f) => {
    rows.push({ f, depth });
    if (open.includes(f.id) && f.children) walk(f.children, depth + 1);
  });
  walk(tops, 0);
  const firstName = (added?.name || added?.email || '').split(/[ .@]/)[0];
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  let body;
  if (step === 'form') {
    body = (
      <>
        <div className="vn-dialog-top vn-dialog-top--link">
          <Heading slot="title" className="vn-dialog-title">{`Add to ${workspace.name}`}</Heading>
          <Button className={(s) => cx('vn-icon-button', 'vn-icon-button--40', 'vn-icon-button--square', 'motion-feedback-hover', 'motion-feedback-press', focusRing(s))} aria-label="Close" onPress={onClose}><Icon name="close" /></Button>
        </div>
        <form className="vn-add-form" onSubmit={(e) => { e.preventDefault(); submit(); }}>
          <ComboBox
            className="vn-add-row"
            allowsCustomValue
            allowsEmptyCollection={false}
            inputValue={email}
            onInputChange={(v) => { setEmail(v); setPicked(null); }}
            onSelectionChange={(k) => { const p = orgPeople.find((x) => x.id === k); if (p) { setPicked(p); setEmail(p.email); } }}
            items={suggestions}
            menuTrigger="input"
            defaultOpen={initial.suggest}
            aria-label="Email"
          >
            <span className="vn-add-label" aria-hidden="true">Email</span>
            <Input className="vn-add-field" type="email" autoFocus={!isMobile && !initial.suggest && !initial.email} />
            <Popover placement="bottom start" offset={4} className="vn-menu-popover vn-add-suggest motion-enter-pop motion-exit-pop">
              <ListBox className="vn-menu" aria-label="People in your organization">
                {(p) => (
                  <ListBoxItem id={p.id} textValue={p.name} className={(s) => cx('vn-menu-item', 'vn-add-person', focusRing(s))}>
                    <Face person={p} size={32} />
                    <span className="vn-add-person-text"><span>{p.name}</span><span>{p.email}</span></span>
                  </ListBoxItem>
                )}
              </ListBox>
            </Popover>
          </ComboBox>
          <RoleSelect label="Workspace role" value={role} onChange={setRole} options={['Member', 'Moderator']} placeholderLook={!isEmail(email)} />
          <p className="vn-add-help" id="vn-add-help">Pick the folders this person can open.</p>
          <ul className="vn-add-tree" aria-describedby="vn-add-help">
            {rows.map(({ f, depth }) => {
              const inc = included(f.id);
              const kids = (f.children || []).length > 0;
              const isOpen = open.includes(f.id);
              return (
                <li key={f.id} className="vn-add-folder" style={{ '--depth': depth }}>
                  {kids
                    ? <Button aria-label={`${isOpen ? 'Collapse' : 'Expand'} ${f.name}`} aria-expanded={isOpen} className={(s) => cx('vn-add-chevron', isOpen && 'is-open', focusRing(s))} onPress={() => setOpen((o) => (isOpen ? o.filter((x) => x !== f.id) : [...o, f.id]))}><Icon name="chevron-down-small" /></Button>
                    : <span className="vn-add-chevron" aria-hidden="true" />}
                  <Checkbox className={(s) => cx('vn-fcheck', inc && 'is-included', focusRing(s))} isSelected={inc || checked.includes(f.id)} isDisabled={inc} onChange={(on) => toggle(f, on)}>
                    <span className="vn-fcheck-box" aria-hidden="true"><Icon name="check-small" /></span>
                    <span className="vn-fcheck-label">{f.name}</span>
                  </Checkbox>
                  {inc && <span className="vn-add-included">Included</span>}
                </li>
              );
            })}
          </ul>
          <RoleSelect label="Role in these folders" value={folderRole} onChange={setFolderRole} options={['Viewer', 'Editor', 'Owner']} />
          <div className="vn-add-bottom">
            <Button type="submit" isDisabled={!canAdd} className={(s) => cx('vn-button-primary', 'motion-feedback-hover', 'motion-feedback-press', focusRing(s))}>Add to workspace</Button>
          </div>
        </form>
      </>
    );
  } else {
    body = (
      <>
        <div className="vn-dialog-top vn-dialog-top--link">
          <Heading slot="title" className="vn-dialog-title">{`Added to ${workspace.name}`}</Heading>
          <Button className={(s) => cx('vn-icon-button', 'vn-icon-button--40', 'vn-icon-button--square', 'motion-feedback-hover', 'motion-feedback-press', focusRing(s))} aria-label="Close" onPress={onClose}><Icon name="close" /></Button>
        </div>
        {step === 'added'
          ? (
            <>
              <p className="vn-confirm-text">{`${cap(firstName)} can now sign in with Google. Send him the sign-in link.`}</p>
              <div className="vn-add-row vn-add-row--link">
                <span className="vn-add-label">Sign-in link</span>
                <span className="vn-add-field vn-add-link">
                  <span>{workspaceInfo.signInLink}</span>
                  <Button aria-label="Copy sign-in link" className={(s) => cx('vn-add-copy', focusRing(s))} onPress={() => { try { navigator.clipboard?.writeText(`https://${workspaceInfo.signInLink}`); } catch { /* no clipboard in some frames */ } }}>
                    <Icon name="copy" />
                  </Button>
                </span>
              </div>
            </>
          )
          : <p className="vn-confirm-text">{`${added.name} can open ${workspace.name} now. No sign-in link needed.`}</p>}
        <div className="vn-confirm-bottom">
          <Button className={(s) => cx('vn-button-primary', 'motion-feedback-hover', 'motion-feedback-press', focusRing(s))} onPress={onClose} autoFocus={step !== initial.step /* a scenario opened at this step shows no focus ring (23.6, 23.7) */}>Done</Button>
        </div>
      </>
    );
  }
  return (
    <ModalOverlay isOpen onOpenChange={(o) => !o && onClose()} isDismissable className="vn-scrim vn-scrim--dialog motion-enter-scrim motion-exit-scrim">
      <Modal className={cx('vn-dialog', 'vn-add', step !== 'form' && 'is-done', 'motion-enter-dialog', 'motion-exit-dialog')}>
        <Dialog className="vn-add-inner" aria-label={step === 'form' ? `Add to ${workspace.name}` : `Added to ${workspace.name}`}>{body}</Dialog>
      </Modal>
    </ModalOverlay>
  );
}

function RoleSelect({ label, value, onChange, options, placeholderLook }) {
  return (
    <Select className="vn-add-row" selectedKey={value} onSelectionChange={onChange}>
      <span className="vn-add-label" aria-hidden="true">{label}</span>
      <Button aria-label={label} className={(s) => cx('vn-add-field', 'vn-add-select', placeholderLook && 'is-placeholder', focusRing(s))}>
        <SelectValue />
        <Icon name="chevron-down-small" className="motion-feedback-rotate" />
      </Button>
      <Popover placement="bottom start" offset={4} className="vn-menu-popover vn-add-options motion-enter-pop motion-exit-pop">
        <ListBox className="vn-menu" aria-label={label}>
          {options.map((o) => <ListBoxItem key={o} id={o} textValue={o} className={(s) => cx('vn-menu-item', focusRing(s))}>{o}</ListBoxItem>)}
        </ListBox>
      </Popover>
    </Select>
  );
}
