import React, { useState } from 'react';
import { LogIn } from './screens/LogIn.jsx';

// The screens of the prototype: one entry per screen and per state. Its id is the id of a scenario in src/scenarios.js and what ?screen= opens.
// Every screen gets go(id) to move to another screen. A screen draws no status bar, browser bar or home indicator: PrototypeFrame does.
export const SCREENS = {
  // 1. Log in (Figma 1.0 and 1.1)
  login: ({ go }) => <LogIn go={go} />,
  'login-signing-in': ({ go }) => <LogIn go={go} isSigningIn />,
  'login-no-access': ({ go }) => <LogIn go={go} variant="no-access" />,
};

// initial: the id to open. onScreen: tells the panel which screen the person went to.
export function App({ initial, onScreen }) {
  const [screen, setScreen] = useState(SCREENS[initial] ? initial : Object.keys(SCREENS)[0]);
  // A screen of a later section that is not built yet is ignored, so a flow never breaks.
  const go = (id) => { if (!SCREENS[id]) return; setScreen(id); onScreen?.(id); };
  const Screen = SCREENS[screen];
  return <Screen key={screen} go={go} />;
}
