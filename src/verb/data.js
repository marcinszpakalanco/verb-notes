// The content of the Verb Notes prototype, as the Figma screens show it (sections 2 to 7 of "MVP Designs Source of Truth").
import avatarJohn from '../assets/avatar-john.png';
import avatar1 from '../assets/avatar-1.png';
import avatar2 from '../assets/avatar-2.png';
import avatar3 from '../assets/avatar-3.png';
import avatar4 from '../assets/avatar-4.png';
import avatar5 from '../assets/avatar-5.png';
import logoSolve from '../assets/logo-solve.svg';
import logoLua from '../assets/logo-lua.svg';

export const me = { firstName: 'John', name: 'John Carter', avatar: avatarJohn };

// The people in a note, the first two are in it now (the green dot)
export const collaborators = [
  { name: 'Andrew Miles', avatar: avatar1, online: true },
  { name: 'Kasia Nowak', avatar: avatar2, online: true },
  { name: 'Tom Reed', avatar: avatar3 },
  { name: 'Lena Park', avatar: avatar4 },
  { name: 'Omar Haddad', avatar: avatar5 },
];

// logo: null is the Verb jewel
export const workspaces = [
  { id: 'startups', name: 'Startups', logo: null, shortcut: '1' },
  { id: 'solve', name: 'Solve', logo: logoSolve, shortcut: '2' },
  { id: 'lua', name: 'Lua', logo: logoLua, shortcut: '3' },
];

export const NOTE_DATE = 'Aug 25, 2026 at 9:41pm';

// The body text the Figma screens use for most notes
const FILLER = [
  "Investing in startups offers the potential for outsized returns, but it demands patience, conviction, and a high tolerance for uncertainty. Unlike public markets, where information is abundant and liquidity is immediate, early-stage investing requires backing teams and ideas long before product-market fit is proven. The best venture investors don't just provide capital — they bring networks, operational insight, and strategic guidance that help founders navigate the chaotic early years. Diversification across a portfolio of bets is essential, since most startups will fail, and returns tend to follow a power-law distribution where a single breakout company can define an entire fund's performance. For those willing to embrace the risk, startup investing remains one of the most dynamic ways to participate in innovation and long-term value creation.",
  'Please review',
];

// The term sheet note of section 6, as rich text (lines of a paragraph split by \n) and as its Markdown (6.4)
const TERM_SHEET = [
  'Pre-money valuation: $12M\nRound size: $3M\nLead investor: Northvale Capital\nCo-investors: TBD (2 slots open, talking to Meridian Ventures and Blackpine Group)',
  'Northvale initial offer came in at $10M pre-money. We countered at $14M based on ARR multiple (6.2x on $2.1M ARR). Settled on $12M after two rounds. James led the negotiation, Sofia prepared the financials deck.',
  'Key terms discussed:\n1x non-participating liquidation preference\nPro-rata rights for all investors above $250K\nBoard seat for lead investor (Northvale nominates, we approve)\nObserver seat available for co-investors\nStandard vesting 4yr / 1yr cliff for founders\nDrag-along rights at 2x return threshold Standard ROFR and co-sale provisions',
  'Option pool:\nExpand to 12% pre-money (currently 8.5%)\nNeed to allocate 2% to planned VP Engineering hire in Q3\nRemaining 1.5% reserved for early employee refreshers (Mia and Ethan flagged)',
  'Cap table impact:\nFounders diluted from 74% to ~58%\nSeed investors (Angel round) diluted from 18% to ~14%\nESOP moves from 8.5% to 12%\nNew investors get ~16%',
  'Open items:\nAnti-dilution clause — broad-based weighted average vs. full ratchet (James to clarify with Northvale by EOW)\nInformation rights threshold — $250K or $500K? Northvale pushing for $250K, we prefer $500K to limit reporting overhead\nRight of first refusal — mutual or investor-only? Legal precedent favors mutual but Northvale wants investor-only\nPay-to-play provision — Northvale wants it, co-investors may resist\nFounder lockup period — 12 months proposed, we want 6 months with partial release at milestones',
  'Comparable deals reviewed:\nToolStack Series A (2025) — $15M pre, 1x non-participating, 10% pool\nQantify Series A (2025) — $9M pre, 1x participating capped at 3x, 15% pool\nBrightLoop Series A (2026) — $11M pre, 1x non-participating, 12% pool',
];

const termSheetMd = (title) => `# ${title}

Pre-money valuation: $12M
Round size: $3M
Lead investor: Northvale Capital
Co-investors: TBD (2 slots open, talking to Meridian Ventures and Blackpine Group)

Northvale initial offer came in at $10M pre-money. We countered at $14M based on ARR multiple (6.2x on $2.1M ARR). Settled on $12M after two rounds. James led the negotiation, Sofia prepared the financials deck.

## Key terms discussed

- 1x non-participating liquidation preference
- Pro-rata rights for all investors above $250K
- Board seat for lead investor (Northvale nominates, we approve)
- Observer seat available for co-investors
- Standard vesting 4yr / 1yr cliff for founders
- Drag-along rights at 2x return threshold
- Standard ROFR and co-sale provisions

## Option pool

Expand to 12% pre-money (currently 8.5%)
- 2% allocated to planned VP Engineering hire in Q3
- 1.5% reserved for early employee refreshers (Mia and Ethan flagged)

## Cap table impact

| Stakeholder | Before | After |
|---|---|---|
| Founders | 74% | ~58% |
| Seed investors (Angel round) | 18% | ~14% |
| ESOP | 8.5% | 12% |
| New investors | — | ~16% |

## Open items

- **Anti-dilution clause** — broad-based weighted average vs. full ratchet (James to clarify with Northvale by EOW)
- **Information rights threshold** — $250K or $500K? Northvale pushing for $250K, we prefer $500K to limit reporting overhead
- **Right of first refusal** — mutual or investor-only? Legal precedent favors mutual but Northvale wants investor-only
- **Pay-to-play provision** — Northvale wants it, co-investors may resist
- **Founder lockup period** — 12 months proposed, we want 6 months with partial release at milestones

## Comparable deals reviewed

- ToolStack Series A (2025) — $15M pre, 1x non-participating, 10% pool
- Qantify Series A (2025) — $9M pre, 1x participating capped at 3x, 15% pool
- BrightLoop Series A (2026) — $11M pre, 1x non-participating, 12% pool
`;

// heading: the first line is a Heading (H2), else Body. body: paragraphs; a paragraph can be an array of parts,
// { video: text } is the link that opens the tour again. md: the note's own Markdown (else it is made from the text).
export const notes = {
  welcome: {
    title: 'Welcome to Verb Notes',
    heading: true,
    folder: 'private',
    body: [
      'Verb Notes is where your team writes things down and finds them later. A few things worth knowing before you start:',
      'Write in markdown. Type "# " for a heading, "- " for a list or "[ ] " for a checklist, and the text formats as you type.',
      'Mention people with @. Type @ and a name to bring a teammate into a note. They get notified and can open it right away.',
      'Access comes from folders. Everyone with access to a folder can open the pages inside it. To give one person access to a single page, use Share at the top of the page.',
      'You can delete this note whenever you like. It lives in your Private folder.',
      ['Missed the tour? ', { video: 'Watch the 1‑minute video' }, '.'],
    ],
  },
  'series-a': { title: 'Series A term sheet notes', heading: true, folder: 'deal-notes', body: TERM_SHEET, md: termSheetMd('Series A term sheet notes') },
  q2: { title: 'Q2 pipeline review', folder: 'deal-notes', body: FILLER },
  'investor-update': { title: 'Investor update draft - April', folder: 'investor-updates', body: ['Draft of the April update for our LPs.'] },
  pricing: { title: 'Pricing model v3', folder: 'product-ideas', body: ['Third pass on the pricing model, per seat with a team floor.'] },
  'due-diligence': { title: 'Due diligence - NovaTech', folder: 'due-diligence', body: ['Checklist and findings from the NovaTech diligence.'] },
  'term-sheet': { title: 'Term sheet notes', heading: true, folder: 'series-a-folder', body: TERM_SHEET, md: termSheetMd('Term sheet notes') },
  'update-draft': { title: 'Investor update draft', folder: 'series-a-folder', body: FILLER },
  'fund-review': { title: '2025 fund review', folder: 'archive', body: FILLER },
  'board-feedback': { title: 'Board deck feedback', folder: 'shared', body: FILLER },
};

// Notes made from a title, with the Figma filler text; folder: where they live, from: where a deleted note goes back to
const filler = (prefix, titles, folder, extra = {}) => titles.map((title, i) => {
  const id = `${prefix}-${i + 1}`;
  notes[id] = { title, folder, body: FILLER, ...extra };
  return id;
});

const TRASH = filler('trash', [
  'Series A term sheet notes', 'Q2 pipeline review', 'Investor update draft - April', 'Pricing model v3', 'Due diligence - NovaTech',
  'Seed round term sheet notes', 'Q3 pipeline review', 'LP update draft - September', 'Cap table model v2', 'Due diligence - Lumen Robotics',
], 'trash', { from: 'deal-notes' });

const P_TEAM = filler('p-team', ['Personal reflections', '1:1 notes with Sarah', 'Comp & carry notes'], 'p-team');
const P_INVESTOR = filler('p-investor', ['Carry split thoughts', 'Note to self - LP call'], 'p-investor');
const P_LEGAL = filler('p-legal', ['NDA questions', 'Side letter review', 'Compliance checklist'], 'p-legal');
const P_TEMPLATES = filler('p-templates', ['Q3 performance review', 'Gut check - Lumen Robotics', 'Interview notes - template', 'Ideas for next fund', 'Notes before partner meeting'], 'p-templates');
const P_LOOSE = filler('p', ['Draft - hard conversation', 'Feedback on co-founders', 'Career goals 2027', 'Weekly journal', 'Carry split thoughts', 'Note to self - follow up with Andrew'], 'private');

export const recentNotes = ['series-a', 'q2', 'investor-update', 'pricing', 'due-diligence'];

// The folder tree. count: the notes inside (no badge when it is missing); children: subfolders; notes: the notes in it
export const folders = [
  { id: 'all', name: 'All', count: 161, inCollapsed: false },
  { id: 'deal-notes', name: 'Deal notes', count: 39 },
  {
    id: 'investor-updates', name: 'Investor updates', count: 16,
    children: [
      { id: 'subfolder', name: 'Subfolder', count: 2, children: [{ id: 'series-a-folder', name: 'Series A', count: 2, notes: ['term-sheet', 'update-draft'] }] },
      { id: 'another-one', name: 'Another one' },
    ],
  },
  { id: 'meeting-notes', name: 'Meeting notes' },
  { id: 'pitch-prep', name: 'Pitch prep', count: 2 },
  { id: 'due-diligence', name: 'Due diligence', count: 1 },
  { id: 'product-ideas', name: 'Product ideas', count: 8 },
  { id: 'team', name: 'Team', count: 31 },
  { id: 'legal', name: 'Legal & compliance', count: 29 },
  { id: 'templates', name: 'Templates', count: 35 },
];

// More folders for the long tree (5.5 and 5.6)
export const moreFolders = [
  { id: 'portfolio', name: 'Portfolio', count: 12 },
  { id: 'lp-relations', name: 'LP relations', count: 9 },
  { id: 'research', name: 'Research', count: 21 },
  { id: 'hiring', name: 'Hiring', count: 6 },
  { id: 'events', name: 'Events', count: 4 },
  { id: 'fund-ops', name: 'Fund operations', count: 17 },
];

// The special folders, a block at the bottom of the sidebar. They expand inline like folders.
export const specialFolders = [
  { id: 'trash', name: 'Trash', icon: 'trash', notes: TRASH, menu: true },
  { id: 'archive', name: 'Archive', icon: 'archive', notes: ['fund-review'] },
  { id: 'shared', name: 'Shared', icon: 'share', notes: ['board-feedback'] },
  {
    id: 'private', name: 'Private', icon: 'user',
    children: [
      { id: 'p-team', name: 'Team', count: 3, notes: P_TEAM },
      { id: 'p-investor', name: 'Investor updates', count: 2, notes: P_INVESTOR },
      { id: 'p-legal', name: 'Legal & compliance', count: 3, notes: P_LEGAL },
      { id: 'p-templates', name: 'Templates', count: 5, notes: P_TEMPLATES },
    ],
    notes: [...P_LOOSE, 'welcome'],
  },
];

// What a special folder says in the note area: the banner on an opened note, the banner and empty state when it is empty
export const SPECIAL_COPY = {
  trash: {
    noteBanner: 'This note is in Trash and will be permanently deleted in 23 days.',
    banner: 'Notes in Trash are permanently deleted after 30 days.',
    emptyTitle: 'Trash is empty',
    emptyHint: 'Deleted notes will appear here.',
  },
  private: {
    noteBanner: 'Only you can see this note. Move it to a folder to share it.',
    banner: 'Only you can see notes in Private.',
    emptyTitle: 'No private notes yet',
    emptyHint: 'Notes you create here stay private.',
  },
  archive: { emptyTitle: 'Archive is empty', emptyHint: 'Archived notes will appear here.' },
  shared: { emptyTitle: 'Nothing shared yet', emptyHint: 'Notes shared with you will appear here.' },
};
