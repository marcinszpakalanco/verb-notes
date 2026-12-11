// The prototype and its scenarios. PrototypePanel (press ? on the page) lists them, and every one has its own address: ?screen=<id>.
// Verb Notes, built 1:1 from the Figma page Design MVP, section "MVP Designs Source of Truth" (file AWuKcEZqrBDdXeVkvniU1c),
// section by section. Group names follow the Figma sections.

export const prototype = {
  name: 'Verb Notes',
  type: 'web', // a responsive web app: the full window, then 1024, 768 and a phone browser at 390
  address: 'notes.verb.com',
};

// One entry per screen and per state, named as people say it, in the order of the flow.
export const scenarios = [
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
];
