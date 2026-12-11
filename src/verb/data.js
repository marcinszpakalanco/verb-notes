// The content of the Verb Notes prototype, as the Figma screens show it (sections 2 to 4 of "MVP Designs Source of Truth").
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

const Q2 = [
  "Investing in startups offers the potential for outsized returns, but it demands patience, conviction, and a high tolerance for uncertainty. Unlike public markets, where information is abundant and liquidity is immediate, early-stage investing requires backing teams and ideas long before product-market fit is proven. The best venture investors don't just provide capital — they bring networks, operational insight, and strategic guidance that help founders navigate the chaotic early years. Diversification across a portfolio of bets is essential, since most startups will fail, and returns tend to follow a power-law distribution where a single breakout company can define an entire fund's performance. For those willing to embrace the risk, startup investing remains one of the most dynamic ways to participate in innovation and long-term value creation.",
  'Please review',
];

// body: paragraphs; a paragraph can be an array of parts, { video: text } is the link that opens the tour again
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
  'series-a': { title: 'Series A term sheet notes', folder: 'investor-updates', body: ['Notes from the term sheet call. Open questions on the option pool and the board seat.'] },
  q2: { title: 'Q2 pipeline review', folder: 'deal-notes', body: Q2 },
  'investor-update': { title: 'Investor update draft - April', folder: 'investor-updates', body: ['Draft of the April update for our LPs.'] },
  pricing: { title: 'Pricing model v3', folder: 'product-ideas', body: ['Third pass on the pricing model, per seat with a team floor.'] },
  'due-diligence': { title: 'Due diligence - NovaTech', folder: 'due-diligence', body: ['Checklist and findings from the NovaTech diligence.'] },
  'offsite-ideas': { title: 'Q1 offsite ideas', folder: 'trash', body: ['Ideas for the Q1 offsite.'] },
  'fund-review': { title: '2025 fund review', folder: 'archive', body: ['The 2025 fund review.'] },
  'board-feedback': { title: 'Board deck feedback', folder: 'shared', body: ['Feedback on the board deck.'] },
};

export const recentNotes = ['series-a', 'q2', 'investor-update', 'pricing', 'due-diligence'];

// count: the notes inside (no badge when it is missing); children: subfolders
export const folders = [
  { id: 'all', name: 'All', count: 161, inCollapsed: false },
  { id: 'deal-notes', name: 'Deal notes', count: 39 },
  { id: 'investor-updates', name: 'Investor updates', count: 16, children: [{ id: 'subfolder', name: 'Subfolder' }, { id: 'another-one', name: 'Another one' }] },
  { id: 'meeting-notes', name: 'Meeting notes' },
  { id: 'pitch-prep', name: 'Pitch prep', count: 2 },
  { id: 'due-diligence', name: 'Due diligence', count: 1 },
  { id: 'product-ideas', name: 'Product ideas', count: 8 },
  { id: 'team', name: 'Team', count: 31 },
  { id: 'legal', name: 'Legal & compliance', count: 29 },
  { id: 'templates', name: 'Templates', count: 35 },
];

// The special folders at the bottom of the sidebar, with the notes they hold when opened
export const specialFolders = [
  { id: 'trash', name: 'Trash', icon: 'trash', notes: ['offsite-ideas'] },
  { id: 'archive', name: 'Archive', icon: 'archive', notes: ['fund-review'] },
  { id: 'shared', name: 'Shared', icon: 'share', notes: ['board-feedback'] },
  { id: 'private', name: 'Private', icon: 'user', notes: ['welcome'] },
];

export const folderName = (id, list = folders) => {
  for (const f of list) {
    if (f.id === id) return f.name;
    const child = f.children && folderName(id, f.children);
    if (child) return child;
  }
  return specialFolders.find((s) => s.id === id)?.name;
};
