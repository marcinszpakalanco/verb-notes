import React from 'react';
import { createRoot } from 'react-dom/client';
import './styles/tokens.css'; // generated from the Serenity token JSON; never edited by hand
import './styles/motion.css'; // one class per Serenity motion pattern; never edited by hand
import './styles/base.css';
import './styles/components.css';
import './styles/verb.css'; // Verb Notes values from the Figma file that Serenity 2.0 has no token for: Log in
import './styles/verb-app.css'; // the same for the app: onboarding, sidebar, top bar, note
import './prototype/prototype.css'; // PrototypePanel and PrototypeFrame; never edited by hand
import { Prototype } from './prototype/Prototype.jsx';
import { prototype, scenarios } from './scenarios.js';
import { App, SCREENS } from './App.jsx';

// The address: ?screen=<id> opens a scenario, &w=390 to 1024 sets the width, &bare=1 shows the screen alone (user tests,
// recordings, the QA).
// Verb Notes is Light only (Marcin, Dec 11, 2026): the Light mode whatever the system or &theme= says.
document.documentElement.dataset.theme = 'light';
createRoot(document.getElementById('root')).render(<Prototype prototype={prototype} scenarios={scenarios} App={App} screens={SCREENS} />);
