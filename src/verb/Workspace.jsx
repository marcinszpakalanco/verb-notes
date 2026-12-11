import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  Button, Dialog, Keyboard, Menu, MenuItem, MenuTrigger, Modal, ModalOverlay, OverlayArrow, Popover, Separator,
  Tooltip, TooltipTrigger,
} from 'react-aria-components';
import { Icon } from './icons.jsx';
import { LogoJewel } from './Logo.jsx';
import { Onboarding } from './Onboarding.jsx';
import {
  NOTE_DATE, collaborators, folderName, folders as FOLDERS, me, notes as NOTES, recentNotes, specialFolders, workspaces,
} from './data.js';

const cx = (...a) => a.filter(Boolean).join(' ');
const focusRing = ({ isFocusVisible }) => (isFocusVisible ? 'effect-focus-neutral' : '');

// Desktop from 1024: the sidebar sits beside the note and collapses; below it is a drawer, menus on folders are a bottom sheet.
function useMedia(query) {
  const get = () => typeof window !== 'undefined' && window.matchMedia(query).matches;
  const [match, setMatch] = useState(get);
  useEffect(() => {
    const m = window.matchMedia(query);
    const on = () => setMatch(m.matches);
    on();
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, [query]);
  return match;
}

// A tooltip in the Verb Notes style (Figma "Tooltip": black, 14 px, an arrow). Hover or keyboard focus shows it.
function Tip({ label, children, placement = 'bottom', offset = 8, defaultOpen, isDisabled }) {
  return (
    <TooltipTrigger delay={500} closeDelay={0} defaultOpen={defaultOpen} isDisabled={isDisabled}>
      {children}
      <Tooltip placement={placement} offset={offset} className="vn-tooltip motion-enter-fade motion-exit-fade">
        <OverlayArrow className="vn-tooltip-arrow">
          <svg width={12} height={6} viewBox="0 0 12 6" aria-hidden="true"><path d="M0 0 L6 6 L12 0" /></svg>
        </OverlayArrow>
        {label}
      </Tooltip>
    </TooltipTrigger>
  );
}

// Serenity "button: icon", ghost, 40 or 32, full rounded unless square; a tooltip names the action
function IconButton({ icon, label, size = 40, square, onPress, tip = true, tipPlacement = 'bottom', className, iconSize, ...props }) {
  const button = (
    <Button
      aria-label={label}
      onPress={onPress}
      className={(s) => cx('vn-icon-button', `vn-icon-button--${size}`, square && 'vn-icon-button--square', 'motion-feedback-hover', focusRing(s), className)}
      {...props}
    >
      <Icon name={icon} size={iconSize} />
    </Button>
  );
  return tip ? <Tip label={label} placement={tipPlacement}>{button}</Tip> : button;
}

function WorkspaceLogo({ workspace, size = 28 }) {
  if (!workspace.logo) return <LogoJewel size={size} />;
  return <img className="vn-workspace-logo" src={workspace.logo} alt="" width={size} height={size} />;
}

// The workspace name and its switcher (3.1, 3.5, 3.6): opens 4 px below, ⌘1 to ⌘3 switch
function WorkspaceSwitcher({ workspace, onSwitch, defaultOpen, forceHover, compact }) {
  const labelRef = useRef(null);
  const [truncated, setTruncated] = useState(false);
  useLayoutEffect(() => {
    const el = labelRef.current;
    if (el) setTruncated(el.scrollWidth > el.clientWidth + 1);
  }, [workspace.name]);
  const [open, setOpen] = useState(!!defaultOpen);
  return (
    <MenuTrigger isOpen={open} onOpenChange={setOpen}>
      <Tip label={workspace.name} isDisabled={!truncated || open}>
        <Button
          aria-label={`Workspace: ${workspace.name}`}
          className={(s) => cx('vn-workspace-button', 'motion-feedback-hover', forceHover && 'is-hovered', compact && 'vn-workspace-button--compact', focusRing(s))}
        >
          <span className="vn-workspace-mark"><WorkspaceLogo workspace={workspace} /></span>
          <span ref={labelRef} className="vn-workspace-name">{workspace.name}</span>
          {open && <Icon name="chevron-up" className="vn-workspace-chevron" />}
        </Button>
      </Tip>
      <Popover placement="bottom start" offset={4} className="vn-menu-popover vn-menu-popover--workspaces motion-enter-pop motion-exit-pop">
        <Menu
          aria-label="Workspaces"
          autoFocus="first"
          className="vn-menu"
          selectionMode="single"
          selectedKeys={[workspace.id]}
          onAction={(key) => key !== 'all-workspaces' && onSwitch(key)}
        >
          {workspaces.map((w) => (
            <MenuItem key={w.id} id={w.id} textValue={w.name} className={(s) => cx('vn-menu-item', 'vn-menu-item--workspace', focusRing(s))}>
              {({ isSelected }) => (
                <>
                  <span className="vn-menu-item-logo"><WorkspaceLogo workspace={w} size={20} /></span>
                  <span className={cx('vn-menu-item-label', isSelected && 'is-current')}>{w.name}</span>
                  <Keyboard className="vn-shortcut" aria-label={`Command ${w.shortcut}`}>
                    <Icon name="cmd" size={20} />
                    <span>{w.shortcut}</span>
                  </Keyboard>
                </>
              )}
            </MenuItem>
          ))}
          <Separator className="vn-menu-separator" />
          <MenuItem id="all-workspaces" textValue="Workspaces" className={(s) => cx('vn-menu-item', focusRing(s))}>
            <Icon name="workspaces" />
            <span className="vn-menu-item-label">Workspaces</span>
          </MenuItem>
        </Menu>
      </Popover>
    </MenuTrigger>
  );
}

// The folder actions: a menu 4 px below the more button on desktop (3.4), a bottom sheet on touch (3.4.b)
const FOLDER_ACTIONS = [
  { id: 'new-note', label: 'New note', icon: 'file' },
  { id: 'add-subfolder', label: 'Add subfolder', icon: 'folder' },
  { id: 'rename', label: 'Rename', icon: 'edit' },
  { id: 'delete', label: 'Delete', icon: 'trash', danger: true },
];

// The note actions in Recent (the same more button as folders): Delete moves the note to Trash, so it can come back
const NOTE_ACTIONS = [
  { id: 'rename', label: 'Rename', icon: 'edit' },
  { id: 'archive', label: 'Archive', icon: 'archive' },
  { id: 'delete', label: 'Delete', icon: 'trash', danger: true },
];

function RowMenu({ folder, items = FOLDER_ACTIONS, onAction, defaultOpen, onOpenChange }) {
  return (
    <MenuTrigger defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      <Button aria-label={`More for ${folder.name}`} className={(s) => cx('vn-row-more', 'motion-feedback-hover', focusRing(s))}>
        <Icon name="more-vertical" />
      </Button>
      <Popover placement="bottom end" offset={4} className="vn-menu-popover motion-enter-pop motion-exit-pop">
        <Menu aria-label={`${folder.name} actions`} autoFocus="first" className="vn-menu" onAction={(key) => onAction(key, folder)}>
          {items.map((a) => (
            <MenuItem key={a.id} id={a.id} textValue={a.label} className={(s) => cx('vn-menu-item', 'vn-menu-item--compact', a.danger && 'is-danger', focusRing(s))}>
              <Icon name={a.icon} />
              <span className="vn-menu-item-label">{a.label}</span>
            </MenuItem>
          ))}
        </Menu>
      </Popover>
    </MenuTrigger>
  );
}

function RowSheet({ folder, items = FOLDER_ACTIONS, onAction, onClose }) {
  return (
    <ModalOverlay isOpen={!!folder} onOpenChange={(o) => !o && onClose()} isDismissable className="vn-scrim vn-scrim--sheet motion-enter-scrim motion-exit-scrim">
      <Modal className="vn-sheet motion-enter-sheet motion-exit-sheet">
        <Dialog className="vn-sheet-dialog" aria-label={folder ? `${folder.name} actions` : 'Actions'}>
          <div className="vn-sheet-handle" aria-hidden="true"><span /></div>
          <div className="vn-sheet-list">
            {items.map((a, i) => (
              <React.Fragment key={a.id}>
                {i > 0 && <span className="vn-sheet-divider" aria-hidden="true" />}
                <Button className={(s) => cx('vn-sheet-action', a.danger && 'is-danger', 'motion-feedback-hover', focusRing(s))} onPress={() => { onAction(a.id, folder); onClose(); }}>
                  <Icon name={a.icon} size={24} />
                  <span>{a.label}</span>
                </Button>
              </React.Fragment>
            ))}
          </div>
          <div className="vn-sheet-home" aria-hidden="true" />
        </Dialog>
      </Modal>
    </ModalOverlay>
  );
}

// The name field of a new folder, a new subfolder or a rename (3.3): Enter saves, Esc cancels
function NameField({ initial = '', depth = 0, icon = 'folder', label = 'Folder name', onSave, onCancel }) {
  const ref = useRef(null);
  const [value, setValue] = useState(initial);
  const done = useRef(false);
  useEffect(() => { ref.current?.focus(); ref.current?.select(); }, []);
  const finish = (save) => {
    if (done.current) return;
    done.current = true;
    const name = value.trim();
    if (save && name) onSave(name); else onCancel();
  };
  return (
    <div className="vn-row vn-row--field" style={{ '--depth': depth }}>
      <span className="vn-row-icon"><Icon name={icon} /></span>
      <input
        ref={ref}
        className="vn-row-input"
        aria-label={label}
        placeholder={label}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') finish(true);
          if (e.key === 'Escape') { e.stopPropagation(); finish(false); }
        }}
        onBlur={() => finish(true)}
      />
    </div>
  );
}

// One row of the expanded sidebar ("list: item", navigation text): 32 tall, icon 16, label 14
function NavRow({ icon, label, count, depth = 0, selected, current, onPress, menu, expanded }) {
  return (
    <div className={cx('vn-row', selected && 'is-selected', current && 'is-current', menu && 'has-menu')} style={{ '--depth': depth }}>
      <Button
        className={(s) => cx('vn-row-button', 'motion-feedback-hover', focusRing(s))}
        onPress={onPress}
        aria-current={selected ? 'page' : undefined}
        aria-expanded={expanded}
      >
        <span className="vn-row-icon"><Icon name={icon} /></span>
        <span className="vn-row-label">{label}</span>
        {count != null && <span className="vn-row-count" aria-label={`${count} notes`}>{count}</span>}
      </Button>
      {menu}
    </div>
  );
}

function SidebarExpanded({ ws, mode, onCollapse, onCloseDrawer }) {
  const { state, set, actions, isDesktop } = ws;
  const [foldersHover, setFoldersHover] = useState(false);
  const showAdd = !isDesktop || foldersHover || state.force === 'folders';

  const folderRows = (list, depth) => list.flatMap((f) => {
    const isOpen = state.expanded.includes(f.id);
    const rows = [];
    if (state.renaming === f.id) {
      rows.push(<NameField key={f.id} depth={depth} initial={f.name} onSave={(n) => actions.renameFolder(f.id, n)} onCancel={() => set({ renaming: null })} />);
    } else {
      rows.push(
        <NavRow
          key={f.id}
          icon="folder"
          label={f.name}
          count={f.count}
          depth={depth}
          current={state.currentFolder === f.id}
          expanded={f.children?.length ? isOpen : undefined}
          onPress={() => actions.pressFolder(f)}
          menu={f.id === 'all' ? null : isDesktop
            ? <RowMenu folder={f} onAction={actions.folderAction} defaultOpen={state.folderMenu === f.id} />
            : <Button aria-label={`More for ${f.name}`} className={(s) => cx('vn-row-more', focusRing(s))} onPress={() => set({ folderSheet: f.id })}><Icon name="more-vertical" /></Button>}
        />,
      );
    }
    if (isOpen && f.children) rows.push(...folderRows(f.children, depth + 1));
    if (state.newFolder && state.newFolder.parent === f.id) {
      rows.push(<NameField key={`new-${f.id}`} depth={depth + 1} onSave={(n) => actions.addFolder(n, f.id)} onCancel={() => set({ newFolder: null })} />);
    }
    return rows;
  });

  return (
    <nav className={cx('vn-sidebar', `vn-sidebar--${mode}`)} aria-label="Sidebar">
      <div className="vn-sidebar-header">
        <WorkspaceSwitcher workspace={ws.workspace} onSwitch={actions.switchWorkspace} defaultOpen={mode !== 'drawer' && state.switcherOpen} forceHover={mode !== 'drawer' && state.force === 'workspace'} />
        {mode === 'drawer'
          ? <IconButton icon="sidebar" label="Close sidebar" square onPress={onCloseDrawer} tip={false} className="vn-sidebar-toggle is-visible" />
          : <IconButton icon="sidebar" label="Collapse sidebar" square onPress={onCollapse} tipPlacement="bottom" className={cx('vn-sidebar-toggle', state.noteId && 'is-visible')} />}
      </div>
      <div className="vn-sidebar-menu">
        <div className="vn-sidebar-tree">
          <section className="vn-nav-group" aria-labelledby="vn-recent">
            <h2 id="vn-recent" className="vn-nav-label">Recent</h2>
            <div className="vn-nav-list">
              {state.recent.map((id) => {
                const note = { id, name: ws.notes[id].title };
                if (state.renamingNote === id) {
                  return <NameField key={id} icon="file" label="Note name" initial={note.name} onSave={(n) => actions.renameNote(id, n)} onCancel={() => set({ renamingNote: null })} />;
                }
                return (
                  <NavRow
                    key={id}
                    icon="file"
                    label={note.name}
                    selected={state.noteId === id}
                    current={state.noteId === id}
                    onPress={() => actions.openNote(id)}
                    menu={isDesktop
                      ? <RowMenu folder={note} items={NOTE_ACTIONS} onAction={actions.noteAction} defaultOpen={state.noteMenu === id} />
                      : <Button aria-label={`More for ${note.name}`} className={(s) => cx('vn-row-more', focusRing(s))} onPress={() => set({ noteSheet: id })}><Icon name="more-vertical" /></Button>}
                  />
                );
              })}
            </div>
          </section>
          <section className="vn-nav-group" aria-labelledby="vn-folders" onPointerEnter={() => setFoldersHover(true)} onPointerLeave={() => setFoldersHover(false)} onFocus={() => setFoldersHover(true)}>
            <div className="vn-nav-label-row">
              <h2 id="vn-folders" className="vn-nav-label">Folders</h2>
              <IconButton
                icon="plus"
                label="Add folder"
                size={20}
                iconSize={12}
                square
                onPress={() => actions.startNewFolder(null)}
                className={cx('vn-nav-add', showAdd && 'is-visible')}
              />
            </div>
            <div className="vn-nav-list">
              {folderRows(state.folders, 0)}
              {state.newFolder && state.newFolder.parent === null && (
                <NameField key="new-root" onSave={(n) => actions.addFolder(n, null)} onCancel={() => set({ newFolder: null })} />
              )}
            </div>
          </section>
        </div>
        <section className="vn-nav-group vn-nav-group--special" aria-label="Special folders">
          <div className="vn-nav-list">
            {specialFolders.map((s) => {
              const isOpen = state.expanded.includes(s.id);
              return (
                <React.Fragment key={s.id}>
                  <NavRow icon={s.icon} label={s.name} expanded={isOpen} current={state.currentFolder === s.id} onPress={() => actions.pressFolder(s)} />
                  {isOpen && state.special[s.id].map((id) => (
                    <NavRow key={id} icon="file" label={ws.notes[id].title} depth={1} selected={state.noteId === id} onPress={() => actions.openNote(id, { keepRecent: true })} />
                  ))}
                </React.Fragment>
              );
            })}
          </div>
        </section>
      </div>
    </nav>
  );
}

// The collapsed sidebar (4.0 to 4.3): icons only, names in a tooltip to the right; desktop only
function SidebarCollapsed({ ws }) {
  const { state, actions } = ws;
  const [logoHover, setLogoHover] = useState(false);
  const item = (key, icon, label, onPress, selected) => (
    <Tip key={key} label={label} placement="right" offset={10} defaultOpen={state.tooltip === key}>
      <Button
        aria-label={label}
        aria-current={selected ? 'page' : undefined}
        className={(s) => cx('vn-rail-button', selected && 'is-selected', 'motion-feedback-hover', focusRing(s))}
        onPress={onPress}
      >
        <Icon name={icon} />
      </Button>
    </Tip>
  );
  return (
    <nav className="vn-sidebar vn-sidebar--collapsed" aria-label="Sidebar">
      <div className="vn-rail">
        <div className="vn-rail-logo" onPointerEnter={() => setLogoHover(true)} onPointerLeave={() => setLogoHover(false)}>
          <Tip label="Expand sidebar" placement="right" offset={10}>
            <Button aria-label="Expand sidebar" className={(s) => cx('vn-rail-expand', logoHover && 'is-hovered', 'motion-feedback-hover', focusRing(s))} onPress={actions.expandSidebar}>
              <span className="vn-rail-expand-logo"><WorkspaceLogo workspace={ws.workspace} /></span>
              <span className="vn-rail-expand-icon"><Icon name="sidebar" /></span>
            </Button>
          </Tip>
        </div>
        <div className="vn-rail-group" role="group" aria-label="Recent">
          {state.recent.map((id) => item(`note:${id}`, 'file', ws.notes[id].title, () => actions.openNote(id), state.noteId === id))}
        </div>
        <div className="vn-rail-group" role="group" aria-label="Folders">
          {state.folders.filter((f) => f.inCollapsed !== false).map((f) => item(`folder:${f.id}`, 'folder', f.name, () => actions.expandWithFolder(f.id)))}
        </div>
        <div className="vn-rail-group vn-rail-group--special" role="group" aria-label="Special folders">
          {specialFolders.map((s) => item(`special:${s.id}`, s.icon, s.name, () => actions.expandWithFolder(s.id)))}
        </div>
      </div>
    </nav>
  );
}

function Avatars() {
  return (
    <div className="vn-avatars" aria-label={`In this note: ${collaborators.map((c) => c.name).join(', ')}`} role="img">
      {collaborators.map((c, i) => (
        <span key={c.name} className="vn-avatar vn-avatar--20" style={{ zIndex: collaborators.length - i }}>
          <img src={c.avatar} alt="" />
          {c.online && <span className="vn-presence-dot" aria-hidden="true" />}
        </span>
      ))}
    </div>
  );
}

function NoteMeta() {
  return (
    <div className="vn-note-meta">
      <span className="vn-note-date">{NOTE_DATE}</span>
      <Avatars />
    </div>
  );
}

// The search field of the top bar (Serenity "search field", 36, fully rounded, with the filter button); search arrives with section 14
function SearchBox() {
  const [focus, setFocus] = useState(null);
  return (
    <div className={cx('vn-search', focus === 'keyboard' && 'effect-focus-neutral')} role="search" data-focus-within={focus ? '' : undefined}>
      <input
        className="vn-search-input"
        type="search"
        placeholder="Search"
        aria-label="Search notes"
        onFocus={(e) => setFocus(e.target.matches(':focus-visible') ? 'keyboard' : 'pointer')}
        onBlur={() => setFocus(null)}
      />
      <IconButton icon="filter" label="Filters" size={32} />
    </div>
  );
}

function TopBar({ ws }) {
  const { state, set, actions, isDesktop, isMobile } = ws;
  const note = state.noteId && ws.notes[state.noteId];
  const crumb = note && note.folder && !['private'].includes(note.folder) ? folderName(note.folder, state.folders) : null;
  return (
    <header className="vn-topbar">
      <div className="vn-topbar-left">
        {!isDesktop && (
          <>
            <IconButton icon="menu" label="Open sidebar" square onPress={() => set({ drawerOpen: true })} tip={false} />
            <WorkspaceSwitcher workspace={ws.workspace} onSwitch={actions.switchWorkspace} defaultOpen={state.switcherOpen} forceHover={state.force === 'workspace'} compact />
          </>
        )}
        {isDesktop && (
          <SearchBox />
        )}
        {isDesktop && crumb && (
          <nav aria-label="Breadcrumbs" className="vn-breadcrumbs">
            <Button className={(s) => cx('vn-crumb', 'motion-feedback-hover', focusRing(s))} onPress={() => actions.pressFolder({ id: note.folder })}>{crumb}</Button>
            <span className="vn-crumb-sep" aria-hidden="true">/</span>
          </nav>
        )}
        {!isMobile && note && <NoteMeta />}
      </div>
      <div className="vn-topbar-right">
        {!isDesktop && !isMobile && <IconButton icon="search" label="Search" />}
        {!isMobile && (
          <>
            <IconButton icon="plus" label="New note" onPress={() => actions.newNote(note?.folder && note.folder !== 'private' ? note.folder : null)} />
            <IconButton icon="share" label="Share" />
            <IconButton icon="stars" label="Copilot" />
          </>
        )}
        <IconButton icon="more-vertical" label="More" />
        <span className="vn-topbar-avatar">
          <span className="vn-avatar vn-avatar--32"><img src={me.avatar} alt={me.name} /></span>
        </span>
      </div>
    </header>
  );
}

const TOOLBAR = [
  ['bold', 'Bold'], ['italic', 'Italic'], ['underline', 'Underline'], ['strike', 'Strikethrough'],
  ['numbered', 'Numbered list'], ['bullets', 'Bulleted list'], ['table', 'Table'], ['image', 'Image'], ['link', 'Link'],
];

// The text toolbar at the bottom of a note (Figma "text-editor-02"); its actions arrive with section 7
function EditorToolbar() {
  return (
    <div className="vn-editor-toolbar" role="toolbar" aria-label="Text formatting">
      <Button className={(s) => cx('vn-style-button', 'motion-feedback-hover', focusRing(s))} aria-label="Text style: Body">
        <span>Body</span>
        <Icon name="chevron-down" />
      </Button>
      {TOOLBAR.map(([icon, label]) => <IconButton key={icon} icon={icon} label={label} size={32} tipPlacement="top" />)}
    </div>
  );
}

function NoteView({ ws }) {
  const { state, actions, isMobile } = ws;
  const note = ws.notes[state.noteId];
  return (
    <article key={state.noteId} className="vn-note motion-enter-fade" aria-label={note.title}>
      {isMobile && <NoteMeta />}
      <div className="vn-note-content">
        <h1 className={note.heading ? 'vn-note-title vn-note-title--heading' : 'vn-note-title'}>{note.title}</h1>
        {note.body.length === 0 && <p className="vn-note-placeholder">Start writing</p>}
        {note.body.map((p, i) => (
          <p key={i}>
            {Array.isArray(p) ? p.map((part, j) => (typeof part === 'string' ? part : (
              <Button key={j} className={(s) => cx('vn-inline-link', focusRing(s))} onPress={actions.replayTour}>{part.video}</Button>
            ))) : p}
          </p>
        ))}
      </div>
      <EditorToolbar />
    </article>
  );
}

function EmptyState() {
  return (
    <div className="vn-empty motion-enter-fade">
      <span className="vn-empty-icon"><Icon name="file32" /></span>
      <div className="vn-empty-text">
        <p className="vn-empty-title">Select a note from the sidebar</p>
        <p className="vn-empty-hint">Browse folders or use search to find a note</p>
      </div>
    </div>
  );
}

// Finds a folder in a tree and returns a new tree changed by fn (fn returns the new folder, or null to remove it)
function mapTree(list, id, fn) {
  return list.flatMap((f) => {
    if (f.id === id) { const r = fn(f); return r ? [r] : []; }
    return [f.children ? { ...f, children: mapTree(f.children, id, fn) } : f];
  });
}

let uid = 0;
const newId = (p) => `${p}-${Date.now().toString(36)}-${(uid += 1)}`;

/* The Verb Notes app: the sidebar, the top bar, a note or the empty state, the onboarding pop-up.
   initial: the state a scenario opens in (see App.jsx). */
export function Workspace({ initial = {} }) {
  const isDesktop = useMedia('(min-width: 1024px)');
  const isMobile = useMedia('(max-width: 767px)');
  const [notes, setNotes] = useState(NOTES);
  const [state, setState] = useState(() => ({
    workspaceId: 'startups',
    recent: recentNotes,
    noteId: null,
    folders: FOLDERS,
    expanded: [],
    currentFolder: null,
    sidebar: 'expanded',
    drawerOpen: false,
    onboarding: null,
    newFolder: null,
    renaming: null,
    renamingNote: null,
    folderSheet: null,
    noteSheet: null,
    noteMenu: null,
    special: Object.fromEntries(specialFolders.map((f) => [f.id, f.notes])),
    folderMenu: null,
    switcherOpen: false,
    tooltip: null,
    force: null,
    workspaceName: null,
    ...initial,
  }));
  const set = (patch) => setState((s) => ({ ...s, ...(typeof patch === 'function' ? patch(s) : patch) }));
  const base = workspaces.find((w) => w.id === state.workspaceId);
  const workspace = state.workspaceName && state.workspaceId === 'startups' ? { ...base, name: state.workspaceName } : base;

  const actions = useMemo(() => ({
    openNote(id) {
      set((s) => ({ noteId: id, drawerOpen: false, force: null }));
    },
    pressFolder(f) {
      set((s) => {
        const has = (f.children && f.children.length) || f.notes;
        const expanded = has ? (s.expanded.includes(f.id) ? s.expanded.filter((x) => x !== f.id) : [...s.expanded, f.id]) : s.expanded;
        return { expanded, currentFolder: f.id, force: null };
      });
    },
    expandWithFolder(id) {
      set((s) => ({ sidebar: 'expanded', expanded: s.expanded.includes(id) ? s.expanded : [...s.expanded, id], tooltip: null }));
    },
    expandSidebar() { set({ sidebar: 'expanded', tooltip: null }); },
    collapseSidebar() { set({ sidebar: 'collapsed', switcherOpen: false }); },
    switchWorkspace(id) { set({ workspaceId: id, switcherOpen: false }); },
    startNewFolder(parent) {
      set((s) => ({ newFolder: { parent }, expanded: parent && !s.expanded.includes(parent) ? [...s.expanded, parent] : s.expanded, force: null }));
    },
    addFolder(name, parent) {
      set((s) => {
        const folder = { id: newId('folder'), name };
        const folders = parent === null ? [...s.folders, folder] : mapTree(s.folders, parent, (f) => ({ ...f, children: [...(f.children || []), folder] }));
        return { folders, newFolder: null };
      });
    },
    renameFolder(id, name) { set((s) => ({ folders: mapTree(s.folders, id, (f) => ({ ...f, name })), renaming: null })); },
    deleteFolder(id) { set((s) => ({ folders: mapTree(s.folders, id, () => null), currentFolder: s.currentFolder === id ? null : s.currentFolder })); },
    newNote(folder) {
      const id = newId('note');
      setNotes((n) => ({ ...n, [id]: { title: 'Untitled', folder, body: [] } }));
      set((s) => ({ recent: [id, ...s.recent].slice(0, 5), noteId: id, drawerOpen: false }));
    },
    renameNote(id, title) {
      setNotes((n) => ({ ...n, [id]: { ...n[id], title } }));
      set({ renamingNote: null });
    },
    // Archive and Delete take the note out of Recent and into Archive or Trash
    moveNote(id, to) {
      setNotes((n) => ({ ...n, [id]: { ...n[id], folder: to } }));
      set((s) => ({
        recent: s.recent.filter((x) => x !== id),
        noteId: s.noteId === id ? null : s.noteId,
        special: { ...s.special, [to]: [id, ...s.special[to].filter((x) => x !== id)] },
      }));
    },
    noteAction(key, note) {
      if (key === 'rename') set({ renamingNote: note.id });
      if (key === 'archive') actions.moveNote(note.id, 'archive');
      if (key === 'delete') actions.moveNote(note.id, 'trash');
    },
    folderAction(key, folder) {
      if (key === 'new-note') actions.newNote(folder.id);
      if (key === 'add-subfolder') actions.startNewFolder(folder.id);
      if (key === 'rename') set({ renaming: folder.id });
      if (key === 'delete') actions.deleteFolder(folder.id);
    },
    replayTour() { set({ onboarding: 'intro' }); },
  }), []);

  // ⌘1 to ⌘3 switch the workspace (the shortcuts in the switcher)
  useEffect(() => {
    const onKey = (e) => {
      if (!(e.metaKey || e.ctrlKey)) return;
      const w = workspaces.find((x) => x.shortcut === e.key);
      if (w) { e.preventDefault(); actions.switchWorkspace(w.id); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [actions]);

  const ws = { state, set, actions, notes, workspace, isDesktop, isMobile };
  const collapsed = isDesktop && state.sidebar === 'collapsed';
  const sheetFolder = state.folderSheet && (function find(list) { for (const f of list) { if (f.id === state.folderSheet) return f; const c = f.children && find(f.children); if (c) return c; } return null; })(state.folders);

  return (
    <div className={cx('vn-app', collapsed && 'is-collapsed')}>
      {isDesktop && (
        <div className="vn-sidebar-slot">
          {collapsed ? <SidebarCollapsed ws={ws} /> : <SidebarExpanded ws={ws} mode="inline" onCollapse={actions.collapseSidebar} />}
        </div>
      )}
      <div className="vn-main">
        <TopBar ws={ws} />
        <main className="vn-body">
          {state.noteId ? <NoteView ws={ws} /> : <EmptyState />}
        </main>
      </div>

      {!isDesktop && (
        <ModalOverlay isOpen={state.drawerOpen} onOpenChange={(o) => set({ drawerOpen: o })} isDismissable className="vn-scrim motion-enter-scrim motion-exit-scrim">
          <Modal className="vn-drawer motion-enter-sheet motion-exit-sheet" data-motion-edge="start">
            <Dialog aria-label="Sidebar" className="vn-drawer-dialog">
              <SidebarExpanded ws={ws} mode="drawer" onCloseDrawer={() => set({ drawerOpen: false })} />
            </Dialog>
          </Modal>
        </ModalOverlay>
      )}
      {!isDesktop && <RowSheet folder={sheetFolder} onAction={actions.folderAction} onClose={() => set({ folderSheet: null })} />}
      {!isDesktop && (
        <RowSheet
          folder={state.noteSheet ? { id: state.noteSheet, name: notes[state.noteSheet].title } : null}
          items={NOTE_ACTIONS}
          onAction={actions.noteAction}
          onClose={() => set({ noteSheet: null })}
        />
      )}

      <Onboarding
        state={state.onboarding}
        workspace={workspace}
        isMobile={isMobile}
        onPlay={() => set({ onboarding: 'playing' })}
        onClose={() => set({ onboarding: null })}
      />
    </div>
  );
}
