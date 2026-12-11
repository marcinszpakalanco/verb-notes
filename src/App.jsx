import React, { useState } from 'react';
import { LogIn } from './screens/LogIn.jsx';
import { Workspace } from './verb/Workspace.jsx';

// The states the app opens in, one per scenario (Figma frame in the comment). Below 1024 the sidebar is a drawer, so the
// collapsed-sidebar states (4.x, desktop only) open with the note and the drawer closed there.
// Section 7 starts from a new note in Deal notes; lines: its paragraphs, first: the tag of its first line
const WRITING = "Investing in startups offers the potential for outsized returns, but it demands patience, conviction, and a high tolerance for uncertainty. Unlike public markets, where information is abundant and liquidity is immediate, early-stage investing requires backing teams and ideas long before product-market fit is proven. The best venture investors don't just provide capital — they bring networks, operational insight, and strategic guidance that help founders navigate the chaotic early years. Diversification across a portfolio of bets is essential, since most startups will fail, and returns tend to follow a power-law distribution where a single breakout company can define an entire fund's performance. For those willing to embrace the risk, startup investing remains one of the most dynamic ways to participate in innovation and long-term value creation.";
function newNote(lines = [], first = 'p') {
  const html = lines.length ? lines.map((l, i) => (i === 0 ? `<${first}>${l}</${first}>` : `<p>${l}</p>`)).join('') : '<p><br></p>';
  const title = lines.length ? lines[0].replace(/<[^>]+>/g, '') : 'Untitled';
  return {
    notes: { new: { title, folder: 'deal-notes', html, body: [] } },
    recent: ['new', 'series-a', 'q2', 'investor-update', 'pricing'],
    noteId: 'new',
    addTo: { folder: 'deal-notes', note: 'new' },
  };
}
const firstLogin = { recent: ['welcome'], noteId: 'welcome' };
const STATES = {
  // 2. Onboarding
  onboarding: { ...firstLogin, onboarding: 'intro' }, // 2.0
  'onboarding-playing': { ...firstLogin, onboarding: 'playing' }, // 2.1
  // 3. Dashboard: no note open
  dashboard: {}, // 3.0
  'dashboard-switcher': { switcherOpen: true }, // 3.1
  'dashboard-add-folder': { force: 'folders' }, // 3.2
  'dashboard-new-folder': { newFolder: { parent: null } }, // 3.3
  'dashboard-folder-menu': { folderMenu: 'meeting-notes', openSheet: 'folder:meeting-notes', selectedFolder: 'meeting-notes', drawerOpen: true }, // 3.4
  'dashboard-switcher-hover': { force: 'workspace' }, // 3.5
  'dashboard-long-name': { workspaceName: 'Startups Investment Club' }, // 3.6
  // 4. Collapsed sidebar
  'sidebar-collapsed': { sidebar: 'collapsed', noteId: 'q2' }, // 4.0
  'sidebar-collapsed-note-tooltip': { sidebar: 'collapsed', noteId: 'q2', tooltip: 'note:q2' }, // 4.1
  'sidebar-collapsed-folder-tooltip': { sidebar: 'collapsed', noteId: 'q2', tooltip: 'folder:investor-updates' }, // 4.2
  'sidebar-collapsed-special-tooltip': { sidebar: 'collapsed', noteId: 'q2', tooltip: 'special:trash' }, // 4.3
  'sidebar-folder-opened': { noteId: 'q2', expanded: ['investor-updates'] }, // 4.4
  'sidebar-special-opened': { noteId: 'q2', expanded: ['trash'] }, // 4.5
  // 5. Special folders
  'trash-expanded': { noteId: 'trash-2', expanded: ['trash'] }, // 5.0
  'trash-menu': { noteId: 'trash-2', expanded: ['trash'], trashMenu: true, openSheet: 'trash', drawerOpen: true }, // 5.1
  'private-expanded': { noteId: 'p-team-2', expanded: ['private', 'p-team', 'p-investor', 'p-templates'] }, // 5.2
  'trash-empty': { emptySpecial: ['trash'], expanded: ['trash'], selectedFolder: 'trash', folderView: 'trash' }, // 5.3
  'private-empty': { emptySpecial: ['private'], expanded: ['private'], selectedFolder: 'private', folderView: 'private' }, // 5.4
  'tree-long': { noteId: 'q2', longTree: true, showAllFolders: true, expanded: ['investor-updates'] }, // 5.5
  'tree-view-more': { noteId: 'q2', longTree: true }, // 5.6
  'private-long': { noteId: 'q2', expanded: ['private', 'p-team', 'p-investor', 'p-templates'], showAllPrivate: true }, // 5.7
  // 6. Note: open, breadcrumbs, view mode
  'note-from-recent': { noteId: 'series-a' }, // 6.0
  'note-in-folders': { noteId: 'term-sheet', expanded: ['investor-updates', 'subfolder', 'series-a-folder'] }, // 6.1
  'note-breadcrumb-clicked': { noteId: 'term-sheet', expanded: ['investor-updates', 'subfolder', 'series-a-folder'], selectedFolder: 'subfolder' }, // 6.2
  'note-view-menu': { noteId: 'series-a', viewMenuOpen: true, openSheet: 'view' }, // 6.3
  'note-markdown': { noteId: 'series-a', view: 'markdown' }, // 6.4
  // 7. New note and text styles
  'new-note': { ...newNote(), select: 'start' }, // 7.0
  'new-note-typing': { ...newNote(['Sample header']), select: 'end' }, // 7.1
  'new-note-writing': { ...newNote(['Sample header', WRITING]), select: 'end' }, // 7.2
  'new-note-bold': { ...newNote(['<b>Sample header</b>', WRITING]), select: 'first' }, // 7.3
  'new-note-styles': { ...newNote(['Sample header', WRITING]), select: 'first', styleMenuOpen: true }, // 7.4
  'new-note-title': { ...newNote(['Sample header', WRITING], 'h1'), select: 'first' }, // 7.5
  // Edge cases, not in Figma: content and states that stretch the layout
  'edge-folder-open': { noteId: 'fin-2', expanded: ['deal-notes', 'deal-fintech'] },
  'edge-all-notes': { expanded: ['all'], selectedFolder: 'all' },
  'edge-empty-folder': { selectedFolder: 'meeting-notes', folderView: 'meeting-notes' },
  'edge-deep-nesting': { noteId: 'idea-deep-1', expanded: ['product-ideas', 'roadmap', 'roadmap-q1', 'roadmap-mobile', 'roadmap-research'] },
  'edge-long-title': { noteId: 'edge-long-title', recent: ['edge-long-title', 'series-a', 'q2', 'investor-update', 'pricing'], addTo: { folder: 'deal-notes', note: 'edge-long-title' } },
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
