import { DEC16 } from './verb/version.js';

// The prototype and its scenarios. PrototypePanel (press ? on the page) lists them, and every one has its own address: ?screen=<id>.
// Verb Notes, built 1:1 from the Figma page Design MVP, section "MVP Designs Source of Truth" (file AWuKcEZqrBDdXeVkvniU1c),
// section by section. Group names follow the Figma sections.

export const prototype = {
  name: DEC16 ? 'Verb Notes (Dec 16)' : 'Verb Notes',
  type: 'web', // a responsive web app: the full window, then 1024, 768 and a phone browser at 390
  address: 'notes.verb.com',
};

// One entry per screen and per state, named as people say it, in the order of the flow.
const base = [
  {
    group: '1. Log in',
    items: [
      { id: 'login', name: 'Log in' },
      { id: 'login-signing-in', name: 'Signing in with Google' },
      { id: 'login-no-access', name: 'No access for this account' },
    ],
  },
  {
    group: '2. Onboarding',
    items: [
      { id: 'onboarding', name: 'Welcome video' },
      { id: 'onboarding-playing', name: 'Welcome video: playing' },
    ],
  },
  {
    group: '3. Dashboard: no note open',
    items: [
      { id: 'dashboard', name: 'Empty state' },
      { id: 'dashboard-switcher', name: 'Workspace switcher' },
      { id: 'dashboard-switcher-hover', name: 'Workspace switcher: hover' },
      { id: 'dashboard-long-name', name: 'Workspace switcher: long name' },
      { id: 'dashboard-add-folder', name: 'Folders: add folder' },
      { id: 'dashboard-new-folder', name: 'New folder: name field' },
      { id: 'dashboard-folder-menu', name: 'Folder menu' },
    ],
  },
  {
    group: '4. Collapsed sidebar',
    items: [
      { id: 'sidebar-collapsed', name: 'Sidebar: collapsed' },
      { id: 'sidebar-collapsed-note-tooltip', name: 'Sidebar: hover on a recent note' },
      { id: 'sidebar-collapsed-folder-tooltip', name: 'Sidebar: hover on a folder' },
      { id: 'sidebar-collapsed-special-tooltip', name: 'Sidebar: hover on a special folder' },
      { id: 'sidebar-folder-opened', name: 'Sidebar: folder opened' },
      { id: 'sidebar-special-opened', name: 'Sidebar: special folder opened' },
    ],
  },
  {
    group: '5. Special folders',
    items: [
      { id: 'trash-expanded', name: 'Trash: expanded' },
      { id: 'trash-menu', name: 'Trash: menu open' },
      { id: 'private-expanded', name: 'Private: expanded' },
      { id: 'trash-empty', name: 'Trash: empty' },
      { id: 'private-empty', name: 'Private: empty' },
      { id: 'tree-long', name: 'Folder tree: long list' },
      { id: 'tree-view-more', name: 'Folder tree: long, scrolls' },
      { id: 'private-long', name: 'Private: long tree' },
    ],
  },
  {
    group: '6. Note: open, breadcrumbs',
    items: [
      { id: 'note-from-recent', name: 'Note open from Recent' },
      { id: 'note-in-folders', name: 'Note in folders: breadcrumbs' },
      { id: 'note-breadcrumb-clicked', name: 'Breadcrumb folder clicked' },
    ],
  },
  {
    group: '7. New note and text styles',
    items: [
      { id: 'new-note', name: 'New note: empty' },
      { id: 'new-note-typing', name: 'Typing the first line' },
      { id: 'new-note-writing', name: 'Writing' },
      { id: 'new-note-bold', name: 'Selection and bold' },
      { id: 'new-note-styles', name: 'Text style menu' },
      { id: 'new-note-title', name: 'Title applied' },
    ],
  },
  {
    group: '8. Checklists',
    items: [
      { id: 'checklist', name: 'Checklist' },
      { id: 'checklist-hover', name: 'Checkbox hover' },
      { id: 'checklist-new', name: 'New item after Enter' },
    ],
  },
  {
    group: '9. Add link',
    items: [
      { id: 'link-selected', name: 'Text selected' },
      { id: 'link-dialog', name: 'Add link: empty' },
      { id: 'link-url', name: 'Add link: address pasted' },
      { id: 'link-added', name: 'Link added' },
      { id: 'link-search', name: 'Add link: notes found' },
      { id: 'link-note', name: 'Link to a note added' },
      { id: 'link-bar', name: 'Link clicked: actions' },
      { id: 'link-edit', name: 'Edit link' },
      { id: 'link-removed', name: 'Link removed' },
    ],
  },
  {
    group: '10. Tables',
    items: [
      { id: 'table-button', name: 'Table button' },
      { id: 'table', name: 'Table' },
      { id: 'table-cell', name: 'Cell active' },
      { id: 'table-row-menu', name: 'Row menu' },
      { id: 'table-col-menu', name: 'Column menu' },
    ],
  },
  {
    group: '13. Mentions',
    items: [
      { id: 'mention-typing', name: 'Typing in the note' },
      { id: 'mention-list', name: '@ opens the people list' },
      { id: 'mention-hover', name: 'Row hover' },
      { id: 'mention-added', name: 'Mention added' },
      { id: 'mention-card', name: 'Person card' },
    ],
  },
  {
    group: '14. Search',
    items: [
      { id: 'search-recent', name: 'Recent pages: hide from list' },
      { id: 'search-results', name: 'Results: titles and content' },
      { id: 'search-archived', name: 'Archived pages included' },
      { id: 'search-no-results', name: 'No results' },
      { id: 'search-no-recent', name: 'No recent pages' },
    ],
  },
  {
    group: '15. Moving notes',
    items: [
      { id: 'move-hover', name: 'Hover on a note' },
      { id: 'move-grab', name: 'Grab' },
      { id: 'move-over', name: 'Dragging over a folder' },
      { id: 'move-done', name: 'Note moved' },
      { id: 'move-over-view-only', name: 'Dragging over a view-only folder' },
      { id: 'move-actions', name: 'Move on touch: actions sheet' },
      { id: 'move-sheet', name: 'Move on touch: select a folder' },
      { id: 'move-sheet-expanded', name: 'Move on touch: Deal notes expanded' },
      { id: 'move-warning', name: 'Move: access change warning' },
    ],
  },
  {
    group: '16. Sharing',
    items: [
      { id: 'share-owner', name: 'Share page: owner' },
      { id: 'share-role-menu', name: 'Change a role' },
      { id: 'share-invite', name: 'Invite: people to invite' },
      { id: 'share-invite-sent', name: 'Invite sent' },
      { id: 'share-viewer', name: 'Editor or viewer' },
      { id: 'share-folder-settings', name: 'Folder settings' },
      { id: 'share-long-list', name: 'Long list' },
      { id: 'share-locked-role', name: 'Locked inherited role' },
      { id: 'share-below-inherited', name: 'Role options below inherited access' },
      { id: 'share-above-inherited', name: 'Role options above inherited access' },
      { id: 'share-invite-folder-access', name: 'Invite someone with folder access' },
      { id: 'share-direct-higher', name: 'Direct role higher than inherited' },
      { id: 'share-last-owner', name: 'Last owner' },
    ],
  },
  {
    group: '17. Collaboration',
    items: [
      { id: 'collab-cursors', name: 'People editing together' },
    ],
  },
  {
    group: '18. Presence',
    items: [
      { id: 'presence-many', name: 'Many viewers' },
      { id: 'presence-list', name: 'Viewers list' },
      { id: 'presence-card', name: 'Avatar hover' },
    ],
  },
  {
    group: '19. Edit history',
    items: [
      { id: 'history-details', name: 'Timestamp: who edited' },
      { id: 'history-activity', name: 'Activity panel' },
      { id: 'history-highlight', name: 'Changes highlighted' },
    ],
  },
  {
    group: '21. Notifications',
    items: [
      { id: 'toast-success', name: 'Success' },
      { id: 'toast-error', name: 'Error' },
      { id: 'toast-info', name: 'Info' },
      { id: 'toast-restored', name: 'Note restored' },
    ],
  },
  {
    group: '22. Settings',
    items: [
      { id: 'settings', name: 'Settings' },
      { id: 'avatar-menu', name: 'Avatar menu' },
    ],
  },
  {
    group: '23. Workspace settings',
    items: [
      { id: 'ws-panel', name: 'Workspace settings: members' },
      { id: 'ws-panel-scrolled', name: 'Members: scrolled to the right' },
      { id: 'add-member', name: 'Add someone: empty' },
      { id: 'add-member-suggest', name: 'Add someone: people from the organization' },
      { id: 'add-member-folders', name: 'Add someone: folders chosen' },
      { id: 'added-invite', name: 'Added to workspace' },
      { id: 'added-org', name: 'Added: person from the organization' },
      { id: 'members-invited', name: 'Members: invited' },
      { id: 'member-menu', name: 'Members: remove invited' },
      { id: 'member-remove', name: 'Remove invited: confirm' },
    ],
  },
  {
    // Not in Figma: content and states that test the layout and the behaviour
    group: 'Edge cases',
    items: [
      { id: 'edge-folder-open', name: 'Folder with subfolders and 39 notes' },
      { id: 'edge-all-notes', name: 'All: 161 notes with View more' },
      { id: 'edge-empty-folder', name: 'Empty folder' },
      { id: 'edge-deep-nesting', name: 'Deep nesting and a long folder name' },
      { id: 'edge-long-title', name: 'Very long note title' },
      { id: 'edge-all-styles', name: 'Every text style and list' },
      { id: 'edge-long-note', name: 'Very long note' },
      { id: 'edge-long-workspace', name: 'Long workspace name with a note open' },
      { id: 'edge-empty-workspace', name: 'New workspace with no notes' },
    ],
  },
];

// ?version=dec16: the Figma page "MVP (new requirements - Dec 16, 2026)". Its new screens join their groups; the screens
// it removed (Recent, the Private, Shared and Archive folders, archived pages) leave the list.
const DROPPED_DEC16 = ['sidebar-collapsed-note-tooltip', 'private-expanded', 'private-empty', 'private-long', 'search-archived'];
const ADDED_DEC16 = {
  '3. Dashboard: no note open': [
    { id: 'dashboard-sort-menu', name: 'Folders: sort menu' },
    { id: 'dashboard-private-hover', name: 'Private folder: hover' },
    { id: 'dashboard-private-notes', name: 'Private notes in an open folder' },
  ],
  '4. Collapsed sidebar': [{ id: 'sidebar-collapsed-private-tooltip', name: 'Sidebar: hover on a private folder' }],
  '6. Note: open, breadcrumbs': [{ id: 'note-date-hover', name: 'Date: hover shows the year' }],
};
export const scenarios = DEC16
  ? base.map((g) => ({ ...g, items: [...g.items.filter((i) => !DROPPED_DEC16.includes(i.id)), ...(ADDED_DEC16[g.group] || [])] }))
  : base;
