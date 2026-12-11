import React, { useState } from 'react';
import { LogIn } from './screens/LogIn.jsx';
import { Workspace } from './verb/Workspace.jsx';

// The states the app opens in, one per scenario (Figma frame in the comment). Below 1024 the sidebar is a drawer, so the
// collapsed-sidebar states (4.x, desktop only) open with the note and the drawer closed there.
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
  'dashboard-folder-menu': { folderMenu: 'meeting-notes', folderSheet: 'meeting-notes', currentFolder: 'meeting-notes', drawerOpen: true }, // 3.4
  'dashboard-switcher-hover': { force: 'workspace' }, // 3.5
  'dashboard-long-name': { workspaceName: 'Startups Investment Club' }, // 3.6
  // 4. Collapsed sidebar
  'sidebar-collapsed': { sidebar: 'collapsed', noteId: 'q2' }, // 4.0
  'sidebar-collapsed-note-tooltip': { sidebar: 'collapsed', noteId: 'q2', tooltip: 'note:q2' }, // 4.1
  'sidebar-collapsed-folder-tooltip': { sidebar: 'collapsed', noteId: 'q2', tooltip: 'folder:investor-updates' }, // 4.2
  'sidebar-collapsed-special-tooltip': { sidebar: 'collapsed', noteId: 'q2', tooltip: 'special:trash' }, // 4.3
  'sidebar-folder-opened': { noteId: 'q2', expanded: ['investor-updates'] }, // 4.4
  'sidebar-special-opened': { noteId: 'q2', expanded: ['trash'] }, // 4.5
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
