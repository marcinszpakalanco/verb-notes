# Serenity prototype

A clickable prototype built from Serenity 2.0: React Aria Components styled with Serenity tokens and motion patterns, Light and Dark, every width. A prototype is for trying a flow and testing it, never production code.

```sh
npm install
npx playwright install chromium   # once, for the QA
npm run dev                        # open the address it prints
npm run build && npm run qa        # QA: screenshots, accessibility, focus, reduced motion
```

Screens live in `src/App.jsx`, their list in `src/scenarios.js`, Serenity components in `src/serenity/`, their styles in `src/styles/components.css`. `src/styles/tokens.css`, `src/styles/motion.css` and `src/prototype/` come from the Serenity plugin and are never edited by hand.

## The panel and the frame

Press `?` on the page (Control+Shift+? also while typing in a field): PrototypePanel opens with the width of the prototype and the list of its scenarios. Esc or `?` closes it. Nothing on the screen shows it, so the message with the link says: press `?` for the scenarios.

- `src/scenarios.js` names the prototype, its `type` and the scenarios. `web` is a responsive web app: the full window, then 1024, 768 and a phone browser at 390. `app` is a mobile app: an iPhone at 390 and an iPad at 768 and 1024.
- An edge of the frame drags to any width from 390 to 1024; the bars show when the pointer is at the edge.
- The address keeps the view: `?screen=<id>` the scenario, `&w=390` the width, `&theme=dark` the Dark mode, `&bare=1` the screen alone, for user tests and recordings.
- On a real phone or tablet the prototype fills the screen, with no panel and no frame: send the link of a scenario.
