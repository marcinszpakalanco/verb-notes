import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  Button, Dialog, Keyboard, Menu, MenuItem, MenuTrigger, Modal, ModalOverlay, OverlayArrow, Popover, Separator,
  Tooltip, TooltipTrigger,
} from 'react-aria-components';
import { Icon } from './icons.jsx';
import { DEC16 } from './version.js';
import { LogoJewel } from './Logo.jsx';
import { Onboarding } from './Onboarding.jsx';
import { Editor } from './Editor.jsx';
import { SearchDialog } from './Search.jsx';
import { ShareDialog } from './Share.jsx';
import { Presence } from './Presence.jsx';
import { DragPreview, MoveSheet, MoveWarning, Snackbar } from './Move.jsx';
import { ActivityPanel, NoteDate } from './Activity.jsx';
import { AddMemberDialog, AvatarMenu, RemoveMemberDialog, SettingsPage, WorkspacePanel } from './Settings.jsx';
import {
  NOTE_DATE, SPECIAL_COPY, dec16Data, edgeNotes, folders as FOLDERS, me, moreFolders, moveWarnings, workspaceInfo, workspaceMembers, notes as NOTES, recentNotes, specialFolders, workspaces,
} from './data.js';

const cx = (...a) => a.filter(Boolean).join(' ');
const focusRing = ({ isFocusVisible }) => (isFocusVisible ? 'effect-focus-neutral' : '');
const RAIL_FOLDERS = 12; // the collapsed rail shows this many folders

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
      <Tooltip placement={placement} offset={offset} className="vn-tooltip motion-enter-slide motion-exit-slide">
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
      className={(s) => cx('vn-icon-button', `vn-icon-button--${size}`, square && 'vn-icon-button--square', 'motion-feedback-hover', 'motion-feedback-press', focusRing(s), className)}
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
function WorkspaceSwitcher({ workspace, onSwitch, onWorkspaces, defaultOpen, forceHover, compact }) {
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
          className={(s) => cx('vn-workspace-button', 'motion-feedback-hover', 'motion-feedback-press', forceHover && 'is-hovered', compact && 'vn-workspace-button--compact', focusRing(s))}
        >
          <span className="vn-workspace-mark"><WorkspaceLogo workspace={workspace} /></span>
          {/* The chevron left of the name says it opens a list (07 Workspace switcher) */}
          <span className="vn-workspace-label">
            <Icon name="chevron-down-small" className="vn-workspace-chevron motion-feedback-rotate" />
            <span ref={labelRef} className="vn-workspace-name">{workspace.name}</span>
          </span>
        </Button>
      </Tip>
      <Popover placement="bottom start" offset={4} containerPadding={8} className="vn-menu-popover vn-menu-popover--workspaces motion-enter-pop motion-exit-pop">
        <Menu
          aria-label="Workspaces"
          className="vn-menu"
          selectionMode="single"
          selectedKeys={[workspace.id]}
          onAction={(key) => (key === 'all-workspaces' ? onWorkspaces?.() : onSwitch(key))}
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
// Touch: Move opens the folder picker, as a finger has no drag and drop (Apple Notes "Move This Folder")
const FOLDER_ACTIONS_TOUCH = [...FOLDER_ACTIONS.slice(0, 3), { id: 'move', label: 'Move', icon: 'sheet-move' }, FOLDER_ACTIONS[3]];
// Notes (Recent and the tree): Delete moves the note to Trash, so it can come back
const NOTE_ACTIONS = [
  { id: 'rename', label: 'Rename', icon: 'edit' },
  { id: 'archive', label: 'Archive', icon: 'archive' },
  { id: 'delete', label: 'Delete', icon: 'trash', danger: true },
].filter((a) => !(DEC16 && a.id === 'archive')); // Dec 16: no Archive folder, so no Archive action (15.5)
// The actions sheet of a note on touch (15.5): the same from its ⋮ and from a long press, in a folder or in Recent.
// Move opens the folder picker (15.6), as a finger has no drag and drop.
const OPEN_NOTE_ACTIONS = [
  { id: 'share', label: 'Share', icon: 'sheet-share' },
  { id: 'rename', label: 'Rename', icon: 'sheet-rename' },
  { id: 'move', label: 'Move', icon: 'sheet-move' },
  { id: 'export', label: 'Export', icon: 'sheet-export' },
  { id: 'archive', label: 'Archive', icon: 'sheet-archive' },
  { id: 'delete', label: 'Delete', icon: 'sheet-delete', danger: true },
].filter((a) => !(DEC16 && a.id === 'archive'));
const SPECIAL_IDS = ['trash', 'archive', 'shared', 'private'];
// A note in Trash: put back where it was, or into another folder
const TRASH_NOTE_ACTIONS = [
  { id: 'restore', label: 'Restore', icon: 'restore' },
  { id: 'move', label: 'Move', icon: 'sheet-move' },
];
// The avatar on touch (22.2)
const ACCOUNT_ACTIONS = [
  { id: 'settings', label: 'Settings', icon: 'settings16' },
  { id: 'sign-out', label: 'Sign out', icon: 'sign-out' },
];
// The Trash row (5.1)
const TRASH_ACTIONS = [
  { id: 'empty-trash', label: 'Empty trash', icon: 'trash', danger: true },
  { id: 'restore-all', label: 'Restore all', icon: 'restore' },
];
// The view of a note (6.3), from the more button of the top bar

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
      <Button aria-label={`More for ${item.name}`} className={(s) => cx('vn-row-more', 'motion-feedback-hover', 'motion-feedback-press', focusRing(s))}>
        <Icon name="more-vertical" />
      </Button>
      <Popover {...place} containerPadding={0} className="vn-menu-popover vn-menu-popover--icons motion-enter-pop motion-exit-pop">
        <Menu aria-label={`${item.name} actions`} className="vn-menu" onAction={(key) => onAction(key, item)}>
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
// Feedback/Value: when a count changes (a note moved in or out), the old number leaves upward and the new one enters
function Count({ value }) {
  const prev = useRef(value);
  const [shown, setShown] = useState({ now: value, was: null, run: 0 });
  useEffect(() => {
    if (prev.current === value) return;
    setShown((x) => ({ now: value, was: prev.current, run: x.run + 1 }));
    prev.current = value;
  }, [value]);
  if (shown.was == null) return <>{value}</>;
  return (
    <span className="motion-feedback-value" key={shown.run}>
      <span data-motion-part="slot" aria-hidden="true">
        <span data-motion-part="leave">{shown.was}</span>
        <span data-motion-part="enter">{shown.now}</span>
      </span>
    </span>
  );
}

// tip: a tooltip 4 px right of the row (Dec 16: "Only you can see this" on private folders and notes, 3.8, 3.9)
// enterIndex: the row was just shown by opening its folder; Enter/Item, --i apart by Duration/Stagger
function NavRow({ icon, label, count, depth = 0, selected, onPress, menu, expanded, quiet, className, rowProps, tip, tipOpen, enterIndex }) {
  const button = (
      <Button
        className={(s) => cx('vn-row-button', 'motion-feedback-hover', focusRing(s))}
        onPress={onPress}
        aria-current={selected ? 'page' : undefined}
        aria-expanded={expanded}
      >
        <span className="vn-row-icon"><Icon name={icon} /></span>
        <span className="vn-row-label">{label}</span>
        {count != null && <span className="vn-row-count" aria-label={`${count} notes`}><Count value={count} /></span>}
      </Button>
  );
  return (
    <div className={cx('vn-row', selected && 'is-selected', menu && 'has-menu', quiet && 'is-quiet', enterIndex != null && 'motion-enter-item', className)} style={{ '--depth': depth, ...(enterIndex != null ? { '--i': enterIndex } : {}) }} {...rowProps}>
      {tip ? <Tip label={tip} placement="right" offset={4} defaultOpen={tipOpen}>{button}</Tip> : button}
      {menu}
    </div>
  );
}
const PRIVATE_TIP = 'Only you can see this';

// Every node of both trees, by id: the folders and the special folders
function indexTree(folders, special) {
  const map = {};
  const walk = (list, parents) => list.forEach((n) => { map[n.id] = { node: n, path: [...parents, n] }; if (n.children) walk(n.children, [...parents, n]); });
  walk(folders, []);
  walk(special, []);
  return map;
}

// Drag and drop of a note in the folder tree, desktop only (15.0 to 15.4). The drag starts after the pointer moves 4 px,
// so a click still opens the note. Folders the person can only view are disabled for the whole drag; dropping on one,
// or anywhere else, does nothing and the note stays where it was. Esc cancels.
// While something is dragged, the sidebar lists scroll when the pointer is near their top or bottom edge
function edgeScroll(x, y) {
  const el = document.elementFromPoint(x, y)?.closest('.vn-sidebar-tree, .vn-nav-group--special');
  if (!el) return;
  const r = el.getBoundingClientRect();
  if (y < r.top + 32) el.scrollTop -= 8;
  else if (y > r.bottom - 32) el.scrollTop += 8;
}
function useNoteDrag(ws) {
  const { set, actions, stateRef } = ws;
  const pending = useRef(null);
  const dropped = useRef(0);
  useEffect(() => () => pending.current?.stop(), []);
  return {
    justDropped: () => Date.now() - dropped.current < 300,
    // A folder: over the middle of a folder it goes inside, over its top or bottom quarter it goes before or after it.
    // Its own subfolders and folders the person can only view never take it.
    startFolder(e, folder) {
      if (e.button !== 0 || e.pointerType !== 'mouse' || e.target.closest('.vn-row-more')) return;
      const row = e.currentTarget.getBoundingClientRect();
      const x0 = e.clientX;
      const y0 = e.clientY;
      let lifted = false;
      let last = null;
      let timer = null;
      const target = (x, y) => {
        const el = document.elementFromPoint(x, y)?.closest('[data-drop-folder]');
        if (!el) return null;
        const fid = el.getAttribute('data-drop-folder');
        const t = ws.tree[fid];
        if (!t || el.getAttribute('data-view-only') || t.path.some((n) => n.id === folder.id)) return null;
        const r = el.getBoundingClientRect();
        const k = (y - r.top) / r.height;
        return { over: fid, pos: k < 0.25 ? 'before' : k > 0.75 ? 'after' : 'into' };
      };
      const move = (ev) => {
        if (!lifted && Math.hypot(ev.clientX - x0, ev.clientY - y0) < 4) return;
        lifted = true;
        last = [ev.clientX, ev.clientY];
        timer = timer || setInterval(() => edgeScroll(...last), 16);
        const t = target(ev.clientX, ev.clientY);
        set({ drag: { folderId: folder.id, title: folder.name, x: ev.clientX, y: ev.clientY, dx: x0 - row.left, dy: y0 - row.top, w: row.width, over: t?.over || null, pos: t?.pos || null } });
      };
      const stop = () => {
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', up);
        window.removeEventListener('keydown', key, true);
        clearInterval(timer);
        pending.current = null;
      };
      const up = (ev) => {
        stop();
        if (!lifted) return;
        dropped.current = Date.now();
        const t = target(ev.clientX, ev.clientY);
        set({ drag: null });
        if (t) actions.moveFolder(folder.id, t.over, t.pos);
      };
      const key = (ev) => { if (ev.key === 'Escape' && lifted) { ev.stopPropagation(); stop(); set({ drag: null }); } };
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', up);
      window.addEventListener('keydown', key, true);
      pending.current = { stop };
    },
    start(e, id, note, from = 'tree') {
      if (e.button !== 0 || e.pointerType !== 'mouse' || e.target.closest('.vn-row-more')) return;
      const row = e.currentTarget.getBoundingClientRect();
      const x0 = e.clientX;
      const y0 = e.clientY;
      let lifted = false;
      let last = null;
      let timer = null;
      const target = (x, y) => {
        const el = document.elementFromPoint(x, y)?.closest('[data-drop-folder]');
        if (!el) return null;
        const fid = el.getAttribute('data-drop-folder');
        return el.getAttribute('data-view-only') || fid === note.folder ? null : fid;
      };
      const move = (ev) => {
        if (!lifted && Math.hypot(ev.clientX - x0, ev.clientY - y0) < 4) return;
        lifted = true;
        last = [ev.clientX, ev.clientY];
        timer = timer || setInterval(() => edgeScroll(...last), 16);
        set({ drag: { noteId: id, from, title: note.title, x: ev.clientX, y: ev.clientY, dx: x0 - row.left, dy: y0 - row.top, w: row.width, over: target(ev.clientX, ev.clientY) } });
      };
      const stop = () => {
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', up);
        window.removeEventListener('keydown', key, true);
        clearInterval(timer);
        pending.current = null;
      };
      const up = (ev) => {
        stop();
        if (!lifted) return;
        dropped.current = Date.now();
        const over = target(ev.clientX, ev.clientY);
        set({ drag: null });
        if (over) actions.requestMove(id, over, 'drag');
      };
      const key = (ev) => { if (ev.key === 'Escape' && lifted) { ev.stopPropagation(); stop(); set({ drag: null }); } };
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', up);
      window.addEventListener('keydown', key, true);
      pending.current = { stop };
    },
  };
}

// Touch: a long press on a note opens its actions sheet (15.5), as in Apple Notes. The ⋮ next to the note stays as the
// visible way to its actions. The press that follows a long press does not open the note.
function useNoteLongPress(ws) {
  const { set, actions, notes } = ws;
  const timer = useRef(null);
  const fired = useRef(0);
  return {
    fired: () => Date.now() - fired.current < 700,
    props: (id) => ({
      onPointerDownCapture: (e) => {
        if (e.pointerType !== 'touch' || e.target.closest('.vn-row-more')) return;
        const x0 = e.clientX;
        const y0 = e.clientY;
        const cancel = () => {
          clearTimeout(timer.current);
          window.removeEventListener('pointermove', move);
          window.removeEventListener('pointerup', cancel);
          window.removeEventListener('pointercancel', cancel);
        };
        const move = (ev) => { if (Math.hypot(ev.clientX - x0, ev.clientY - y0) > 8) cancel(); };
        timer.current = setTimeout(() => {
          cancel();
          fired.current = Date.now();
          const n = notes[id];
          set({ sheet: { label: `${n.title} actions`, items: n.folder === 'trash' ? TRASH_NOTE_ACTIONS : OPEN_NOTE_ACTIONS, onAction: (key) => actions.noteAction(key, { id, name: n.title }) } });
        }, 500);
        window.addEventListener('pointermove', move);
        window.addEventListener('pointerup', cancel);
        window.addEventListener('pointercancel', cancel);
      },
      onContextMenu: (e) => e.preventDefault(),
    }),
  };
}

// Dec 16 (3.7): the Folders label with a light-grey chevron that opens the sort menu 4 px below it
const FOLDER_SORTS = [{ id: 'edited', label: 'Last edited' }, { id: 'alpha', label: 'Alphabetical' }];
function FolderSort({ sort, onSort, defaultOpen }) {
  return (
    <MenuTrigger defaultOpen={defaultOpen}>
      <Button aria-label={`Folders, sorted by ${FOLDER_SORTS.find((x) => x.id === sort).label}. Change sorting`} className={(s) => cx('vn-nav-sort', 'motion-feedback-hover', focusRing(s))}>
        <span id="vn-folders" className="vn-nav-label">Folders</span>
        <Icon name="chevron-down-small" className="motion-feedback-rotate" />
      </Button>
      <Popover placement="bottom start" offset={4} crossOffset={42} /* under the chevron: Folders 40 + 2 (3.7) */ className="vn-menu-popover vn-menu-popover--role vn-menu-popover--sort motion-enter-pop motion-exit-pop">
        <Menu className="vn-menu" aria-label="Sort folders" autoFocus={defaultOpen ? false : true} selectionMode="single" selectedKeys={[sort]} onAction={(k) => onSort(k)}>
          {FOLDER_SORTS.map((o) => (
            <MenuItem key={o.id} id={o.id} textValue={o.label} className={(st) => cx('vn-menu-item', 'vn-menu-item--role', o.id === sort && 'is-current', focusRing(st))}>
              <span className="vn-role-label">{o.label}</span>
            </MenuItem>
          ))}
        </Menu>
      </Popover>
    </MenuTrigger>
  );
}

function SidebarExpanded({ ws, mode, onCollapse, onCloseDrawer }) {
  const { state, set, actions, isDesktop, tree, notes } = ws;
  const [foldersHover, setFoldersHover] = useState(false);
  const scrollRef = useRef(null);
  const [fade, setFade] = useState(false);
  const showAdd = !isDesktop || foldersHover || state.force === 'folders';
  const openNote = state.noteId && notes[state.noteId];
  // With a note open only the note is highlighted, never its folder (6.0, 6.2); a folder is highlighted only when it is
  // what the main area shows
  const isSelectedFolder = (id) => !openNote && state.selectedFolder === id;
  // Dec 16: a note in a private folder is private too (3.9)
  const isPrivateNote = (note) => DEC16 && !!tree[note.folder]?.path[0]?.private;
  // All counts and lists the folders other people can see; private folders keep their own counts (Dec 16, 3.0)
  const shared = state.folders.filter((f) => !f.private);
  // Dec 16 sort (3.7): Last edited keeps the order the list has; Alphabetical sorts by name. All stays first, then the
  // folders other people can see, then the private ones, each group in the chosen order.
  const sortFolders = (list) => {
    if (state.folderSort !== 'alpha') return list;
    const byName = (a, b) => a.name.localeCompare(b.name);
    return [...list.filter((f) => f.virtual), ...list.filter((f) => !f.virtual && !f.private).sort(byName), ...list.filter((f) => f.private).sort(byName)];
  };
  const drag = useNoteDrag(ws);
  // A note in a regular folder can be dragged with a mouse or trackpad, from the tree or from Recent, at any window width
  // (in a narrow window the sidebar is the drawer). A finger uses the long press and Move instead.
  // Every note can be moved into a folder: from All, Private, Shared, Archive and Trash too (Marcin, Dec 15)
  const canDrag = () => true;
  const pressProps = (id, note, from, draggable) => {
    const lp = !isDesktop ? longPress.props(id) : null;
    return {
      onPointerDownCapture: (e) => {
        if (e.pointerType === 'mouse') { if (draggable) drag.start(e, id, note, from); } else lp?.onPointerDownCapture(e);
      },
      ...(lp ? { onContextMenu: lp.onContextMenu } : {}),
    };
  };
  const longPress = useNoteLongPress(ws);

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
    // Notes in regular folders can be dragged to another folder on desktop (15.0 to 15.4)
    const draggable = canDrag(note);
    const dragged = state.drag?.noteId === id && (state.drag.from || 'tree') === 'tree';
    return (
      <NavRow
        key={id}
        icon={isPrivateNote(note) ? 'file-locked' : 'file'}
        tip={isPrivateNote(note) ? PRIVATE_TIP : undefined}
        tipOpen={state.tooltip === `note:${id}`}
        label={note.title}
        depth={depth}
        selected={state.noteId === id} // the open note uses the Active (selected) row, Trash included
        className={cx(draggable && 'is-draggable', dragged && (state.drag.lifted === false ? 'is-hovered' : 'is-drag-source'), (state.force === `note:${id}` || state.tooltip === `note:${id}`) && 'is-hovered')}
        // Capture phase: the row's Button stops pointerdown from bubbling
        rowProps={pressProps(id, note, 'tree', draggable)}
        onPress={() => { if (drag.justDropped() || longPress.fired()) return; actions.openNote(id, { fromTree: true }); }}
        menu={menuFor({ id, name: note.title }, inTrash ? (isDesktop ? TRASH_NOTE_ACTIONS.slice(0, 1) : TRASH_NOTE_ACTIONS) : isDesktop ? NOTE_ACTIONS : OPEN_NOTE_ACTIONS, actions.noteAction, state.noteMenu === id)}
      />
    );
  };

  // A folder or special folder and, when it is open, its subfolders, its notes and a name field
  const nodeRows = (f, depth, special, inViewOnly = false) => {
    const isOpen = state.expanded.includes(f.id);
    const viewOnly = inViewOnly || !!f.viewOnly;
    const rows = [];
    if (state.renaming === f.id) {
      rows.push(<NameField key={f.id} depth={depth} initial={f.name} onSave={(n) => actions.renameFolder(f.id, n)} onCancel={() => set({ renaming: null })} />);
    } else {
      const hasContent = f.virtual || (f.children?.length || 0) + (f.notes?.length || 0) > 0;
      const count = special ? null : (f.virtual ? allNotes(shared) : notesIn(f)).length || null;
      let menu = null;
      if (special && f.menu) menu = menuFor(f, TRASH_ACTIONS, actions.trashAction, state.trashMenu, 'button');
      else if (!special && f.id !== 'all') menu = menuFor(f, isDesktop || viewOnly ? FOLDER_ACTIONS : FOLDER_ACTIONS_TOUCH, actions.folderAction, state.folderMenu === f.id);
      // A folder the person can only view stays where it is (Apple Notes: only the owner moves a shared folder)
      const folderDrag = !special && !f.virtual && !viewOnly && isDesktop && state.renaming !== f.id;
      const dropPos = state.drag?.folderId && state.drag.over === f.id ? state.drag.pos : null;
      rows.push(
        <NavRow
          key={f.id}
          icon={special ? f.icon : f.private ? 'folder-locked' : (isOpen && hasContent && !f.virtual ? 'folder-open' : 'folder')}
          tip={f.private ? PRIVATE_TIP : undefined}
          tipOpen={state.tooltip === `folder:${f.id}`}
          label={f.name}
          count={count}
          depth={depth}
          selected={isSelectedFolder(f.id)}
          expanded={special || hasContent ? isOpen : undefined}
          onPress={() => { if (drag.justDropped()) return; actions.pressFolder(f, special); }}
          menu={menu}
          className={cx(
            state.drag && viewOnly && 'is-drag-disabled',
            state.drag?.over === f.id && (!state.drag.folderId || dropPos === 'into') && 'is-drop-target',
            dropPos && dropPos !== 'into' && `is-drop-${dropPos}`,
            folderDrag && 'is-draggable',
            state.drag?.folderId === f.id && 'is-drag-source',
            state.tooltip === `folder:${f.id}` && 'is-hovered', // a scenario's hovered private folder (3.8)
          )}
          rowProps={!special && !f.virtual ? {
            'data-drop-folder': f.id,
            'data-view-only': viewOnly ? 'true' : undefined,
            ...(folderDrag ? { onPointerDownCapture: (e) => drag.startFolder(e, f) } : {}),
          } : undefined}
        />,
      );
    }
    if (isOpen) {
      const inner = [];
      (f.children || []).forEach((c) => inner.push(...nodeRows(c, depth + 1, false, viewOnly)));
      const list = f.virtual ? allNotes(shared) : f.notes || [];
      // Every note is listed; a long list scrolls under the fade (5.5, 5.6), there is no View more
      list.forEach((id) => inner.push(noteRow(id, depth + 1)));
      // The folder the person just opened: its rows come in with Enter/Item, one Duration/Stagger apart (the first 8)
      if (state.justOpened === f.id) {
        let i = 0;
        rows.push(...inner.map((r) => (r && r.type === NavRow && r.props.depth === depth + 1 ? React.cloneElement(r, { enterIndex: Math.min(i++, 7) }) : r)));
      } else rows.push(...inner);
    }
    if (state.newFolder && state.newFolder.parent === f.id) {
      rows.push(<NameField key={`new-${f.id}`} depth={depth + 1} onSave={(n) => actions.addFolder(n, f.id)} onCancel={() => set({ newFolder: null })} />);
    }
    return rows;
  };

  const specialRows = state.special.flatMap((s) => nodeRows(s, 0, true));
  // Private holding a long tree moves the special block to the top, and the folder tree scrolls out of view (5.2, 5.7)
  // Private expands like Trash and Archive, inside the special block at the bottom (Marcin, Dec 15). The block moving to
  // the top for a long Private (old 5.7) is gone; a long list scrolls inside the block under the fade.
  const specialTop = false;

  // When Private opens long, the list scrolls so the special block starts at the top; Recent and Folders stay above it,
  // one scroll up (5.7)
  const specialRef = useRef(null);
  useLayoutEffect(() => {
    if (!specialTop || !scrollRef.current || !specialRef.current) return;
    scrollRef.current.scrollTop = specialRef.current.offsetTop - scrollRef.current.offsetTop;
  }, [specialTop]);

  // A scenario can open with the folder tree scrolled to the folders, as the Figma frames of an open special folder (4.5, 5.0 to 5.2)
  useEffect(() => {
    if (!state.treeEnd || !scrollRef.current) return;
    const el = scrollRef.current;
    requestAnimationFrame(() => {
      // The Figma frames show the folder list from All, with Recent and the Folders label scrolled out of view
      const groups = el.querySelectorAll('.vn-nav-group');
      const first = groups[1]?.querySelector('.vn-row');
      if (first) el.scrollTop = first.getBoundingClientRect().top - el.getBoundingClientRect().top + el.scrollTop;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // The special folders block scrolls on its own at the bottom and fades out when there is more below (5.0, 5.2)
  const [specialFade, setSpecialFade] = useState(false);
  useEffect(() => {
    const el = specialRef.current;
    if (!el || specialTop) { setSpecialFade(false); return undefined; }
    const check = () => setSpecialFade(el.scrollHeight - el.scrollTop - el.clientHeight > 1);
    check();
    el.addEventListener('scroll', check);
    const ro = new ResizeObserver(check);
    ro.observe(el);
    return () => { el.removeEventListener('scroll', check); ro.disconnect(); };
  });

  const special = (
    <section ref={specialRef} className={cx('vn-nav-group', 'vn-nav-group--special', specialTop && 'is-top', specialFade && 'has-fade')} aria-label="Special folders">
      <div className="vn-nav-list">{specialRows}</div>
    </section>
  );

  return (
    <nav className={cx('vn-sidebar', `vn-sidebar--${mode}`)} aria-label="Sidebar">
      <div className="vn-sidebar-header">
        <WorkspaceSwitcher workspace={ws.workspace} onSwitch={actions.switchWorkspace} onWorkspaces={actions.openWorkspaceSettings} defaultOpen={mode !== 'drawer' && state.switcherOpen} forceHover={mode !== 'drawer' && state.force === 'workspace'} />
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
                  // Recent notes move like tree notes (15): dragged on desktop, Move on touch. The note stays in Recent.
                  const draggable = canDrag(note);
                  const dragged = state.drag?.noteId === id && state.drag.from === 'recent';
                  return (
                    <NavRow
                      key={id}
                      icon="file"
                      label={note.title}
                      selected={state.noteId === id}
                      className={cx(draggable && 'is-draggable', dragged && (state.drag.lifted === false ? 'is-hovered' : 'is-drag-source'), state.force === `recent:${id}` && 'is-hovered')}
                      rowProps={pressProps(id, note, 'recent', draggable)}
                      onPress={() => { if (drag.justDropped() || longPress.fired()) return; actions.openNote(id); }}
                      menu={menuFor({ id, name: note.title }, isDesktop ? NOTE_ACTIONS : OPEN_NOTE_ACTIONS, actions.noteAction, state.noteMenu === id)}
                    />
                  );
                })}
              </div>
            </section>}
            <section className="vn-nav-group" aria-labelledby="vn-folders" onPointerEnter={() => setFoldersHover(true)} onPointerLeave={() => setFoldersHover(false)} onFocus={() => setFoldersHover(true)}>
              <div className="vn-nav-label-row">
                {DEC16 ? <FolderSort sort={state.folderSort || 'edited'} onSort={(k) => set({ folderSort: k })} defaultOpen={state.sortMenuOpen} /> : <h2 id="vn-folders" className="vn-nav-label">Folders</h2>}
                <IconButton icon="plus" label="Add folder" size={20} iconSize={12} square onPress={() => actions.startNewFolder(null)} className={cx('vn-nav-add', showAdd && 'is-visible')} />
              </div>
              <div className="vn-nav-list">
                {sortFolders(state.folders).flatMap((f) => nodeRows(f, 0, false))}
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


// The collapsed sidebar (4.0 to 4.3): icons only, names in a tooltip to the right; desktop only
function SidebarCollapsed({ ws }) {
  const { state, actions, notes } = ws;
  const [logoHover, setLogoHover] = useState(false);
  const item = (key, icon, label, onPress, selected) => (
    <Tip key={key} label={label} placement="right" offset={10} defaultOpen={state.tooltip === key}>
      <Button
        aria-label={label}
        aria-current={selected ? 'page' : undefined}
        className={(s) => cx('vn-rail-button', selected && 'is-selected', 'motion-feedback-hover', 'motion-feedback-press', focusRing(s))}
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
            <Button aria-label="Expand sidebar" className={(s) => cx('vn-rail-expand', logoHover && 'is-hovered', 'motion-feedback-hover', 'motion-feedback-press', focusRing(s))} onPress={actions.expandSidebar}>
              <span className="vn-rail-expand-logo"><WorkspaceLogo workspace={ws.workspace} /></span>
              <span className="vn-rail-expand-icon"><Icon name="sidebar" /></span>
            </Button>
          </Tip>
        </div>
        {state.recent.length > 0 && <div className="vn-rail-group" role="group" aria-label="Recent">
          {state.recent.map((id) => item(`note:${id}`, 'file', notes[id].title, () => actions.openNote(id), state.noteId === id))}
        </div>}
        <div className="vn-rail-group" role="group" aria-label="Folders">
          {state.folders.filter((f) => f.inCollapsed !== false).slice(0, RAIL_FOLDERS).map((f) => (f.private
            // Dec 16 (4.0, 4.6): a private folder has the lock, and its tooltip says who can see it
            ? item(`folder:${f.id}`, 'folder-locked', `${f.name} · ${PRIVATE_TIP}`, () => actions.revealFolder(f.id))
            : item(`folder:${f.id}`, 'folder', f.name, () => actions.revealFolder(f.id))))}
        </div>
        <div className="vn-rail-group vn-rail-group--special" role="group" aria-label="Special folders">
          {state.special.map((s) => item(`special:${s.id}`, s.icon, s.name, () => actions.revealFolder(s.id)))}
        </div>
      </div>
    </nav>
  );
}

function NoteMeta({ state, set, isDesktop }) {
  return (
    <div className="vn-note-meta">
      <NoteDate date={DEC16 ? dec16Data.noteDate : NOTE_DATE} fullDate={DEC16 ? NOTE_DATE : null} initialTip={state.dateTip} initialOpen={state.detailsOpen} isDesktop={isDesktop} onActivity={() => set({ activity: {} })} />
      <Presence set={state.presence} initial={state.presenceUi} Tip={Tip} isDesktop={isDesktop} />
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


// The search field of the top bar opens search (14): a click, Enter or a typed letter opens the dialog
function SearchBox({ onOpen }) {
  const [focus, setFocus] = useState(null);
  return (
    <div className={cx('vn-search', focus === 'keyboard' && 'effect-focus-neutral')} role="search" data-focus-within={focus ? '' : undefined}>
      <input
        className="vn-search-input"
        type="search"
        placeholder="Search"
        aria-label="Search pages"
        aria-haspopup="dialog"
        readOnly
        onClick={onOpen}
        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); onOpen(); } else if (e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); onOpen(e.key.trim()); } }}
        onFocus={(e) => setFocus(e.target.matches(':focus-visible') ? 'keyboard' : 'pointer')}
        onBlur={() => setFocus(null)}
      />
      {!DEC16 && <IconButton icon="filter" label="Filters" size={32} />}
    </div>
  );
}

function TopBar({ ws }) {
  const { state, set, actions, isDesktop, isMobile, notes } = ws;
  const note = state.noteId && notes[state.noteId];
  return (
    <header className="vn-topbar">
      <div className="vn-topbar-left">
        {/* 22, 23: Settings has its title in the top bar; on tablet and mobile a back button replaces the menu */}
        {state.page === 'settings' && !isDesktop && (
          <>
            <IconButton icon="chevron-left" label="Back" square onPress={() => set({ page: null, wsPanel: null })} tip={false} />
            <h1 className="vn-topbar-title">Settings</h1>
          </>
        )}
        {state.page === 'settings' && isDesktop && <h1 className="vn-topbar-title">Settings</h1>}
        {!isDesktop && state.page !== 'settings' && (
          <>
            <IconButton icon="menu" label="Open sidebar" square onPress={() => set({ drawerOpen: true })} tip={false} />
            <WorkspaceSwitcher workspace={ws.workspace} onSwitch={actions.switchWorkspace} onWorkspaces={actions.openWorkspaceSettings} defaultOpen={state.switcherOpen} forceHover={state.force === 'workspace'} compact />
          </>
        )}
        {isDesktop && <SearchBox onOpen={(q) => set({ search: typeof q === 'string' ? { query: q } : {} })} />}
        {isDesktop && state.page !== 'settings' && <Breadcrumbs ws={ws} />}
        {!isMobile && note && <NoteMeta state={state} set={set} isDesktop={isDesktop} />}
      </div>
      <div className="vn-topbar-right">
        {/* Below 1024 search is an icon; mobile has the same actions as tablet (Figma, Dec 14) */}
        {state.page !== 'settings' && (
          <>
            {!isDesktop && <IconButton icon="search" label="Search" onPress={() => set({ search: {} })} />}
            <IconButton icon="plus" label="New note" onPress={() => actions.newNote()} />
            <IconButton icon="share" label="Share" onPress={() => set({ share: {} })} />
          </>
        )}
        {/* Copilot and the ⋯ view menu (Rich text / Markdown) are on hold for the next version */}
        {/* 22.2: the avatar opens Settings and Sign out. Settings on tablet and mobile has nothing on the right (Marcin, Dec 15) */}
        {!(state.page === 'settings' && !isDesktop) && <AvatarMenu
          isDesktop={isDesktop}
          defaultOpen={state.avatarMenu}
          onSettings={actions.openSettings}
          onSignOut={actions.signOut}
          onSheet={() => set({ sheet: { label: 'Account', items: ACCOUNT_ACTIONS, onAction: (k) => (k === 'settings' ? actions.openSettings() : actions.signOut()) } })}
        />}
      </div>
    </header>
  );
}

// The banner at the top of the note area (5.0, 5.2, 5.3, 5.4), with Restore for a note in Trash
function Banner({ text, action }) {
  return (
    <div className="vn-banner" role="note">
      <p>{text}</p>
      {action && <Button className={(s) => cx('vn-banner-action', 'motion-feedback-hover', 'motion-feedback-press', focusRing(s))} onPress={action.onPress}>{action.label}</Button>}
    </div>
  );
}

function NoteView({ ws }) {
  const { state, set, actions, isDesktop, isMobile, notes, tree } = ws;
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
      // The fade keeps its opacity after it ends, which stops the text toolbar's background blur: drop it once done
      onAnimationEnd={(e) => { if (e.target === e.currentTarget) e.currentTarget.classList.remove('motion-enter-fade'); }}
    >
      {isMobile && <NoteMeta state={state} set={set} isDesktop={isDesktop} />}
      <div className="vn-note-content">
        {!isDesktop && <Breadcrumbs ws={ws} className="vn-breadcrumbs--note" />}
        {/* 16.4: a viewer's note says so above the title */}
        {state.viewOnly && <span className="vn-view-only">View only</span>}
        {copy && (
          <Banner
            text={copy.noteBanner}
            action={note.folder === 'trash' ? { label: 'Restore', onPress: () => actions.restoreNote(state.noteId) } : null}
          />
        )}
        {/* The Markdown view (6.3, 6.4) is on hold for the next version: notes open as rich text only */}
        {(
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
              cursors={state.cursors}
              highlight={state.changeHighlight}
              readOnly={!!state.viewOnly}
              editing={state.editing}
              onEditing={() => { if (!state.editing) set({ editing: true }); }}
              onReadOnly={() => set({ snackbar: { kind: 'info', text: 'This note is read-only.', action: { id: 'request-access', label: 'Request access' } } })}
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
// The folders above a note, top first, so the tree can open down to it (Dec 16)
function openPath(folders, special, noteId, extra = {}, moved = null) {
  if (!noteId) return [];
  let folder = moved || (extra[noteId] || NOTES[noteId] || edgeNotes[noteId])?.folder;
  if (DEC16 && folder === 'private' && noteId === 'welcome') folder = 'drafts';
  return (indexTree(folders, special)[folder]?.path || []).map((n) => n.id);
}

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
export function Workspace({ initial = {}, go }) {
  const isDesktop = useMedia('(min-width: 1024px)');
  const isMobile = useMedia('(max-width: 767px)');
  const { notes: extraNotes, ...rest } = initial;
  const [notes, setNotes] = useState(() => {
    const all = { ...NOTES, ...edgeNotes, ...extraNotes };
    // Dec 16: the welcome note is in Drafts, a private folder (2.0)
    if (DEC16 && all.welcome?.folder === 'private') all.welcome = { ...all.welcome, folder: 'drafts' };
    const r = initial.relocated;
    return r ? { ...all, [r.note]: { ...all[r.note], folder: r.to } } : all;
  });
  const [state, setState] = useState(() => {
    let folders = rest.longTree ? [...FOLDERS, ...moreFolders] : FOLDERS;
    // addTo: a scenario's extra note goes into its folder, { folder: id, note: id }
    if (rest.addTo) folders = mapTree(folders, rest.addTo.folder, (f) => ({ ...f, notes: [rest.addTo.note, ...(f.notes || [])] }));
    // relocated: a scenario that starts after a move, { note: id, to: folder id } (15.3)
    if (rest.relocated) folders = mapTree(dropNote(folders, rest.relocated.note), rest.relocated.to, (f) => ({ ...f, notes: [rest.relocated.note, ...(f.notes || [])] }));
    // A new workspace: no notes, no folders but All
    if (rest.emptyWorkspace) folders = [FOLDERS[0]];
    // Dec 16: one folder list, the private folders last; Trash is the only special folder (3.0)
    else if (DEC16) folders = [...folders, ...dec16Data.privateFolders];
    const special = (DEC16 ? dec16Data.specialFolders : specialFolders).map((s) => ({ ...s, ...(rest.emptySpecial?.includes(s.id) || rest.emptyWorkspace ? { notes: [], children: [] } : {}) }));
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
      tooltip: null,
      force: null,
      workspaceName: null,
      members: workspaceMembers,
      // The formatting toolbar shows while the note is edited: from a click in its text until another note opens.
      // Scenarios show the editing state unless they say otherwise (6.x: the note just opened)
      editing: true,
      ...rest,
      folders,
      special,
      // Dec 16: no Recent; the open note shows under its folder in the tree, the folders on its path open (2.0, 6.0)
      // a note pressed in Recent is pressed in the tree instead (15.5)
      ...(DEC16 && rest.force?.startsWith('recent:') ? { force: `note:${rest.force.slice(7)}` } : {}),
      ...(DEC16 ? { recent: [], expanded: [...new Set([...(rest.expanded || []), ...openPath(folders, special, rest.noteId, extraNotes, rest.relocated && rest.relocated.note === rest.noteId ? rest.relocated.to : null)])] } : {}),
    };
  });
  const set = (patch) => setState((s) => ({ ...s, ...(typeof patch === 'function' ? patch(s) : patch) }));
  // Enter/Item runs once: after it (Duration/Enter/S plus 7 staggers) the rows drop the class, so a later render
  // does not play it again and the rows no longer clip their focus ring
  useEffect(() => {
    if (!state.justOpened) return undefined;
    const css = getComputedStyle(document.documentElement);
    const ms = (v) => parseFloat(css.getPropertyValue(v)) || 0;
    const t = setTimeout(() => set({ justOpened: null }), ms('--motion-duration-enter-s') + 7 * ms('--motion-duration-stagger') + 50);
    return () => clearTimeout(t);
  }, [state.justOpened]);
  const base = workspaces.find((w) => w.id === state.workspaceId);
  const workspace = state.workspaceName && state.workspaceId === 'startups' ? { ...base, name: state.workspaceName } : base;
  const tree = useMemo(() => indexTree(state.folders, state.special), [state.folders, state.special]);
  const treeRef = useRef(tree);
  treeRef.current = tree;
  const notesRef = useRef(notes);
  notesRef.current = notes;

  const actions = useMemo(() => ({
    openNote(id) {
      if (DEC16) {
        const path = (treeRef.current[notesRef.current[id]?.folder]?.path || []).map((n) => n.id);
        set((s) => ({ expanded: [...new Set([...s.expanded, ...path])] }));
      }
      set({ noteId: id, editing: false, page: null, wsPanel: null, activity: null, changeHighlight: null, drawerOpen: false, force: null, selectedFolder: null, folderView: null, select: null, styleMenuOpen: false, editor: null });
    },
    // A folder row: opens or closes it and marks it; an empty special folder shows its empty state (5.3, 5.4)
    pressFolder(f, special) {
      set((s) => {
        const node = treeRef.current[f.id]?.node || f;
        const has = node.virtual || (node.children?.length || 0) + (node.notes?.length || 0) > 0;
        const open = s.expanded.includes(f.id);
        // Special folders open one at a time: opening one closes the others (Marcin, Dec 15)
        const others = special && !open ? SPECIAL_IDS.filter((x) => x !== f.id) : [];
        const expanded = has || special ? (open ? s.expanded.filter((x) => x !== f.id) : [...s.expanded.filter((x) => !others.includes(x)), f.id]) : s.expanded;
        const empty = !has;
        return { expanded, selectedFolder: f.id, force: null, justOpened: !open && has ? f.id : null, ...(empty ? { folderView: f.id, noteId: null, drawerOpen: false } : {}) };
      });
    },
    // A breadcrumb or a collapsed-sidebar icon: shows the folder in the sidebar, marked and open (6.2, 4.4, 4.5)
    revealFolder(id) {
      set((s) => {
        const path = treeRef.current[id]?.path || [];
        const top = path[0]?.id;
        const keep = SPECIAL_IDS.includes(top) ? s.expanded.filter((x) => !SPECIAL_IDS.includes(x) || x === top) : s.expanded;
        const expanded = [...new Set([...keep, ...path.map((n) => n.id)])];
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
        return { folders, newFolder: null };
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
        editing: true, // a new note opens with the caret in it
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
    // Moves a folder, as in Apple Notes: onto a folder it becomes its last subfolder, between two folders it changes
    // the order; target null puts it at the end of the top level. Notes keep their folder.
    moveFolder(id, target, pos = 'into', confirmed = false) {
      // A move under another folder that changes who can open the folder asks first, as for a note (15.8, 15.12)
      const parent = pos === 'into' ? target : treeRef.current[target]?.path.at(-2)?.id || null;
      const people = !confirmed && parent && parent !== treeRef.current[id]?.path.at(-2)?.id ? moveWarnings[`${id}>${parent}`] : null;
      if (people) { set({ moveWarn: { folderId: id, to: target, pos, toName: treeRef.current[parent]?.node.name, people } }); return; }
      set((s) => {
        let node = null;
        const take = (list) => list.flatMap((f) => (f.id === id ? ((node = f), []) : [f.children ? { ...f, children: take(f.children) } : f]));
        const rest = take(s.folders);
        if (!node) return {};
        const put = (list) => {
          const i = pos === 'into' ? -1 : list.findIndex((f) => f.id === target);
          if (i >= 0) { const c = [...list]; c.splice(pos === 'before' ? i : i + 1, 0, node); return c; }
          return list.map((f) => (f.id === target ? { ...f, children: [...(f.children || []), node] } : f.children ? { ...f, children: put(f.children) } : f));
        };
        return {
          folders: target == null ? [...rest, node] : put(rest),
          expanded: pos === 'into' && target ? [...new Set([...s.expanded, target])] : s.expanded,
          move: null,
          moveWarn: null,
          snackbar: 'Folder has been moved',
        };
      });
    },
    // Moves a note to another regular folder (15.3, 15.6)
    relocateNote(id, to) {
      setNotes((n) => ({ ...n, [id]: { ...n[id], folder: to, from: undefined } }));
      set((s) => ({ folders: mapTree(dropNote(s.folders, id), to, (f) => ({ ...f, notes: [id, ...(f.notes || [])] })), special: dropNote(s.special, id) }));
    },
    // A drop (desktop) or a pick in the Move sheet (touch). A move that changes who can open the note asks first (15.8).
    requestMove(id, to, via) {
      const from = notesRef.current[id].folder;
      const people = moveWarnings[`${from}>${to}`];
      if (people) { set({ moveWarn: { noteId: id, to, toName: treeRef.current[to]?.node.name, people, via } }); return; }
      actions.finishMove(id, to, via);
    },
    finishMove(id, to, via) {
      actions.relocateNote(id, to);
      // Desktop confirms with a snackbar; the Move sheet just closes, as in Apple Notes (15.6)
      const desktop = via === 'drag' || (via === 'auto' && isDesktopNow());
      set(desktop ? { moveWarn: null, snackbar: 'Note has been moved' } : { moveWarn: null, move: null });
    },
    restoreNote(id, quiet) {
      const note = notesRef.current[id];
      const to = note.from && treeRef.current[note.from] && note.from !== 'trash' ? note.from : 'deal-notes';
      setNotes((n) => ({ ...n, [id]: { ...n[id], folder: to, from: undefined } }));
      set((s) => ({
        special: dropNote(s.special, id),
        folders: mapTree(s.folders, to, (f) => ({ ...f, notes: [id, ...(f.notes || [])] })),
        // 21.3: the toast names the folder the note went back to
        ...(quiet ? {} : { snackbar: { kind: 'success', text: `Note restored to ${treeRef.current[to]?.node.name}`, action: { id: 'view-note', label: 'View note', noteId: id } } }),
      }));
    },
    trashAction(key) {
      const trash = stateRef.current.special.find((f) => f.id === 'trash');
      if (key === 'restore-all') {
        trash.notes.forEach((id) => actions.restoreNote(id, true));
        if (trash.notes.length) set({ snackbar: { kind: 'success', text: `${trash.notes.length} ${trash.notes.length === 1 ? 'note' : 'notes'} restored` } });
      }
      if (key === 'empty-trash') {
        set((s) => ({
          special: s.special.map((f) => (f.id === 'trash' ? { ...f, notes: [] } : f)),
          ...(trash.notes.includes(s.noteId) ? { noteId: null, folderView: 'trash' } : {}),
        }));
      }
    },
    noteAction(key, note) {
      if (key === 'rename') set({ renamingNote: note.id });
      if (key === 'move') set({ move: { noteId: note.id } });
      if (key === 'restore') actions.restoreNote(note.id);
      if (key === 'share') set({ share: {} });
      if (key === 'archive') actions.moveNote(note.id, 'archive');
      if (key === 'delete') actions.moveNote(note.id, 'trash');
    },
    folderAction(key, folder) {
      if (key === 'new-note') actions.newNote(folder.id);
      if (key === 'add-subfolder') actions.startNewFolder(folder.id);
      if (key === 'rename') set({ renaming: folder.id });
      if (key === 'move') set({ move: { folderId: folder.id } });
      if (key === 'delete') actions.deleteFolder(folder.id);
    },
    replayTour() { set({ onboarding: 'intro' }); },
    // 22, 23
    openSettings() { set({ page: 'settings', noteId: null, folderView: null, selectedFolder: null, wsPanel: null, drawerOpen: false, sheet: null, activity: null }); },
    openWorkspaceSettings() { set({ page: 'settings', noteId: null, folderView: null, selectedFolder: null, wsPanel: {}, drawerOpen: false, switcherOpen: false }); },
    signOut() { goRef.current?.('login'); },
    addMember(person, role) {
      set((s) => ({
        members: [...s.members, person.id
          ? { id: person.id, name: person.name, email: person.email, initials: person.initials, role, added: workspaceInfo.today }
          : { id: person.email, email: person.email, invited: true, role, added: workspaceInfo.today }],
      }));
    },
    removeMember(id) { set((s) => ({ members: s.members.filter((m) => m.id !== id), removeMember: null })); },
  }), []);
  const stateRef = useRef(state);
  stateRef.current = state;
  const goRef = useRef(go);
  goRef.current = go;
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
    if (kind === 'trash') set({ sheet: { label: 'Trash actions', items: TRASH_ACTIONS, onAction: actions.trashAction } });
    if (kind === 'account') set({ sheet: { label: 'Account', items: ACCOUNT_ACTIONS, onAction: (k) => (k === 'settings' ? actions.openSettings() : actions.signOut()) } });
    if (kind === 'member') {
      const m = stateRef.current.members.find((x) => x.id === id);
      if (m) set({ sheet: { label: `${m.email} actions`, items: [{ id: 'remove', label: 'Remove member', icon: 'sheet-delete', danger: true }], onAction: () => set({ removeMember: m, sheet: null }) } });
    }
    if (kind === 'note') {
      const n = notes[id];
      if (n) set({ sheet: { label: `${n.title} actions`, items: n.folder === 'trash' ? TRASH_NOTE_ACTIONS : OPEN_NOTE_ACTIONS, onAction: (key) => actions.noteAction(key, { id, name: n.title }) } });
    }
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

  const ws = { state, set, actions, notes, tree, workspace, isDesktop, isMobile, stateRef };

  // While a note is dragged the pointer is a closed hand everywhere and text is not selected
  useEffect(() => {
    document.body.classList.toggle('vn-is-dragging', !!state.drag && state.drag.lifted !== false);
    return () => document.body.classList.remove('vn-is-dragging');
  }, [state.drag]);
  const closeSnackbar = useCallback(() => set({ snackbar: null }), []);
  // The actions of the toasts (21): Retry saves the note again (here it works, so the error goes away), Request access asks
  // the owner (21.2), View note opens the restored note (21.3)
  const toastAction = useCallback((a) => {
    if (a.id === 'retry') set({ snackbar: null });
    if (a.id === 'request-access') set({ snackbar: { kind: 'success', text: 'Access requested from the owner' } });
    if (a.id === 'view-note') { set({ snackbar: null }); actions.openNote(a.noteId); }
  }, [actions]);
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
        {/* 21: toasts sit over the note area, so they centre on it rather than on the window */}
        <Snackbar text={state.snackbar} onClose={closeSnackbar} onAction={toastAction} />
        <TopBar ws={ws} />
        <main className="vn-body">
          {state.noteId && <NoteView ws={ws} />}
          {/* On mobile, after an entry is tapped, the panel steps aside and the note shows the highlight (19.3.b) */}
          {state.noteId && state.activity && !(isMobile && state.activity.picked) && (
            <ActivityPanel
              key={state.noteId}
              highlight={state.activity.highlight}
              isMobile={isMobile}
              onHighlight={(who) => set({ changeHighlight: who })}
              onPick={(key, who) => set({ activity: { highlight: key, picked: true }, changeHighlight: who })}
              onClose={() => set({ activity: null, changeHighlight: null })}
            />
          )}
          {state.page === 'settings' && !state.noteId && (
            <SettingsPage workspace={workspace} isMobile={isMobile} onWorkspace={() => set({ wsPanel: {} })} onSignOut={actions.signOut} />
          )}
          {!state.noteId && state.page !== 'settings' && view && (
            <EmptyState
              key={state.folderView}
              icon={tree[state.folderView]?.node.icon || 'folder'}
              title={view.emptyTitle}
              hint={view.emptyHint}
              banner={view.banner}
            />
          )}
          {!state.noteId && state.page !== 'settings' && !view && (allNotes(state.folders).length === 0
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
      {state.search && <SearchDialog ws={ws} initial={state.search} onClose={() => set({ search: null })} Tip={Tip} />}
      {<DragPreview drag={state.drag && state.drag.lifted !== false ? state.drag : null} />}
      {!isDesktop && (
        <MoveSheet
          move={state.move}
          note={state.move && notes[state.move.noteId]}
          folders={state.folders}
          folder={state.move?.folderId ? { id: state.move.folderId, name: tree[state.move.folderId]?.node.name, parent: tree[state.move.folderId]?.path.at(-2)?.id || null } : null}
          onPick={(f) => (state.move.folderId ? actions.moveFolder(state.move.folderId, f.id, 'into') : actions.requestMove(state.move.noteId, f.id, 'sheet'))}
          onClose={() => set({ move: null })}
        />
      )}
      <MoveWarning
        warning={state.moveWarn && { to: state.moveWarn.toName, people: state.moveWarn.people, folder: !!state.moveWarn.folderId }}
        onMove={() => (state.moveWarn.folderId
          ? actions.moveFolder(state.moveWarn.folderId, state.moveWarn.to, state.moveWarn.pos, true)
          : actions.finishMove(state.moveWarn.noteId, state.moveWarn.to, state.moveWarn.via))}
        onClose={() => set({ moveWarn: null })}
      />
      {state.page === 'settings' && state.wsPanel && (
        <WorkspacePanel
          workspace={workspace}
          members={state.members}
          initial={state.wsPanel}
          isDesktop={isDesktop}
          Tip={Tip}
          onClose={() => set({ wsPanel: null })}
          onAdd={() => set({ addMember: {} })}
          onRemove={(m) => set({ removeMember: m, sheet: null })}
          openSheet={(sh) => set({ sheet: sh })}
        />
      )}
      {state.addMember && (
        <AddMemberDialog workspace={workspace} folders={state.folders} initial={state.addMember} isMobile={isMobile} onAdd={actions.addMember} onClose={() => set({ addMember: null })} />
      )}
      {state.removeMember && (
        <RemoveMemberDialog person={state.removeMember} onRemove={() => actions.removeMember(state.removeMember.id)} onClose={() => set({ removeMember: null })} />
      )}
      {state.share && <ShareDialog initial={state.share} onClose={() => set({ share: null })} Tip={Tip} isDesktop={isDesktop} isMobile={isMobile} />}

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
