import React, { useState } from 'react';
import { LogIn } from './screens/LogIn.jsx';
import { Workspace } from './verb/Workspace.jsx';
import { DD_CHECKLIST, ddMarkdown, sharePage } from './verb/data.js';
import { moveWarnings, workspaceMembers } from './verb/data.js';
import { fileCardHtml, mentionHtml } from './verb/rich.js';

// The states the app opens in, one per scenario (Figma frame in the comment). Below 1024 the sidebar is a drawer, so the
// collapsed-sidebar states (4.x, desktop only) open with the note and the drawer closed there.
// Section 7 starts from a new note in Deal notes; lines: its paragraphs, first: the tag of its first line
// Sections 8 to 10 open the due diligence note in a given state (its Markdown), with extra state for the editor
const LINK_URL = 'https://fieldline.com/case-studies/novatech';
const dd = (md, extra = {}) => ({
  notes: { 'due-diligence': { title: 'Due diligence - NovaTech', folder: 'due-diligence', body: [], md } },
  noteId: 'due-diligence',
  ...extra,
});
const LINKED = ddMarkdown.link(`[Fieldline](${LINK_URL})`);
// Sections 12 and 13: the file and the person of the Figma screens
const CV = { name: 'jason-smith-cv-2026', ext: 'pdf', size: 487 * 1024 };
const ARLENE = { id: 'arlene', name: 'Arlene McCoy' };
const WRITING = "Investing in startups offers the potential for outsized returns, but it demands patience, conviction, and a high tolerance for uncertainty. Unlike public markets, where information is abundant and liquidity is immediate, early-stage investing requires backing teams and ideas long before product-market fit is proven. The best venture investors don't just provide capital — they bring networks, operational insight, and strategic guidance that help founders navigate the chaotic early years. Diversification across a portfolio of bets is essential, since most startups will fail, and returns tend to follow a power-law distribution where a single breakout company can define an entire fund's performance. For those willing to embrace the risk, startup investing remains one of the most dynamic ways to participate in innovation and long-term value creation.";
function newNote(lines = [], first = 'p', extra = '') {
  const html = (lines.length ? lines.map((l, i) => (i === 0 ? `<${first}>${l}</${first}>` : `<p>${l}</p>`)).join('') : '<p><br></p>') + extra;
  const title = lines.length ? lines[0].replace(/<[^>]+>/g, '') : 'Untitled';
  return {
    notes: { new: { title, folder: 'deal-notes', html, body: [] } },
    recent: ['new', 'series-a', 'q2', 'investor-update', 'pricing'],
    noteId: 'new',
    addTo: { folder: 'deal-notes', note: 'new' },
  };
}
// The note of sections 13, 18.2 and 19 sits in Deal notes but is not in Recent and leaves the counts as they are (Figma)
function sampleNote(lines, first) {
  const { recent, addTo, ...rest } = newNote(lines, first);
  return rest;
}
// Section 18 opens the linked due diligence note in Deal notes
const PITCH = { expanded: ['pitch-prep'], selectedFolder: 'pitch-prep' };
const NOVATECH = { noteId: 'due-diligence', expanded: ['due-diligence'] };
const WITH_INVITED = [...workspaceMembers, { id: 'john.miller@example.com', email: 'john.miller@example.com', invited: true, role: 'Member', added: 'Dec 15, 2026' }];
const MOVED_NOVATECH = { noteId: 'due-diligence', expanded: ['pitch-prep'], relocated: { note: 'due-diligence', to: 'pitch-prep' } };
const PRESENCE_NOTE = (() => { const b = dd(LINKED); return { ...b, notes: { 'due-diligence': { ...b.notes['due-diligence'], folder: 'deal-notes' } } }; })();
// Section 16 opens the note Due diligence - NovaTech in its folder, with the Share pop-up
const SHARE = { editing: false, noteId: 'due-diligence', expanded: ['due-diligence'] };
const SHARE_DIRECT = sharePage.direct;
const firstLogin = { editing: false, recent: ['welcome'], noteId: 'welcome' };
const STATES = {
  // 2. Onboarding
  onboarding: { ...firstLogin, onboarding: 'intro' }, // 2.0
  'onboarding-playing': { ...firstLogin, onboarding: 'playing' }, // 2.1
  // 3. Dashboard: no note open
  dashboard: {}, // 3.0
  'dashboard-switcher': { switcherOpen: true }, // 3.1
  'dashboard-add-folder': { force: 'folders', drawerOpen: true }, // 3.2
  'dashboard-new-folder': { newFolder: { parent: null }, drawerOpen: true }, // 3.3
  'dashboard-folder-menu': { folderMenu: 'meeting-notes', openSheet: 'folder:meeting-notes', selectedFolder: 'meeting-notes', drawerOpen: true }, // 3.4
  'dashboard-switcher-hover': { force: 'workspace' }, // 3.5
  'dashboard-long-name': { workspaceName: 'Startups Investment Club' }, // 3.6
  // 4. Collapsed sidebar
  // Dec 16 only (?version=dec16): 3.7, 3.8, 3.9, 4.6, 6.5
  'dashboard-sort-menu': { sortMenuOpen: true }, // 3.7
  'dashboard-private-hover': { tooltip: 'folder:drafts' }, // 3.8
  'dashboard-private-notes': { expanded: ['drafts'], tooltip: 'note:drafts-1' }, // 3.9
  'sidebar-collapsed-private-tooltip': { sidebar: 'collapsed', noteId: 'q2', tooltip: 'folder:drafts' }, // 4.6
  'note-date-hover': { noteId: 'series-a', editing: false, dateTip: true }, // 6.5
  'sidebar-collapsed': { sidebar: 'collapsed', noteId: 'q2' }, // 4.0
  'sidebar-collapsed-note-tooltip': { sidebar: 'collapsed', noteId: 'q2', tooltip: 'note:q2' }, // 4.1
  'sidebar-collapsed-folder-tooltip': { sidebar: 'collapsed', noteId: 'q2', tooltip: 'folder:investor-updates' }, // 4.2
  'sidebar-collapsed-special-tooltip': { sidebar: 'collapsed', noteId: 'q2', tooltip: 'special:trash' }, // 4.3
  'sidebar-folder-opened': { noteId: 'q2', expanded: ['investor-updates'] }, // 4.4
  'sidebar-special-opened': { noteId: 'trash-2', expanded: ['trash'], longTree: true, treeEnd: true }, // 4.5
  // 5. Special folders
  'trash-expanded': { noteId: 'trash-2', expanded: ['trash'], drawerOpen: true, longTree: true, treeEnd: true }, // 5.0
  'trash-menu': { noteId: 'trash-2', expanded: ['trash'], trashMenu: true, openSheet: 'trash', drawerOpen: true, longTree: true, treeEnd: true }, // 5.1
  'private-expanded': { noteId: 'p-team-2', expanded: ['private', 'p-team', 'p-investor', 'p-templates'], drawerOpen: true, longTree: true, treeEnd: true }, // 5.2
  'trash-empty': { emptySpecial: ['trash'], expanded: ['trash'], selectedFolder: 'trash', folderView: 'trash', drawerOpen: true }, // 5.3
  'private-empty': { emptySpecial: ['private'], expanded: ['private'], selectedFolder: 'private', folderView: 'private', drawerOpen: true }, // 5.4
  'tree-long': { ...sampleNote(['Sample header', WRITING, 'Please review']), longTree: true, drawerOpen: true }, // 5.5
  'tree-view-more': { ...sampleNote(['Sample header', WRITING, 'Please review']), longTree: true, drawerOpen: true }, // 5.6: long, scrolls under the fade
  'private-long': { noteId: 'q2', expanded: ['private', 'p-team', 'p-investor', 'p-templates'] }, // 5.7
  // 6. Note: open, breadcrumbs, view mode
  'note-from-recent': { noteId: 'series-a', editing: false }, // 6.0
  'note-in-folders': { noteId: 'term-sheet', expanded: ['investor-updates', 'subfolder', 'series-a-folder'], editing: false }, // 6.1
  'note-breadcrumb-clicked': { noteId: 'term-sheet', expanded: ['investor-updates', 'subfolder', 'series-a-folder'], selectedFolder: 'subfolder', drawerOpen: true, editing: false }, // 6.2
  // 7. New note and text styles
  'new-note': { ...newNote(), select: 'start' }, // 7.0
  'new-note-typing': { ...newNote(['Sample header']), select: 'end' }, // 7.1
  'new-note-writing': { ...newNote(['Sample header', WRITING]), select: 'end' }, // 7.2
  'new-note-bold': { ...newNote(['<b>Sample header</b>', WRITING]), select: 'first' }, // 7.3
  'new-note-styles': { ...newNote(['Sample header', WRITING]), select: 'first', styleMenuOpen: true }, // 7.4
  'new-note-title': { ...newNote(['Sample header', WRITING], 'h1'), select: 'first' }, // 7.5
  'checklist': dd(ddMarkdown.checklist(DD_CHECKLIST)), // 8.0
  'checklist-hover': dd(ddMarkdown.checklist(DD_CHECKLIST), { editor: { hoverCheck: 2 } }), // 8.1
  'checklist-new': dd(ddMarkdown.checklist([...DD_CHECKLIST, [false, '']]), { select: { checkEnd: true } }), // 8.2
  'link-selected': dd(ddMarkdown.base, { select: { text: 'Fieldline' } }), // 9.0
  'link-dialog': dd(ddMarkdown.base, { select: { text: 'Fieldline' }, editor: { linkDialog: 'add' } }), // 9.1
  'link-url': dd(ddMarkdown.base, { select: { text: 'Fieldline' }, editor: { linkDialog: 'add', linkValue: LINK_URL } }), // 9.2
  'link-added': dd(LINKED, { select: { caret: 'Fieldline' } }), // 9.3
  'link-search': dd(ddMarkdown.base.replace('end of the month.', 'end of the month. See '), { select: { caret: 'month. See ' }, editor: { linkDialog: 'add', linkValue: 'pipeline' } }), // 9.4
  'link-note': dd(ddMarkdown.noteLink, { select: { caret: 'review' } }), // 9.5
  'link-bar': dd(LINKED, { select: { caret: 'Fieldline', link: 0 } }), // 9.6
  'link-edit': dd(LINKED, { select: { text: 'Fieldline' }, editor: { linkDialog: 'edit', linkValue: LINK_URL } }), // 9.7
  'link-removed': dd(ddMarkdown.base, { select: { caret: 'Fieldline' } }), // 9.8
  'table-button': dd(ddMarkdown.base, { select: { caret: 'end of the month.' }, editor: { hoverTable: true } }), // 10.0
  'table': dd(ddMarkdown.table), // 10.1
  'table-cell': dd(ddMarkdown.table, { select: { cell: [2, 1] } }), // 10.2
  'table-row-menu': dd(ddMarkdown.table, { select: { cell: [2, 1] }, editor: { tableMenu: 'row' } }), // 10.3
  'table-col-menu': dd(ddMarkdown.table, { select: { cell: [2, 1] }, editor: { tableMenu: 'col' } }), // 10.4
  'mention-typing': { ...sampleNote(['Sample header', WRITING, 'Please review']), select: 'end' }, // 13.0
  'mention-list': { ...sampleNote(['Sample header', WRITING, 'Please review @']), select: 'end', editor: { mention: true } }, // 13.1
  'mention-hover': { ...sampleNote(['Sample header', WRITING, 'Please review @']), select: 'end', editor: { mention: true, mentionHover: 1 } }, // 13.2
  'mention-added': { ...sampleNote(['Sample header', WRITING, `Please review ${mentionHtml({ ...ARLENE, by: 'John Carter', at: new Date().toISOString() })}\u200b`]), select: 'end' }, // 13.3
  'mention-card': { ...sampleNote(['Sample header', WRITING, `Please review ${mentionHtml({ ...ARLENE, by: 'Brooklyn Simmons', at: new Date(Date.now() - 2 * 864e5).toISOString() })}\u200b`]), select: 'end', editor: { personCard: 0 } }, // 13.4
  // Edge cases, not in Figma: content and states that stretch the layout
  'edge-folder-open': { noteId: 'fin-2', expanded: ['deal-notes', 'deal-fintech'] },
  'edge-all-notes': { expanded: ['all'], selectedFolder: 'all' },
  'edge-empty-folder': { selectedFolder: 'meeting-notes', folderView: 'meeting-notes' },
  'edge-deep-nesting': { noteId: 'idea-deep-1', expanded: ['product-ideas', 'roadmap', 'roadmap-q1', 'roadmap-mobile', 'roadmap-research'] },
  'edge-long-title': { noteId: 'edge-long-title', recent: ['edge-long-title', 'series-a', 'q2', 'investor-update', 'pricing'], addTo: { folder: 'deal-notes', note: 'edge-long-title' } },
  // 14. Search: recent pages (a row hovered), results, archived pages included, no results, no recent pages
  'search-recent': { search: { hover: 'q2' } },
  'search-results': { search: { query: 'NovaTech' } },
  'search-archived': { search: { query: 'NovaTech', archived: true } },
  'search-no-results': { search: { query: 'NovaTech board deck 2019' } },
  'search-no-recent': { search: { noRecent: true } },
  // 16. Sharing: the pop-up of the note Due diligence - NovaTech (Figma 16.0 to 16.12)
  'share-owner': { ...SHARE, share: {} }, // 16.0
  'share-role-menu': { ...SHARE, share: { menu: 'page:albert' } }, // 16.1
  'share-invite': { ...SHARE, share: { toInvite: [{ id: 'jordan', role: 'Viewer' }], focus: true } }, // 16.2
  'share-invite-sent': { ...SHARE, share: { direct: [...SHARE_DIRECT, { id: 'jordan', role: 'Viewer', invited: true }] } }, // 16.3
  'share-viewer': { ...SHARE, viewOnly: true, share: { as: 'arlene' } }, // 16.4
  'share-folder-settings': { ...SHARE, share: { view: 'folder' } }, // 16.5
  'share-long-list': { ...SHARE, share: { long: true } }, // 16.6
  'share-locked-role': { ...SHARE, share: { tip: 'marvin' } }, // 16.7
  'share-below-inherited': { ...SHARE, share: { menu: 'page:marvin' } }, // 16.8
  'share-above-inherited': { ...SHARE, share: { direct: [...SHARE_DIRECT, { id: 'arlene', role: 'Editor' }], menu: 'page:arlene' } }, // 16.9
  'share-invite-folder-access': { ...SHARE, share: { toInvite: [{ id: 'arlene', role: 'Editor' }], menu: 'invite:arlene' } }, // 16.10
  'share-direct-higher': { ...SHARE, share: { direct: SHARE_DIRECT.map((d) => (d.id === 'marvin' ? { ...d, role: 'Owner' } : d)) } }, // 16.11
  'share-last-owner': { ...SHARE, share: { folder: sharePage.folder.map((f) => (f.id === 'brooklyn' ? { ...f, role: 'Editor' } : f)), menu: 'page:andrew' } }, // 16.12
  // 18. Presence: 12 people in the note (18.0, 18.1) and 5 (18.2)
  'presence-many': { ...PRESENCE_NOTE, presence: 'many', presenceUi: { counterTip: true } }, // 18.0
  'presence-list': { ...PRESENCE_NOTE, presence: 'many', presenceUi: { list: true } }, // 18.1
  // 15. Moving notes: Pitch feedback from Andrew is dragged from Pitch prep (15.0 to 15.4)
  'move-hover': { ...PITCH, force: 'note:pitch-2' }, // 15.0
  'move-grab': { ...PITCH, drag: { noteId: 'pitch-2', lifted: false } }, // 15.1
  'move-over': { ...PITCH, drag: { noteId: 'pitch-2', title: 'Pitch feedback from Andrew', x: 196, y: 360, dx: 122, dy: 22, w: 208, over: 'deal-notes' } }, // 15.2
  'move-done': { ...PITCH, relocated: { note: 'pitch-2', to: 'deal-notes' }, snackbar: 'Note has been moved' }, // 15.3
  'move-over-view-only': { ...PITCH, drag: { noteId: 'pitch-2', title: 'Pitch feedback from Andrew', x: 196, y: 616, dx: 122, dy: 22, w: 208, over: null } }, // 15.4
  'move-actions': { ...NOVATECH, drawerOpen: true, force: 'recent:due-diligence', openSheet: 'note:due-diligence' }, // 15.5: a long press on the note in Recent
  'move-sheet': { ...NOVATECH, move: { noteId: 'due-diligence' } }, // 15.6
  'move-sheet-expanded': { ...NOVATECH, move: { noteId: 'due-diligence', expanded: ['deal-notes'] } }, // 15.7
  'move-warning': { ...NOVATECH, move: { noteId: 'due-diligence' }, moveWarn: { noteId: 'due-diligence', to: 'deal-notes', toName: 'Deal notes', people: moveWarnings['due-diligence>deal-notes'], via: 'auto' } }, // 15.8
  'folder-move-warning': { ...NOVATECH, editing: false, move: { folderId: 'due-diligence' }, moveWarn: { folderId: 'due-diligence', to: 'deal-notes', pos: 'into', toName: 'Deal notes', people: moveWarnings['due-diligence>deal-notes'] } }, // 15.12
  // 21. Notifications: Due diligence - NovaTech after it was moved to Pitch prep
  'toast-success': { ...MOVED_NOVATECH, snackbar: 'Note has been moved' }, // 21.0
  'toast-error': { ...MOVED_NOVATECH, snackbar: { kind: 'error', text: "The note couldn't be saved due to a network issue. Check your connection and try again.", action: { id: 'retry', label: 'Retry' } } }, // 21.1
  'toast-info': { ...MOVED_NOVATECH, viewOnly: true, snackbar: { kind: 'info', text: 'This note is read-only.', action: { id: 'request-access', label: 'Request access' } } }, // 21.2
  'toast-restored': { noteId: 'term-sheet', expanded: ['investor-updates', 'subfolder', 'series-a-folder'], snackbar: { kind: 'success', text: 'Note restored to Series A', action: { id: 'view-note', label: 'View note', noteId: 'term-sheet' } } }, // 21.3
  // 22, 23. Settings and workspace settings (Andrew Huberman, the owner of Startups)
  'avatar-menu': { avatarMenu: true, openSheet: 'account:me' }, // 22.2: a menu on desktop, a sheet on touch
  settings: { page: 'settings' }, // 22.0, 23.0
  'ws-panel': { page: 'settings', wsPanel: {} }, // 23.1
  'ws-panel-scrolled': { page: 'settings', wsPanel: { scrolled: true } }, // 23.2
  'add-member': { page: 'settings', wsPanel: {}, addMember: {} }, // 23.3
  'add-member-suggest': { page: 'settings', wsPanel: {}, addMember: { email: 'ja', suggest: true } }, // 23.4
  'add-member-folders': { page: 'settings', wsPanel: {}, addMember: { email: 'john.miller@example.com', checked: ['deal-notes'], open: ['deal-notes'] } }, // 23.5
  'added-invite': { page: 'settings', wsPanel: {}, members: WITH_INVITED, addMember: { step: 'added', added: { email: 'john.miller@example.com' } } }, // 23.6
  'added-org': { page: 'settings', wsPanel: {}, members: [...workspaceMembers, { id: 'james', name: 'James Taylor', email: 'james.taylor@merck.com', initials: 'JT', role: 'Member', added: 'Dec 15, 2026' }], addMember: { step: 'added-org', added: { name: 'James Taylor' } } }, // 23.7
  'members-invited': { page: 'settings', wsPanel: {}, members: WITH_INVITED }, // 23.8
  'member-menu': { page: 'settings', wsPanel: { menu: 'john.miller@example.com' }, members: WITH_INVITED, openSheet: 'member:john.miller@example.com' }, // 23.9
  'member-remove': { page: 'settings', wsPanel: {}, members: WITH_INVITED, removeMember: WITH_INVITED[WITH_INVITED.length - 1] }, // 23.10
  // 17.0 People editing together: the note's collaborators; colours are the Figma badge colours
  'collab-cursors': { noteId: 'series-a', cursors: [
    { name: 'Andrew Miles', color: 'var(--vn-cursor-violet)', after: 'Pro-rata rights for all investors above $250K' },
    { name: 'Kasia Nowak', color: 'var(--vn-cursor-turquoise)', after: 'Anti-dilution' },
    { name: 'Tom Reed', color: 'var(--vn-cursor-pumpkin)', after: 'partial release at milestones' },
  ] },
  // 19. Edit history
  'history-details': { ...sampleNote(['Sample header', WRITING, 'Please review']), select: 'end', detailsOpen: true }, // 19.0
  'history-activity': { ...sampleNote(['Sample header', WRITING]), activity: {} }, // 19.2
  'history-highlight': { ...sampleNote(['Sample header', WRITING]), activity: { highlight: 'May 4-0', picked: true }, changeHighlight: 'albert' }, // 19.3: Albert's entry on May 4; on mobile the note with the highlight
  'presence-card': { ...sampleNote(['Sample header', WRITING, 'Please review']), presence: 'five', presenceUi: { card: 'Jerome Bell' } }, // 18.2
  'edge-all-styles': { noteId: 'edge-styles', addTo: { folder: 'templates', note: 'edge-styles' } },
  'edge-long-note': { noteId: 'edge-long-note', addTo: { folder: 'deal-fintech', note: 'edge-long-note' } },
  'edge-empty-workspace': { emptyWorkspace: true, recent: [] },
  'edge-long-workspace': { workspaceName: 'Startups Investment Club Europe', noteId: 'q2' },
};

// The screens of the prototype: one entry per screen and per state. Its id is the id of a scenario in src/scenarios.js and what ?screen= opens.
// Every screen gets go(id) to move to another screen. A screen draws no status bar, browser bar or home indicator: PrototypeFrame does.
export const SCREENS = {
  // 1. Log in (Figma 1.0 and 1.1)
  login: ({ go }) => <LogIn go={go} />,
  'login-signing-in': ({ go }) => <LogIn go={go} isSigningIn />,
  'login-no-access': ({ go }) => <LogIn go={go} variant="no-access" />,
  // 2 to 4: the app
  ...Object.fromEntries(Object.entries(STATES).map(([id, initial]) => [id, ({ go }) => <Workspace go={go} initial={initial} />])),
};

// initial: the id to open. onScreen: tells the panel which screen the person went to.
export function App({ initial, onScreen }) {
  const [screen, setScreen] = useState(SCREENS[initial] ? initial : Object.keys(SCREENS)[0]);
  // A screen of a later section that is not built yet is ignored, so a flow never breaks.
  const go = (id) => { if (!SCREENS[id]) return; setScreen(id); onScreen?.(id); };
  const Screen = SCREENS[screen];
  return <Screen key={screen} go={go} />;
}
