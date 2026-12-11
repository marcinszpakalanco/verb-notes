import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  Button, Dialog, Keyboard, Menu, MenuItem, MenuTrigger, Modal, ModalOverlay, OverlayArrow, Popover, Separator,
  Tooltip, TooltipTrigger,
} from 'react-aria-components';
import { Icon } from './icons.jsx';
import { LogoJewel } from './Logo.jsx';
import { Onboarding } from './Onboarding.jsx';
import { Editor, MarkdownView, markdownTitle, markdownToHtml, noteToMarkdown } from './Editor.jsx';
import {
  NOTE_DATE, SPECIAL_COPY, collaborators, edgeNotes, folders as FOLDERS, me, moreFolders, notes as NOTES, recentNotes, specialFolders, workspaces,
} from './data.js';

const cx = (...a) => a.filter(Boolean).join(' ');
const focusRing = ({ isFocusVisible }) => (isFocusVisible ? 'effect-focus-neutral' : '');
const FOLDER_LIMIT = 12; // the tree ends with View more past this many folders (5.6)
const PRIVATE_NOTES_LIMIT = 6; // and Private past this many loose notes (5.2)
const SPECIAL_TOP_ROWS = 12; // Private longer than this moves the special block to the top (5.7)
const NOTES_LIMIT = 20; // a folder lists this many notes, then View more

// Every note of a folder and its subfolders; All holds every note of the tree
const notesIn = (f) => [...(f.notes || []), ...(f.children || []).flatMap(notesIn)];
// All: the notes that are in no folder yet (a new note with no folder in context), then every folder's notes
const allNotes = (folders) => folders.flatMap((f) => (f.virtual ? f.notes || [] : notesIn(f)));
// The empty state of a folder with no notes (Meeting notes)
const EMPTY_FOLDER = { emptyTitle: 'This folder is empty', emptyHint: 'Notes you add to this folder will appear here.' };

// Desktop from 1024: the sidebar sits beside the note and collapses; below it is a drawer, menus are a bottom sheet.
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

// A tooltip in the Verb Notes style (Figma "Tooltip": black, 14 px, an arrow that touches the bubble)
export function Tip({ label, children, placement = 'bottom', offset = 8, defaultOpen, isDisabled }) {
  return (
    <TooltipTrigger delay={500} closeDelay={0} defaultOpen={defaultOpen} isDisabled={isDisabled}>
      {children}
      <Tooltip placement={placement} offset={offset} className="vn-tooltip motion-enter-fade motion-exit-fade">
        <OverlayArrow className="vn-tooltip-arrow">
          {({ placement: p }) => (p === 'left' || p === 'right'
            // Sideways the arrow is 6 wide and 12 tall (Figma "triangle" 12 × 6)
            ? <svg width={6} height={12} viewBox="0 0 6 12" aria-hidden="true"><path d={p === 'right' ? 'M6 0 L0 6 L6 12 Z' : 'M0 0 L6 6 L0 12 Z'} /></svg>
            : <svg width={12} height={6} viewBox="0 0 12 6" aria-hidden="true"><path d={p === 'bottom' ? 'M0 6 L6 0 L12 6 Z' : 'M0 0 L6 6 L12 0 Z'} /></svg>)}
        </OverlayArrow>
        {label}
      </Tooltip>
    </TooltipTrigger>
  );
}

// Serenity "button: icon", ghost, 40, 32 or 20, full rounded unless square; a tooltip names the action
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
      <Popover placement="bottom start" offset={4} containerPadding={8} className="vn-menu-popover vn-menu-popover--workspaces motion-enter-pop motion-exit-pop">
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

// The actions of a row: a menu 4 px below its more button on desktop (3.4), a bottom sheet on touch (3.4.b)
const FOLDER_ACTIONS = [
  { id: 'new-note', label: 'New note', icon: 'file' },
  { id: 'add-subfolder', label: 'Add subfolder', icon: 'folder' },
  { id: 'rename', label: 'Rename', icon: 'edit' },
  { id: 'delete', label: 'Delete', icon: 'trash', danger: true },
];
// Notes (Recent and the tree): Delete moves the note to Trash, so it can come back
const NOTE_ACTIONS = [
  { id: 'rename', label: 'Rename', icon: 'edit' },
  { id: 'archive', label: 'Archive', icon: 'archive' },
  { id: 'delete', label: 'Delete', icon: 'trash', danger: true },
];
// The Trash row (5.1)
const TRASH_ACTIONS = [
  { id: 'empty-trash', label: 'Empty trash', icon: 'trash', danger: true },
  { id: 'restore-all', label: 'Restore all', icon: 'restore' },
];
// The view of a note (6.3), from the more button of the top bar
const VIEW_ACTIONS = [
  { id: 'rich', label: 'Rich text', icon: 'text' },
  { id: 'markdown', label: 'Markdown', icon: 'code' },
];

function MenuItems({ items, selected }) {
  return items.map((a) => (
    <MenuItem key={a.id} id={a.id} textValue={a.label} className={(s) => cx('vn-menu-item', 'vn-menu-item--icon', a.danger && 'is-danger', focusRing(s))}>
      <Icon name={a.icon} />
      <span className={cx('vn-menu-item-label', selected === a.id && 'is-current')}>{a.label}</span>
    </MenuItem>
  ));
}

// Where Figma puts the menu: under the row and flush with its right edge (3.4); Trash under its more button (5.1). The more
// button is 24 tall in a 32 row and 8 from its right edge, so these offsets land the menu 4 px below the row.
const ROW_MENU_PLACEMENT = { row: { placement: 'bottom end', offset: 8, crossOffset: 8 }, button: { placement: 'bottom start', offset: 8, crossOffset: -4 } };

function RowMenu({ item, items, onAction, defaultOpen, align = 'row' }) {
  const place = ROW_MENU_PLACEMENT[align];
  return (
    <MenuTrigger defaultOpen={defaultOpen}>
      <Button aria-label={`More for ${item.name}`} className={(s) => cx('vn-row-more', 'motion-feedback-hover', focusRing(s))}>
        <Icon name="more-vertical" />
      </Button>
      <Popover {...place} containerPadding={0} className="vn-menu-popover vn-menu-popover--icons motion-enter-pop motion-exit-pop">
        <Menu aria-label={`${item.name} actions`} autoFocus="first" className="vn-menu" onAction={(key) => onAction(key, item)}>
          <MenuItems items={items} />
        </Menu>
      </Popover>
    </MenuTrigger>
  );
}

function Sheet({ sheet, onClose }) {
  return (
    <ModalOverlay isOpen={!!sheet} onOpenChange={(o) => !o && onClose()} isDismissable className="vn-scrim vn-scrim--sheet motion-enter-scrim motion-exit-scrim">
      <Modal className="vn-sheet motion-enter-sheet motion-exit-sheet">
        <Dialog className="vn-sheet-dialog" aria-label={sheet ? sheet.label : 'Actions'}>
          <div className="vn-sheet-handle" aria-hidden="true"><span /></div>
          <div className="vn-sheet-list">
            {sheet?.items.map((a, i) => (
              <React.Fragment key={a.id}>
                {i > 0 && <span className="vn-sheet-divider" aria-hidden="true" />}
                <Button className={(s) => cx('vn-sheet-action', a.danger && 'is-danger', 'motion-feedback-hover', focusRing(s))} onPress={() => { onClose(); sheet.onAction(a.id); }}>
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
function NavRow({ icon, label, count, depth = 0, selected, onPress, menu, expanded, quiet }) {
  return (
    <div className={cx('vn-row', selected && 'is-selected', menu && 'has-menu', quiet && 'is-quiet')} style={{ '--depth': depth }}>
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

// Every node of both trees, by id: the folders and the special folders
function indexTree(folders, special) {
  const map = {};
  const walk = (list, parents) => list.forEach((n) => { map[n.id] = { node: n, path: [...parents, n] }; if (n.children) walk(n.children, [...parents, n]); });
  walk(folders, []);
  walk(special, []);
  return map;
}

function SidebarExpanded({ ws, mode, onCollapse, onCloseDrawer }) {
  const { state, set, actions, isDesktop, tree, notes } = ws;
  const [foldersHover, setFoldersHover] = useState(false);
  const scrollRef = useRef(null);
  const [fade, setFade] = useState(false);
  const showAdd = !isDesktop || foldersHover || state.force === 'folders';
  const openNote = state.noteId && notes[state.noteId];
  const notePath = openNote ? (tree[openNote.folder]?.path || []) : [];
  const noteInView = notePath.length > 0 && notePath.every((n) => state.expanded.includes(n.id));
  const isSelectedFolder = (id) => state.selectedFolder === id
    // a note opened from Recent marks its folder (6.0); not a special folder, and not when the tree shows the note itself
    || (!state.selectedFolder && openNote && openNote.folder === id && !noteInView && !tree[id]?.node.icon);

  // The tree scrolls and fades out at its bottom edge when it is longer than the space (5.5)
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return undefined;
    const check = () => setFade(el.scrollHeight - el.scrollTop - el.clientHeight > 1);
    check();
    el.addEventListener('scroll', check);
    const ro = new ResizeObserver(check);
    ro.observe(el);
    Array.from(el.children).forEach((c) => ro.observe(c));
    return () => { el.removeEventListener('scroll', check); ro.disconnect(); };
  });

  const menuFor = (item, items, onAction, defaultOpen, align) => (isDesktop
    ? <RowMenu item={item} items={items} onAction={onAction} defaultOpen={defaultOpen} align={align} />
    : <Button aria-label={`More for ${item.name}`} className={(s) => cx('vn-row-more', focusRing(s))} onPress={() => set({ sheet: { label: `${item.name} actions`, items, onAction: (key) => onAction(key, item) } })}><Icon name="more-vertical" /></Button>);

  const noteRow = (id, depth) => {
    const note = notes[id];
    if (!note) return null;
    if (state.renamingNote === id) {
      return <NameField key={id} depth={depth} icon="file" label="Note name" initial={note.title} onSave={(n) => actions.renameNote(id, n)} onCancel={() => set({ renamingNote: null })} />;
    }
    const inTrash = note.folder === 'trash';
    return (
      <NavRow
        key={id}
        icon="file"
        label={note.title}
        depth={depth}
        selected={state.noteId === id}
        onPress={() => actions.openNote(id, { fromTree: true })}
        menu={inTrash ? null : menuFor({ id, name: note.title }, NOTE_ACTIONS, actions.noteAction, state.noteMenu === id)}
      />
    );
  };

  // A folder or special folder and, when it is open, its subfolders, its notes and a name field
  const nodeRows = (f, depth, special) => {
    const isOpen = state.expanded.includes(f.id);
    const rows = [];
    if (state.renaming === f.id) {
      rows.push(<NameField key={f.id} depth={depth} initial={f.name} onSave={(n) => actions.renameFolder(f.id, n)} onCancel={() => set({ renaming: null })} />);
    } else {
      const hasContent = f.virtual || (f.children?.length || 0) + (f.notes?.length || 0) > 0;
      const count = special ? null : (f.virtual ? allNotes(state.folders) : notesIn(f)).length || null;
      let menu = null;
      if (special && f.menu) menu = menuFor(f, TRASH_ACTIONS, actions.trashAction, state.trashMenu, 'button');
      else if (!special && f.id !== 'all') menu = menuFor(f, FOLDER_ACTIONS, actions.folderAction, state.folderMenu === f.id);
      rows.push(
        <NavRow
          key={f.id}
          icon={special ? f.icon : 'folder'}
          label={f.name}
          count={count}
          depth={depth}
          selected={isSelectedFolder(f.id)}
          expanded={special || hasContent ? isOpen : undefined}
          onPress={() => actions.pressFolder(f, special)}
          menu={menu}
        />,
      );
    }
    if (isOpen) {
      (f.children || []).forEach((c) => rows.push(...nodeRows(c, depth + 1, false)));
      const list = f.virtual ? allNotes(state.folders) : f.notes || [];
      const limit = f.id === 'private' ? (state.showAllPrivate ? Infinity : PRIVATE_NOTES_LIMIT) : (state.showAllIn.includes(f.id) ? Infinity : NOTES_LIMIT);
      list.slice(0, limit).forEach((id) => rows.push(noteRow(id, depth + 1)));
      if (list.length > limit) {
        rows.push(<ViewMore key={`more-${f.id}`} depth={depth + 1} onPress={() => (f.id === 'private' ? set({ showAllPrivate: true }) : set((s) => ({ showAllIn: [...s.showAllIn, f.id] })))} />);
      }
    }
    if (state.newFolder && state.newFolder.parent === f.id) {
      rows.push(<NameField key={`new-${f.id}`} depth={depth + 1} onSave={(n) => actions.addFolder(n, f.id)} onCancel={() => set({ newFolder: null })} />);
    }
    return rows;
  };

  const visibleFolders = state.showAllFolders ? state.folders : state.folders.slice(0, FOLDER_LIMIT);
  const hiddenFolders = state.folders.length - visibleFolders.length;
  const specialRows = state.special.flatMap((s) => nodeRows(s, 0, true));
  // Private holding a long tree moves the special block to the top, and the folder tree scrolls out of view (5.2, 5.7)
  const specialTop = state.expanded.includes('private') && specialRows.length > SPECIAL_TOP_ROWS;

  // When Private opens long, the list scrolls so the special block starts at the top; Recent and Folders stay above it,
  // one scroll up (5.7)
  const specialRef = useRef(null);
  useLayoutEffect(() => {
    if (!specialTop || !scrollRef.current || !specialRef.current) return;
    scrollRef.current.scrollTop = specialRef.current.offsetTop - scrollRef.current.offsetTop;
  }, [specialTop]);

  const special = (
    <section ref={specialRef} className={cx('vn-nav-group', 'vn-nav-group--special', specialTop && 'is-top')} aria-label="Special folders">
      <div className="vn-nav-list">{specialRows}</div>
    </section>
  );

  return (
    <nav className={cx('vn-sidebar', `vn-sidebar--${mode}`)} aria-label="Sidebar">
      <div className="vn-sidebar-header">
        <WorkspaceSwitcher workspace={ws.workspace} onSwitch={actions.switchWorkspace} defaultOpen={mode !== 'drawer' && state.switcherOpen} forceHover={mode !== 'drawer' && state.force === 'workspace'} />
        {mode === 'drawer'
          ? <IconButton icon="sidebar" label="Close sidebar" square onPress={onCloseDrawer} tip={false} className="vn-sidebar-toggle is-visible" />
          : <IconButton icon="sidebar" label="Collapse sidebar" square onPress={onCollapse} tipPlacement="bottom" className={cx('vn-sidebar-toggle', state.noteId && 'is-visible')} />}
      </div>
      <div className={cx('vn-sidebar-menu', specialTop && 'is-special-top')}>
        {(
          <div ref={scrollRef} className={cx('vn-sidebar-tree', fade && 'has-fade')}>
            {state.recent.length > 0 && <section className="vn-nav-group" aria-labelledby="vn-recent">
              <h2 id="vn-recent" className="vn-nav-label">Recent</h2>
              <div className="vn-nav-list">
                {state.recent.map((id) => {
                  if (state.renamingNote === id) return noteRow(id, 0);
                  const note = notes[id];
                  return (
                    <NavRow
                      key={id}
                      icon="file"
                      label={note.title}
                      selected={state.noteId === id}
                      onPress={() => actions.openNote(id)}
                      menu={menuFor({ id, name: note.title }, NOTE_ACTIONS, actions.noteAction, state.noteMenu === id)}
                    />
                  );
                })}
              </div>
            </section>}
            <section className="vn-nav-group" aria-labelledby="vn-folders" onPointerEnter={() => setFoldersHover(true)} onPointerLeave={() => setFoldersHover(false)} onFocus={() => setFoldersHover(true)}>
              <div className="vn-nav-label-row">
                <h2 id="vn-folders" className="vn-nav-label">Folders</h2>
                <IconButton icon="plus" label="Add folder" size={20} iconSize={12} square onPress={() => actions.startNewFolder(null)} className={cx('vn-nav-add', showAdd && 'is-visible')} />
              </div>
              <div className="vn-nav-list">
                {visibleFolders.flatMap((f) => nodeRows(f, 0, false))}
                {hiddenFolders > 0 && <ViewMore onPress={() => set({ showAllFolders: true })} />}
                {state.newFolder && state.newFolder.parent === null && (
                  <NameField key="new-root" onSave={(n) => actions.addFolder(n, null)} onCancel={() => set({ newFolder: null })} />
                )}
              </div>
            </section>
            {specialTop && special}
          </div>
        )}
        {!specialTop && special}
      </div>
    </nav>
  );
}

// The last row of a long tree (5.6): shows the rest
function ViewMore({ depth = 0, onPress }) {
  return (
    <div className="vn-row is-quiet" style={{ '--depth': depth }}>
      <Button className={(s) => cx('vn-row-button', 'vn-row-button--more', 'motion-feedback-hover', focusRing(s))} onPress={onPress}>
        <span className="vn-row-icon"><Icon name="more" /></span>
        <span className="vn-row-label">View more</span>
      </Button>
    </div>
  );
}

// The collapsed sidebar (4.0 to 4.3): icons only, names in a tooltip to the right; desktop only
function SidebarCollapsed({ ws }) {
  const { state, actions, notes } = ws;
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
          {state.recent.map((id) => item(`note:${id}`, 'file', notes[id].title, () => actions.openNote(id), state.noteId === id))}
        </div>
        <div className="vn-rail-group" role="group" aria-label="Folders">
          {state.folders.filter((f) => f.inCollapsed !== false).slice(0, FOLDER_LIMIT).map((f) => item(`folder:${f.id}`, 'folder', f.name, () => actions.revealFolder(f.id)))}
        </div>
        <div className="vn-rail-group vn-rail-group--special" role="group" aria-label="Special folders">
          {state.special.map((s) => item(`special:${s.id}`, s.icon, s.name, () => actions.revealFolder(s.id)))}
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

// The folder path of the open note (6.0 to 6.2): every folder is clickable, a slash after each
function Breadcrumbs({ ws, className }) {
  const { state, notes, tree, actions } = ws;
  const note = state.noteId && notes[state.noteId];
  const path = note ? (tree[note.folder]?.path || []) : [];
  if (!path.length) return null;
  return (
    <nav aria-label="Breadcrumbs" className={cx('vn-breadcrumbs', className)}>
      {path.map((n) => (
        <React.Fragment key={n.id}>
          <Button className={(s) => cx('vn-crumb', 'motion-feedback-hover', focusRing(s))} onPress={() => actions.revealFolder(n.id)}>{n.name}</Button>
          <span className="vn-crumb-sep" aria-hidden="true">/</span>
        </React.Fragment>
      ))}
    </nav>
  );
}

// The more button of the top bar: Rich text or Markdown (6.3), right-aligned 4 px below; a bottom sheet on touch
function ViewMenu({ ws }) {
  const { state, set, actions, isDesktop } = ws;
  if (!isDesktop) {
    return (
      <IconButton
        icon="more-vertical"
        label="More"
        onPress={() => set({ sheet: state.noteId ? { label: 'View', items: VIEW_ACTIONS, onAction: actions.setView } : null })}
      />
    );
  }
  return (
    <MenuTrigger defaultOpen={state.viewMenuOpen}>
      <Tip label="More">
        <Button aria-label="More" className={(s) => cx('vn-icon-button', 'vn-icon-button--40', 'motion-feedback-hover', focusRing(s))}>
          <Icon name="more-vertical" />
        </Button>
      </Tip>
      <Popover placement="bottom end" offset={4} className="vn-menu-popover vn-menu-popover--icons vn-menu-popover--view motion-enter-pop motion-exit-pop">
        <Menu aria-label="View" autoFocus="first" className="vn-menu" disabledKeys={state.noteId ? [] : ['rich', 'markdown']} onAction={actions.setView}>
          <MenuItems items={VIEW_ACTIONS} selected={state.view} />
        </Menu>
      </Popover>
    </MenuTrigger>
  );
}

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
  const { state, set, actions, isDesktop, isMobile, notes } = ws;
  const note = state.noteId && notes[state.noteId];
  return (
    <header className="vn-topbar">
      <div className="vn-topbar-left">
        {!isDesktop && (
          <>
            <IconButton icon="menu" label="Open sidebar" square onPress={() => set({ drawerOpen: true })} tip={false} />
            <WorkspaceSwitcher workspace={ws.workspace} onSwitch={actions.switchWorkspace} defaultOpen={state.switcherOpen} forceHover={state.force === 'workspace'} compact />
          </>
        )}
        {isDesktop && <SearchBox />}
        {isDesktop && <Breadcrumbs ws={ws} />}
        {!isMobile && note && <NoteMeta />}
      </div>
      <div className="vn-topbar-right">
        {!isDesktop && !isMobile && <IconButton icon="search" label="Search" />}
        {!isMobile && (
          <>
            <IconButton icon="plus" label="New note" onPress={() => actions.newNote()} />
            <IconButton icon="share" label="Share" />
            <IconButton icon="stars" label="Copilot" />
          </>
        )}
        <ViewMenu ws={ws} />
        <span className="vn-topbar-avatar">
          <span className="vn-avatar vn-avatar--32"><img src={me.avatar} alt={me.name} /></span>
        </span>
      </div>
    </header>
  );
}

// The banner at the top of the note area (5.0, 5.2, 5.3, 5.4), with Restore for a note in Trash
function Banner({ text, action }) {
  return (
    <div className="vn-banner" role="note">
      <p>{text}</p>
      {action && <Button className={(s) => cx('vn-banner-action', 'motion-feedback-hover', focusRing(s))} onPress={action.onPress}>{action.label}</Button>}
    </div>
  );
}

function NoteView({ ws }) {
  const { state, actions, isDesktop, isMobile, notes, tree } = ws;
  const note = notes[state.noteId];
  const root = tree[note.folder]?.path[0]?.id;
  // The notes a link can point to (9.4): every note outside Trash, with the name of its folder
  const notesIndex = useMemo(() => Object.entries(notes)
    .filter(([, n]) => n.folder !== 'trash' && tree[n.folder])
    .map(([id, n]) => ({ id, title: n.title, folder: tree[n.folder].node.name })), [notes, tree]);
  const copy = note.folder === 'trash' ? SPECIAL_COPY.trash : root === 'private' && state.noteId !== 'welcome' ? SPECIAL_COPY.private : null;
  return (
    <article
      key={state.noteId}
      className="vn-note motion-enter-fade"
      aria-label={note.title}
      tabIndex={state.view === 'markdown' ? 0 : undefined}
      // The fade keeps its opacity after it ends, which stops the text toolbar's background blur: drop it once done
      onAnimationEnd={(e) => { if (e.target === e.currentTarget) e.currentTarget.classList.remove('motion-enter-fade'); }}
    >
      {isMobile && <NoteMeta />}
      <div className={cx('vn-note-content', state.view === 'markdown' && 'is-markdown')}>
        {!isDesktop && <Breadcrumbs ws={ws} className="vn-breadcrumbs--note" />}
        {copy && (
          <Banner
            text={copy.noteBanner}
            action={note.folder === 'trash' ? { label: 'Restore', onPress: () => actions.restoreNote(state.noteId) } : null}
          />
        )}
        {state.view === 'markdown'
          ? (
            <MarkdownView
              text={noteToMarkdown(note)}
              onChange={(md) => actions.updateNote(state.noteId, { md, html: markdownToHtml(md), title: markdownTitle(md) })}
            />
          )
          : (
            <Editor
              note={note}
              noteId={state.noteId}
              onChange={(patch) => actions.updateNote(state.noteId, patch)}
              onTour={actions.replayTour}
              select={state.select}
              styleMenuOpen={state.styleMenuOpen}
              initial={state.editor || {}}
              isMobile={isMobile}
              notesIndex={notesIndex}
              onOpenNote={(id) => notes[id] && actions.openNote(id)}
              Tip={Tip}
            />
          )}
      </div>
    </article>
  );
}

function EmptyState({ icon = 'file32', title = 'Select a note from the sidebar', hint = 'Browse folders or use search to find a note', banner }) {
  return (
    <div className="vn-empty-area motion-enter-fade">
      {banner && <div className="vn-empty-banner"><Banner text={banner} /></div>}
      <div className="vn-empty">
        <span className="vn-empty-icon"><Icon name={icon} size={icon === 'file32' ? 32 : 24} /></span>
        <div className="vn-empty-text">
          <p className="vn-empty-title">{title}</p>
          <p className="vn-empty-hint">{hint}</p>
        </div>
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
// Takes a note out of every notes list of a tree
const dropNote = (list, id) => list.map((f) => ({
  ...f,
  ...(f.notes ? { notes: f.notes.filter((x) => x !== id) } : {}),
  ...(f.children ? { children: dropNote(f.children, id) } : {}),
}));

let uid = 0;
const newId = (p) => `${p}-${Date.now().toString(36)}-${(uid += 1)}`;

/* The Verb Notes app: the sidebar, the top bar, a note or an empty state, the onboarding pop-up.
   initial: the state a scenario opens in (see App.jsx). */
export function Workspace({ initial = {} }) {
  const isDesktop = useMedia('(min-width: 1024px)');
  const isMobile = useMedia('(max-width: 767px)');
  const { notes: extraNotes, ...rest } = initial;
  const [notes, setNotes] = useState(() => ({ ...NOTES, ...edgeNotes, ...extraNotes }));
  const [state, setState] = useState(() => {
    let folders = rest.longTree ? [...FOLDERS, ...moreFolders] : FOLDERS;
    // addTo: a scenario's extra note goes into its folder, { folder: id, note: id }
    if (rest.addTo) folders = mapTree(folders, rest.addTo.folder, (f) => ({ ...f, notes: [rest.addTo.note, ...(f.notes || [])] }));
    // A new workspace: no notes, no folders but All
    if (rest.emptyWorkspace) folders = [FOLDERS[0]];
    const special = specialFolders.map((s) => ({ ...s, ...(rest.emptySpecial?.includes(s.id) || rest.emptyWorkspace ? { notes: [], children: [] } : {}) }));
    return {
      workspaceId: 'startups',
      recent: recentNotes,
      noteId: null,
      expanded: [],
      selectedFolder: null,
      folderView: null,
      sidebar: 'expanded',
      drawerOpen: false,
      onboarding: null,
      newFolder: null,
      renaming: null,
      renamingNote: null,
      sheet: null,
      view: 'rich',
      showAllFolders: false,
      showAllPrivate: false,
      showAllIn: [],
      tooltip: null,
      force: null,
      workspaceName: null,
      ...rest,
      folders,
      special,
    };
  });
  const set = (patch) => setState((s) => ({ ...s, ...(typeof patch === 'function' ? patch(s) : patch) }));
  const base = workspaces.find((w) => w.id === state.workspaceId);
  const workspace = state.workspaceName && state.workspaceId === 'startups' ? { ...base, name: state.workspaceName } : base;
  const tree = useMemo(() => indexTree(state.folders, state.special), [state.folders, state.special]);
  const treeRef = useRef(tree);
  treeRef.current = tree;
  const notesRef = useRef(notes);
  notesRef.current = notes;

  const actions = useMemo(() => ({
    openNote(id) {
      set({ noteId: id, drawerOpen: false, force: null, selectedFolder: null, folderView: null, select: null, styleMenuOpen: false, editor: null });
    },
    // A folder row: opens or closes it and marks it; an empty special folder shows its empty state (5.3, 5.4)
    pressFolder(f, special) {
      set((s) => {
        const node = treeRef.current[f.id]?.node || f;
        const has = node.virtual || (node.children?.length || 0) + (node.notes?.length || 0) > 0;
        const open = s.expanded.includes(f.id);
        const expanded = has || special ? (open ? s.expanded.filter((x) => x !== f.id) : [...s.expanded, f.id]) : s.expanded;
        const empty = !has;
        return { expanded, selectedFolder: f.id, force: null, ...(empty ? { folderView: f.id, noteId: null, drawerOpen: false } : {}) };
      });
    },
    // A breadcrumb or a collapsed-sidebar icon: shows the folder in the sidebar, marked and open (6.2, 4.4, 4.5)
    revealFolder(id) {
      set((s) => {
        const path = treeRef.current[id]?.path || [];
        const expanded = [...new Set([...s.expanded, ...path.map((n) => n.id)])];
        return { expanded, selectedFolder: id, sidebar: 'expanded', tooltip: null, drawerOpen: !isDesktopNow() };
      });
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
        return { folders, newFolder: null, showAllFolders: parent === null ? true : s.showAllFolders };
      });
    },
    renameFolder(id, name) { set((s) => ({ folders: mapTree(s.folders, id, (f) => ({ ...f, name })), renaming: null })); },
    deleteFolder(id) { set((s) => ({ folders: mapTree(s.folders, id, () => null), selectedFolder: s.selectedFolder === id ? null : s.selectedFolder })); },
    // New note (7.0): in the folder of the open note or of the marked folder, empty, the cursor in the first line
    newNote(inFolder) {
      const id = newId('note');
      const s0 = stateRef.current;
      const open = s0.noteId && notesRef.current[s0.noteId];
      // A folder's own "New note" creates the note right there (Private included). The "+" in the top bar uses the selected
      // folder or the folder of the open note only when it is a regular folder; otherwise it goes to All,
      // so a note never lands in Private just because the Welcome note was open. With no regular folder in context the
      // note goes to All, in no folder yet.
      const tree = treeRef.current;
      const regular = (id) => tree[id] && !tree[id].node.virtual && !tree[id].path[0].icon && !['trash', 'archive', 'shared', 'private'].includes(tree[id].path[0].id);
      const explicit = inFolder && tree[inFolder] && !['all', 'trash', 'archive', 'shared'].includes(inFolder) ? inFolder : null;
      const folder = explicit || [s0.selectedFolder, open?.folder].find(regular) || 'all';
      setNotes((n) => ({ ...n, [id]: { title: 'Untitled', folder, html: '<p><br></p>', body: [] } }));
      set((s) => ({
        recent: [id, ...s.recent].slice(0, 5),
        noteId: id,
        drawerOpen: false,
        folderView: null,
        selectedFolder: null,
        select: 'start',
        view: 'rich',
        folders: mapTree(s.folders, folder, (f) => ({ ...f, notes: [id, ...(f.notes || [])] })),
        special: mapTree(s.special, folder, (f) => ({ ...f, notes: [id, ...(f.notes || [])] })),
      }));
    },
    updateNote(id, patch) { setNotes((n) => ({ ...n, [id]: { ...n[id], ...patch } })); },
    renameNote(id, title) {
      setNotes((n) => {
        const note = n[id];
        // The title is the first line: renaming changes it in the note too
        const html = note.html != null ? note.html.replace(/^(<(h[1-6]|p)>)(.*?)(<\/\2>)/, (m, a, t, b, c) => `${a}${title.replace(/</g, '&lt;')}${c}`) : undefined;
        return { ...n, [id]: { ...note, title, ...(html != null ? { html } : {}) } };
      });
      set({ renamingNote: null });
    },
    // Archive and Delete take the note out of Recent and into Archive or Trash
    moveNote(id, to) {
      const from = notesRef.current[id].folder;
      setNotes((n) => ({ ...n, [id]: { ...n[id], folder: to, from } }));
      set((s) => ({
        recent: s.recent.filter((x) => x !== id),
        noteId: s.noteId === id ? null : s.noteId,
        folders: dropNote(s.folders, id),
        special: dropNote(s.special, id).map((f) => (f.id === to ? { ...f, notes: [id, ...(f.notes || [])] } : f)),
      }));
    },
    restoreNote(id) {
      const note = notesRef.current[id];
      const to = note.from && treeRef.current[note.from] && note.from !== 'trash' ? note.from : 'deal-notes';
      setNotes((n) => ({ ...n, [id]: { ...n[id], folder: to, from: undefined } }));
      set((s) => ({
        special: dropNote(s.special, id),
        folders: mapTree(s.folders, to, (f) => ({ ...f, notes: [id, ...(f.notes || [])] })),
      }));
    },
    trashAction(key) {
      const trash = stateRef.current.special.find((f) => f.id === 'trash');
      if (key === 'restore-all') trash.notes.forEach((id) => actions.restoreNote(id));
      if (key === 'empty-trash') {
        set((s) => ({
          special: s.special.map((f) => (f.id === 'trash' ? { ...f, notes: [] } : f)),
          ...(trash.notes.includes(s.noteId) ? { noteId: null, folderView: 'trash' } : {}),
        }));
      }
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
    setView(view) { set({ view, sheet: null, viewMenuOpen: false }); },
    replayTour() { set({ onboarding: 'intro' }); },
  }), []);
  const stateRef = useRef(state);
  stateRef.current = state;
  const desktopRef = useRef(isDesktop);
  desktopRef.current = isDesktop;
  function isDesktopNow() { return desktopRef.current; }

  // A scenario can open a row's bottom sheet (3.4.b): openSheet is 'folder:<id>' or 'note:<id>'
  useEffect(() => {
    if (!rest.openSheet || isDesktop) return;
    const [kind, id] = rest.openSheet.split(':');
    if (kind === 'folder') {
      const f = tree[id]?.node;
      if (f) set({ sheet: { label: `${f.name} actions`, items: FOLDER_ACTIONS, onAction: (key) => actions.folderAction(key, f) } });
    }
    if (kind === 'view') set({ sheet: { label: 'View', items: VIEW_ACTIONS, onAction: actions.setView } });
    if (kind === 'trash') set({ sheet: { label: 'Trash actions', items: TRASH_ACTIONS, onAction: actions.trashAction } });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ⌘1 to ⌘3 switch the workspace (the shortcuts in the switcher)
  useEffect(() => {
    const onKey = (e) => {
      if (!(e.metaKey || e.ctrlKey) || e.target.closest?.('[contenteditable]')) return;
      const w = workspaces.find((x) => x.shortcut === e.key);
      if (w) { e.preventDefault(); actions.switchWorkspace(w.id); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [actions]);

  const ws = { state, set, actions, notes, tree, workspace, isDesktop, isMobile };
  const collapsed = isDesktop && state.sidebar === 'collapsed';
  const view = state.folderView && (SPECIAL_COPY[state.folderView] || EMPTY_FOLDER);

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
          {state.noteId && <NoteView ws={ws} />}
          {!state.noteId && view && (
            <EmptyState
              key={state.folderView}
              icon={tree[state.folderView]?.node.icon || 'folder'}
              title={view.emptyTitle}
              hint={view.emptyHint}
              banner={view.banner}
            />
          )}
          {!state.noteId && !view && (allNotes(state.folders).length === 0
            ? <EmptyState title="No notes yet" hint="Create your first note with the + button at the top." />
            : <EmptyState />)}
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
      {!isDesktop && <Sheet sheet={state.sheet} onClose={() => set({ sheet: null })} />}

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
