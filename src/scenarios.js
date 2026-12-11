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
];
