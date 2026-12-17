// The content of the Verb Notes prototype, as the Figma screens show it (sections 2 to 7 of "MVP Designs Source of Truth").
import avatarJohn from '../assets/avatar-john.png';
import avatar1 from '../assets/avatar-1.png';
import avatar2 from '../assets/avatar-2.png';
import avatar3 from '../assets/avatar-3.png';
import avatar4 from '../assets/avatar-4.png';
import avatar5 from '../assets/avatar-5.png';
import personAlbert from '../assets/person-albert.png';
import personArlene from '../assets/person-arlene.png';
import personJerome from '../assets/person-jerome.png';
import personBrooklyn from '../assets/person-brooklyn.png';
import personAndrew from '../assets/person-andrew.jpg';
import personMarvin from '../assets/person-marvin.jpg';
import personArleneShare from '../assets/person-arlene-share.png';
import logoSolve from '../assets/logo-solve.svg';
import logoLua from '../assets/logo-lua.svg';
import { makeNotes } from './library.js';

// The signed-in person: Andrew Huberman, the owner of Startups (22, 23; Marcin, Dec 15). The photo file keeps its old name.
export const me = { firstName: 'Andrew', name: 'Andrew Huberman', email: 'andrew.huberman@merck.com', avatar: avatarJohn };

// The people in a note, the first two are in it now (the green dot)
export const collaborators = [
  { name: 'Andrew Miles', avatar: avatar1, online: true },
  { name: 'Kasia Nowak', avatar: avatar2, online: true },
  { name: 'Tom Reed', avatar: avatar3 },
  { name: 'Lena Park', avatar: avatar4 },
  { name: 'Omar Haddad', avatar: avatar5 },
];

// The people of the workspace that @ lists (13.1), with their Figma photos
export const people = [
  { id: 'albert', name: 'Albert Flores', avatar: personAlbert },
  { id: 'arlene', name: 'Arlene McCoy', avatar: personArlene },
  { id: 'jerome', name: 'Jerome Bell', avatar: personJerome },
  { id: 'brooklyn', name: 'Brooklyn Simmons', avatar: personBrooklyn },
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
  'due-diligence': { title: 'Due diligence - NovaTech', folder: 'due-diligence', body: [] },
  'term-sheet': { title: 'Term sheet notes', heading: true, folder: 'series-a-folder', body: TERM_SHEET, md: termSheetMd('Term sheet notes') },
  'update-draft': { title: 'Investor update draft', folder: 'series-a-folder', body: FILLER },
  'fund-review': { title: '2025 fund review', folder: 'archive', body: FILLER },
  'board-feedback': { title: 'Board deck feedback', folder: 'shared', body: FILLER },
  // Archived pages that only search shows (14.2): they match NovaTech by title and by content
  'archived-novatech-intro': { title: 'NovaTech intro call 2024', folder: 'archive', body: ['First call with the NovaTech founders. Too early for a Series A, worth a check-in next year.'] },
  'archived-deal-flow': { title: 'Deal flow review Q4 2024', folder: 'archive', body: ['We passed on NovaTech at seed: too early for us.', 'Revisit after their first enterprise customers. Valuation expectations were above our range.'] },
};

// The note of sections 8 to 10 (Figma 9.0): a due diligence write-up. Its section names are plain Body lines, as in Figma.
const DD_INTRO = 'NovaTech came to us through Marta at Fieldline, who led their seed two years ago and is putting more money in this round. They sell scheduling and dispatch software to mid-size logistics operators, the companies running between forty and four hundred trucks that are too big for spreadsheets and too small for the enterprise suites. The round is $18M at $90M post, with $6M already soft-circled. They want a decision by the end of the month.';
const DD_REST = `What the company does

A dispatcher at a regional carrier spends most of the day rebuilding the same plan. A driver calls in sick, a customer moves a pickup window, a truck fails inspection, and the whole afternoon gets replanned by hand on a whiteboard. NovaTech replaces the whiteboard. It pulls in orders, driver hours, and vehicle status, proposes a plan, and rebuilds it every time something moves.
The part that actually sells is the rebuilding. Competitors optimise a clean plan overnight and fall apart when reality arrives at nine in the morning. NovaTech was built assuming the plan is always wrong, which is why dispatchers keep it open all day instead of exporting a route sheet and closing the tab.

Where the revenue comes from

Annual recurring revenue is $4.2M across 62 customers, up from $1.6M a year ago. The median contract is $48k and the largest is $310k. Growth has come almost entirely from referral inside two verticals, refrigerated freight and building materials, where operators know each other and talk. Nobody on the team can yet explain how to sell into a third vertical, and the two attempts they made last year both stalled after pilots.

Contract structure

Everything is annual, paid up front, priced per truck rather than per seat. Per-truck pricing has been good for them because it grows with the customer without a renegotiation, and it survives the thing that kills seat pricing in this market, which is that dispatchers quit constantly and nobody wants to buy licences for a role with sixty percent turnover.

Renewal risk

Two customers worth $190k combined have gone quiet and both renew in September. Their champion in each case left the company. This is the failure mode to watch: adoption is deep with the dispatcher and shallow with everyone above them, so when the dispatcher leaves there is often nobody left who can defend the line item.

Team

Priya Raghunathan spent nine years at a carrier before starting this, first in operations and then running dispatch for the western region. She is the reason the product understands the job. In the demo she talked for twenty minutes about hours-of-service rules without opening a slide, and when we asked what dispatchers get wrong most often she answered with a story about a specific driver rather than a category of problem. That kind of detail is hard to fake and harder to hire. It also explains why the product does a handful of unglamorous things extremely well and ignores most of what the category considers table stakes.
Tom Weller, the other founder, built routing systems at a mapping company for six years and is credible on the hard part of the technology. He owns the solver and the data model and has resisted several attempts by customers to turn the product into a general workflow tool, which is the right instinct and has probably cost them a few deals. The two of them have worked together since the seed and the split is clean: Priya decides what gets built and Tom decides how. We saw no evidence of the arguing-through-the-product pattern that usually shows up by this stage, though we also only saw them together in a room where they were selling.

The hiring record is lopsided. Everything below the founders is strong. Nine of the eleven engineers came through referral, attrition is one person in two years, and the two senior hires we spoke to both took pay cuts to join, which usually means they believed the founder rather than the deck. Everything beside the founders is missing. There is no commercial leader after two searches, the second of which ended in an offer that was declined in March. Sales today is Priya plus two account executives who joined last summer and have closed nothing outside her referral network. Customer success is one person carrying 62 accounts and doing onboarding on the side.

Open questions
- Whether per-truck pricing holds above five hundred trucks, where procurement gets involved and starts asking for enterprise terms
- What the third vertical is, and whether anyone besides Priya can open it
- Why the two enterprise pilots stalled, in the customers' words rather than the founders'
- How much of the 118% net retention is genuine expansion versus customers growing their fleets on their own
- What happens to the September renewals, and whether either account can be saved before the round closes

Recommendation

Worth a second meeting, with the reference calls done first rather than after. The product is good and the founder knows the job better than anyone else we have seen in this category, which is not a small thing. The concern is not the technology or the market, it is that the entire go-to-market motion currently runs through one person's reputation in two verticals, and $90M asks us to believe that generalises. Ask for the churned accounts and the stalled pilots, not the reference list they offer.`;
const DD_TABLE = '| Metric | Value | Comment |\n| --- | --- | --- |\n| ARR | $4.2M | Up from $1.6M |\n| Customers | 62 | Two verticals |\n| Median contract | $48k | Largest $310k |';
export const DD_TITLE = 'Due diligence — NovaTech';
// The note's Markdown in each state of sections 8 to 10
export const ddMarkdown = {
  base: `${DD_TITLE}\n\n${DD_INTRO}\n\n${DD_REST}`,
  checklist: (items) => `${DD_TITLE}\n\nNovaTech came to us through Marta at Fieldline, who led their seed two years ago and is putting more money in this round. The round is $18M at $90M post, with $6M already soft-circled. They want a decision by the end of the month.\n\nNext steps\n\n${items.map(([done, t]) => `- [${done ? 'x' : ' '}] ${t}`).join('\n')}\n\nRecommendation\n\nWorth a second meeting, with the reference calls done first rather than after. The product is good and the founder knows the job better than anyone else we have seen in this category.`,
  link: (link) => `${DD_TITLE}\n\n${DD_INTRO.replace('Fieldline', link || 'Fieldline')}\n\n${DD_REST}`,
  noteLink: `${DD_TITLE}\n\n${DD_INTRO} See [Q2 pipeline review](#note:q2).\n\n${DD_REST}`,
  table: `${DD_TITLE}\n\n${DD_INTRO}\n\n${DD_TABLE}\n\n${DD_REST}`,
};
export const DD_CHECKLIST = [
  [true, 'Ask for the churned accounts and stalled pilots'],
  [true, 'Schedule the reference calls first'],
  [false, 'Check per-truck pricing above 500 trucks'],
  [false, 'Find out why the enterprise pilots stalled'],
  [false, 'Decide on the September renewals'],
];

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

// The folder tree: children are subfolders, notes are the notes inside. The counts in the sidebar are worked out from it,
// so they always match what opens (Deal notes 39, All 161).
const N = (prefix, folder, domain, titles) => makeNotes(notes, prefix, folder, domain, titles);

export const folders = [
  { id: 'all', name: 'All', virtual: true, inCollapsed: false },
  {
    id: 'deal-notes', name: 'Deal notes',
    children: [
      { id: 'deal-fintech', name: 'Fintech', notes: N('fin', 'deal-fintech', 'fintech', ['Ledgerly - first meeting', 'Ledgerly - unit economics', 'PayRail - BaaS risk review', 'Kontra - SME lending model', 'Fintech market sizing 2026', 'Stablecoin payouts - landscape', 'Open banking in the EU - PSD3', 'Card issuing margins']) },
      { id: 'deal-health', name: 'Healthcare', notes: N('health', 'deal-health', 'healthcare', ['Mira Health - clinical pilot', 'Mira Health - reimbursement path', 'Tidepool - FDA pathway', 'Virtual care economics', 'Remote patient monitoring map', 'Clinic AI scribe comparison', 'Healthcare data compliance notes']) },
      { id: 'deal-bio', name: 'Biohacking', notes: N('bio', 'deal-bio', 'biohacking', ['Longevity clinics - market scan', 'Glucose monitors for non-diabetics', 'Sleep tech teardown - Somna', 'Peptides - regulatory risk', 'Wearables retention benchmarks', 'Biomarker testing D2C']) },
      { id: 'deal-climate', name: 'Climate', notes: N('climate', 'deal-climate', 'climate', ['Kelp Robotics - ocean farming', 'Grid storage - long duration', 'Carbon removal offtakes', 'Heat pumps - installer marketplace', 'Climate fintech - green loans']) },
    ],
    notes: ['series-a', 'q2', ...N('deal', 'deal-notes', 'fintech', ['Seed round memo - Ledgerly', 'Pass memo - Cartwheel AI', 'IC prep - Northvale co-invest', 'Founder call - Mira Health', 'Market map - embedded finance', 'Reference checks - Tidepool', 'Follow-on decision - Quanta Labs', 'Q3 pipeline review', 'Secondary offer - Brightloop', 'Valuation notes - Kelp Robotics', 'Thesis - vertical AI for clinics'])],
  },
  {
    id: 'investor-updates', name: 'Investor updates',
    children: [
      { id: 'subfolder', name: 'Subfolder', children: [{ id: 'series-a-folder', name: 'Series A', notes: ['term-sheet', 'update-draft'] }] },
      { id: 'another-one', name: 'Another one', notes: N('lp', 'another-one', 'fund', ['LP letter - Q1 draft', 'LP letter - Q2 draft', 'Fund II close timeline', 'Co-investor list']) },
    ],
    notes: ['investor-update', ...N('upd', 'investor-updates', 'fund', ['Investor update - May', 'Investor update - June', 'Portfolio KPIs - H1', 'Down round playbook', 'Board deck - Ledgerly Q3', 'Annual meeting agenda', 'Fund performance summary', 'Reserve allocation notes', 'Mark-ups and mark-downs'])],
  },
  { id: 'meeting-notes', name: 'Meeting notes' },
  { id: 'pitch-prep', name: 'Pitch prep', notes: N('pitch', 'pitch-prep', 'fund', ['Demo day pitch - outline', 'Pitch feedback from Andrew']) },
  { id: 'due-diligence', name: 'Due diligence', notes: ['due-diligence'] },
  {
    id: 'product-ideas', name: 'Product ideas',
    // A deep chain with a long name, for the edge cases of nesting and truncation
    children: [{ id: 'roadmap', name: 'Roadmap 2027', children: [{ id: 'roadmap-q1', name: 'Q1', children: [{ id: 'roadmap-mobile', name: 'Mobile', children: [{ id: 'roadmap-research', name: 'Customer research and interviews for quick capture', notes: N('idea-deep', 'roadmap-research', 'product', ['Mobile quick capture']) }] }] }] }],
    notes: ['pricing', ...N('idea', 'product-ideas', 'product', ['AI summaries for long notes', 'Shared folders v2', 'Weekly digest email', 'Template gallery', 'Offline mode', 'Slack import'])],
  },
  {
    id: 'team', name: 'Team', viewOnly: true, // the person can only view it (15.1)
    children: [
      { id: 'team-1on1', name: '1:1s', notes: N('oneonone', 'team-1on1', 'team', ['1:1 - Sarah', '1:1 - James', '1:1 - Sofia', '1:1 - Mia', '1:1 - Ethan', '1:1 - Andrew', '1:1 - Lena', '1:1 - Tom', '1:1 - Omar', '1:1 - Kasia']) },
      { id: 'team-hiring', name: 'Hiring', notes: N('hiring', 'team-hiring', 'team', ['VP Engineering - scorecard', 'Analyst role - job post', 'Interview loop - platform', 'Candidate debrief - Priya', 'Candidate debrief - Marco', 'Comp bands 2027', 'Referral bonus policy', 'Onboarding checklist - analysts']) },
      { id: 'team-offsites', name: 'Offsites', notes: N('offsite', 'team-offsites', 'team', ['Lisbon offsite - agenda', 'Offsite retro', 'Team values draft', 'Planning 2027 - themes', 'Offsite budget']) },
    ],
    notes: N('team', 'team', 'team', ['Team OKRs Q3', 'Weekly team sync', 'Holiday calendar', 'Tools we use', 'Remote work guidelines', 'Learning budget', 'Team health survey', 'Promotion criteria']),
  },
  {
    id: 'legal', name: 'Legal & compliance', viewOnly: true,
    children: [
      { id: 'legal-contracts', name: 'Contracts', notes: N('contract', 'legal-contracts', 'legal', ['NDA - standard terms', 'SAFE - post-money notes', 'Side letter - Northvale', 'MFN clauses explained', 'Pro-rata rights tracker', 'Board consent - template', 'Option grant process', 'Convertible note terms', 'Data processing agreement', 'Vendor contract - cloud', 'Advisor agreement', 'Employment contract - EU']) },
      { id: 'legal-compliance', name: 'Compliance', notes: N('compliance', 'legal-compliance', 'legal', ['GDPR checklist', 'AML and KYC for the fund', 'SEC filing calendar', 'Conflict of interest policy', 'Insider trading policy', 'ESG reporting', 'HIPAA basics for health deals', 'SOC 2 readiness', 'Whistleblower policy']) },
    ],
    notes: N('legal', 'legal', 'legal', ['Cap table hygiene', 'Legal counsel contacts', 'Trademark filing - Verb', 'IP assignment review', 'Fund LPA highlights', 'Carried interest notes', 'Regulatory watch - AI Act', 'Litigation hold - none']),
  },
  {
    id: 'templates', name: 'Templates',
    children: [
      { id: 'tpl-meetings', name: 'Meeting templates', notes: N('tplm', 'tpl-meetings', 'template', ['Founder first call', 'Partner meeting', 'Board meeting', '1:1 template', 'Weekly sync', 'Customer call', 'Expert call', 'Reference check', 'Retro', 'Kickoff']) },
      { id: 'tpl-memos', name: 'Deal memo templates', notes: N('tpld', 'tpl-memos', 'template', ['Seed memo', 'Series A memo', 'Pass memo', 'IC memo', 'Market map', 'Competitive teardown', 'Due diligence checklist', 'Term sheet comparison', 'Follow-on memo', 'Exit memo']) },
      { id: 'tpl-updates', name: 'Updates', notes: N('tplu', 'tpl-updates', 'template', ['Monthly investor update', 'LP quarterly letter', 'Portfolio KPI report', 'Board deck outline', 'Team weekly update']) },
    ],
    notes: N('tpl', 'templates', 'template', ['Hiring scorecard', 'Job post', 'Interview notes', 'Onboarding plan', 'OKR template', 'Project brief', 'Pipeline hygiene checklist', 'Postmortem', 'Product spec', 'Research note']),
  },
];

// More folders for the long tree (5.5 and 5.6)
export const moreFolders = [
  { id: 'portfolio', name: 'Portfolio', notes: N('portfolio', 'portfolio', 'fund', ['Ledgerly - board notes', 'Mira Health - KPIs', 'Kelp Robotics - hiring plan']) },
  { id: 'lp-relations', name: 'LP relations', notes: N('lprel', 'lp-relations', 'fund', ['LP map', 'Fund III soft circles']) },
  { id: 'research', name: 'Research', notes: N('research', 'research', 'biohacking', ['Longevity reading list', 'AI in diagnostics', 'Payments infra 2027', 'Agentic commerce']) },
  { id: 'hiring', name: 'Hiring', notes: N('hire', 'hiring', 'team', ['Venture partner search']) },
  { id: 'events', name: 'Events', notes: N('events', 'events', 'team', ['Founders dinner - Berlin', 'Web Summit plan']) },
  { id: 'fund-ops', name: 'Fund operations', notes: N('ops', 'fund-ops', 'fund', ['Capital call calendar', 'Fund admin contacts', 'Audit prep 2026']) },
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

// Dec 16 (Figma page "MVP (new requirements - Dec 16, 2026)", ?version=dec16): Private, Shared and Archive are no longer
// special folders. Private notes live in private folders, Drafts and Personal notes, at the end of the one folder list,
// with a lock on their icons (3.0, 3.8, 3.9). The welcome note is in Drafts (2.0). Trash is the only special folder.
const D_DRAFTS = filler('drafts', ['Q1 goals', 'Interview questions'], 'drafts');
const D_PERSONAL = filler('personal', ['Weekly journal', 'Career goals 2027'], 'personal-notes');
export const dec16Data = {
  privateFolders: [
    { id: 'drafts', name: 'Drafts', private: true, notes: ['welcome', ...D_DRAFTS] },
    { id: 'personal-notes', name: 'Personal notes', private: true, notes: D_PERSONAL },
  ],
  specialFolders: specialFolders.filter((s) => s.id === 'trash'),
  noteDate: '9:41pm Aug 25', // 6.5: time, short month, day; the year is in the tooltip
};

// What a special folder says in the note area: the banner on an opened note, the banner and empty state when it is empty
export const SPECIAL_COPY = {
  trash: {
    noteBanner: 'This note is in Trash and will be permanently deleted in 23 days.',
    banner: 'Notes in Trash are permanently deleted after 30 days.',
    emptyTitle: 'Trash is empty',
    emptyHint: 'Deleted notes will appear here',
  },
  private: {
    noteBanner: 'Only you can see this note. Move it to a folder to share.',
    banner: 'Only you can see your private notes',
    emptyTitle: 'No private notes yet',
    emptyHint: 'Create or move a note here to make it private',
  },
  archive: { emptyTitle: 'Archive is empty', emptyHint: 'Archived notes will appear here.' },
  shared: { emptyTitle: 'Nothing shared yet', emptyHint: 'Notes shared with you will appear here.' },
};

// Notes the edge cases open: a very long title, every text style, a very long note
export const edgeNotes = {
  'edge-long-title': {
    title: 'Due diligence - NovaTech Series B extension with a secondary sale and a revised option pool for the new leadership team',
    folder: 'deal-notes',
    md: '# Due diligence - NovaTech Series B extension with a secondary sale and a revised option pool for the new leadership team\n\nA title this long is cut with an ellipsis in Recent, in the tree and in the tooltip-free breadcrumbs, and wraps in the note.',
    body: [],
  },
  'edge-styles': {
    title: 'Every text style',
    folder: 'templates',
    md: [
      '# Title: Every text style', '## Section', '### Subsection', '#### Minor section',
      'Body text with **bold**, *italic*, ~~strikethrough~~ and <u>underline</u> in one line.',
      '- A bulleted list\n- With a second item\n- And a third, longer one that wraps on a narrow screen to show the indent',
      '1. A numbered list\n2. Second step\n3. Third step',
    ].join('\n\n'),
    body: [],
  },
  'edge-long-note': {
    title: 'Fintech market sizing 2026 - full report',
    folder: 'deal-fintech',
    md: Array.from({ length: 8 }, (_, i) => makeLong(i)).join('\n\n'),
    body: [],
  },
};
function makeLong(i) {
  const md = notes[`fin-${(i % 8) + 1}`].md.split('\n\n').slice(1).join('\n\n');
  return i === 0 ? `# Fintech market sizing 2026 - full report\n\n${md}` : `## Part ${i + 1}\n\n${md}`;
}

notes['due-diligence'].md = ddMarkdown.base;

// 16. Sharing: the people of the Share pop-up and Folder settings (Figma 16.0 to 16.12) and the roles of the page
// "Due diligence - NovaTech" and of its folder "Due diligence"
export const sharePeople = {
  andrew: { name: 'Andrew Huberman', email: 'andrew.huberman@merck.com', avatar: personAndrew },
  albert: { name: 'Albert Flores', email: 'albert.flores@merck.com', avatar: personAlbert },
  marvin: { name: 'Marvin McKinney', email: 'marvin.mckinney@merck.com', avatar: personMarvin },
  jerome: { name: 'Jerome Bell', email: 'jerome.bell@merck.com', avatar: personJerome },
  arlene: { name: 'Arlene McCoy', email: 'arlene.mccoy@merck.com', avatar: personArleneShare }, // section 16 has its own photo of Arlene
  brooklyn: { name: 'Brooklyn Simmons', email: 'brooklyn.simmons@merck.com', avatar: personBrooklyn },
  esther: { name: 'Esther Howard', email: 'esther.howard@merck.com', avatar: avatar1 },
  cameron: { name: 'Cameron Williamson', email: 'cameron.williamson@merck.com', avatar: avatar2 },
  darrell: { name: 'Darrell Steward', email: 'darrell.steward@merck.com', avatar: avatar3 },
  jordan: { name: 'Jordan Lee', email: 'jordan@merck.com', initials: 'JL' },
};
export const sharePage = {
  folderName: 'Due diligence',
  folderOwner: 'brooklyn',
  direct: [{ id: 'andrew', role: 'Owner' }, { id: 'albert', role: 'Editor' }, { id: 'marvin', role: 'Viewer' }],
  folder: [{ id: 'marvin', role: 'Editor' }, { id: 'jerome', role: 'Editor' }, { id: 'arlene', role: 'Viewer' }, { id: 'brooklyn', role: 'Owner' }],
  longExtra: [{ id: 'esther', role: 'Editor' }, { id: 'cameron', role: 'Viewer' }, { id: 'darrell', role: 'Viewer' }],
};

// 18. Presence: who has the note open. "many" is 12 people (18.0, 18.1), "five" is 5 others (18.2). You come first, then the
// rest most recent first, so the top bar shows the first ones after you.
const presencePeople = {
  you: { name: 'Andrew Huberman', avatar: personAndrew, you: true },
  albert: { name: 'Albert Flores', avatar: personAlbert, online: true },
  jerome: { name: 'Jerome Bell', avatar: personJerome, online: true },
  marvin: { name: 'Marvin McKinney', avatar: personMarvin },
  arlene: { name: 'Arlene McCoy', avatar: personArleneShare },
  brooklyn: { name: 'Brooklyn Simmons', avatar: personBrooklyn },
  esther: { name: 'Esther Howard', avatar: avatar1 },
  cameron: { name: 'Cameron Williamson', avatar: avatar2 },
  darrell: { name: 'Darrell Steward', avatar: avatar3 },
  jenny: { name: 'Jenny Wilson', avatar: avatar4 },
  kristin: { name: 'Kristin Watson', avatar: personArlene },
  wade: { name: 'Wade Warren', initials: 'WW' },
};
export const presenceSets = {
  many: ['you', 'albert', 'jerome', 'marvin', 'arlene', 'brooklyn', 'esther', 'cameron', 'darrell', 'jenny', 'kristin', 'wade'].map((k) => presencePeople[k]),
  five: ['you', 'albert', 'jerome', 'marvin', 'arlene', 'brooklyn'].map((k) => presencePeople[k]),
};

// 15.8: who loses or lowers access when Due diligence - NovaTech moves from Due diligence to Deal notes
export const moveWarnings = {
  'due-diligence>deal-notes': [
    { name: 'Jerome Bell', avatar: personJerome, sub: 'Editor from Due diligence', before: 'Editor', after: 'No access' },
    { name: 'Arlene McCoy', avatar: personArleneShare, sub: 'Viewer from Due diligence', before: 'Viewer', after: 'No access' },
    { name: 'Brooklyn Simmons', avatar: personBrooklyn, sub: 'Owner now, Viewer in Deal notes', before: 'Owner', after: 'Viewer' }, // the folder's owner (16)
  ],
};

// 19. Edit history: who edited the note, newest first, grouped by day. Each person has a colour (Figma 19.2): the bar,
// the highlight of their changes in the note (13%), the entry background (7%) and the label under the change.
// The change is found in the note by its first and last words (19.3).
const tint = (hex, a) => `${hex}${a}`;
const histPerson = (name, avatar, color, change, extra = {}) => ({
  name, short: name.split(' ')[0], avatar, color, highlight: tint(color, '21'), tint: tint(color, '11'), label: color, change, ...extra,
});
export const activity = {
  details: { edited: { name: 'Jerome Bell', date: 'Aug 25, 2026' }, created: { name: 'Esther Howard', date: 'May 3, 2026' } },
  people: {
    albert: histPerson('Albert Flores', personAlbert, '#8a2bff', { from: 'and returns tend', to: 'value creation.' }, { highlight: '#5600c221', tint: '#5600c211', label: '#7c3aed' }),
    arlene: histPerson('Arlene McCoy', personArleneShare, '#00b8b2', { from: 'Unlike public markets', to: 'is immediate,' }),
    jerome: histPerson('Jerome Bell', personJerome, '#ff7b01', { from: 'The best venture investors', to: 'chaotic early years.' }),
    marvin: histPerson('Marvin McKinney', personMarvin, '#f0b200', { from: 'Diversification across', to: 'startups will fail,' }),
    esther: histPerson('Esther Howard', avatar1, '#307eff', { from: 'Investing in startups', to: 'tolerance for uncertainty.' }),
  },
  days: [
    { label: 'Yesterday', entries: [['albert', '1:12pm'], ['arlene', '10:32am'], ['jerome', '9:41am'], ['marvin', '8:30am'], ['esther', '4:57am']].map(([who, time]) => ({ who, time })) },
    { label: 'May 7', entries: ['arlene', 'marvin', 'esther'].map((who) => ({ who })) },
    { label: 'May 4', entries: ['albert', 'arlene', 'jerome', 'esther'].map((who) => ({ who })) },
    { label: 'May 2', entries: ['albert', 'arlene', 'jerome', 'marvin', 'jerome', 'esther'].map((who) => ({ who })) },
  ],
};

// 23. Workspace settings: the members of Startups with their workspace role, and the people of the organization the
// Add someone field suggests (23.4)
export const workspaceInfo = { documents: 214, folders: 11, plan: 'Team', lastActive: 'Just now', version: '1.0.0', signInLink: 'notes.verb.com', today: 'Dec 15, 2026' };
export const workspaceMembers = [
  { id: 'andrew', name: 'Andrew Huberman', email: 'andrew.huberman@merck.com', avatar: avatarJohn, role: 'Owner', added: 'Jun 7, 2025', you: true },
  { id: 'arlene', name: 'Arlene McCoy', email: 'arlene.mccoy@outlook.com', avatar: personArleneShare, role: 'Moderator', added: 'Oct 11, 2025' },
  { id: 'brooklyn', name: 'Brooklyn Simmons', email: 'brooklyn.simmons@icloud.com', avatar: personBrooklyn, role: 'Member', added: 'Oct 2, 2025' },
  { id: 'albert', name: 'Albert Flores', email: 'albert.flores@gmail.com', avatar: personAlbert, role: 'Member', added: 'Sep 12, 2025' },
  { id: 'jerome', name: 'Jerome Bell', email: 'jerome.bell@outlook.com', avatar: personJerome, role: 'Member', added: 'Sep 30, 2025' },
  { id: 'marvin', name: 'Marvin McKinney', email: 'marvin.mckinney@gmail.com', avatar: personMarvin, role: 'Member', added: 'Oct 15, 2025' },
  { id: 'esther', name: 'Esther Howard', email: 'esther.howard@yahoo.com', avatar: avatar1, role: 'Member', added: 'Jul 19, 2025' },
  { id: 'cameron', name: 'Cameron Williamson', email: 'cameron.williamson@gmail.com', avatar: avatar2, role: 'Member', added: 'Sep 22, 2025' },
];
export const orgPeople = [
  { id: 'james', name: 'James Taylor', email: 'james.taylor@merck.com', initials: 'JT' },
  { id: 'jacob', name: 'Jacob Jones', email: 'jacob.jones@merck.com', initials: 'JJ' },
];
