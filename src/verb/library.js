// Sample notes for the folder tree: startups, fintech, healthcare, biohacking, climate, the fund itself. Every note is Markdown
// with a title, paragraphs, headings, lists and bold, so every text feature can be tried on real-looking content.

// n different items of a pool, starting at a place that depends on the note
const pick = (pool, i, n) => Array.from({ length: n }, (_, k) => pool[((i * 3) + k) % pool.length]);

const POOLS = {
  fintech: {
    intro: [
      'Payments margins keep compressing, so the teams that win own a second revenue line: lending, FX or treasury yield.',
      'The founders come from Adyen and Revolut and have shipped regulated products before, which shortens every licence conversation.',
      'Embedded finance is moving from cards to credit; whoever holds the underwriting data holds the margin.',
      'Unit economics look healthy at the current volume, but interchange alone will not carry the company past Series B.',
      'European open banking finally works at scale, and PSD3 should make account-to-account payments cheaper than cards.',
      'The risk is the sponsor bank: two of the last five BaaS partners in the US were hit with consent orders this year.',
    ],
    heads: ['Key numbers', 'Risks', 'What we like', 'Open questions', 'Competition'],
    items: [
      'Take rate of 38 bps on volume, up from 31 bps a year ago',
      'Net revenue retention at 132% across the SME cohort',
      'CAC payback under 9 months through accountant partners',
      'Default rate of 2.1% on the lending book, inside the model',
      'Licence in Lithuania gives passporting across the EU',
      'Dependence on one sponsor bank for card issuing',
      'Stripe and Airwallex can bundle the same feature for free',
      'Treasury yield adds about 18% to gross margin while rates stay high',
    ],
  },
  healthcare: {
    intro: [
      'Clinics lose roughly two hours a day to documentation, and an AI scribe that clinicians trust is a wedge into the whole workflow.',
      'Reimbursement decides everything here: without a CPT code the product stays a nice-to-have for innovation budgets.',
      'The pilot at three outpatient sites cut no-shows by 22% and nurses asked to keep the tool after the trial.',
      'Remote patient monitoring finally pays in the US, but only for teams that can prove time spent with the patient.',
      'Data compliance is the moat and the cost: HIPAA in the US, GDPR and the EHDS in Europe.',
      'The FDA path is 510(k) with a predicate device, which the team estimates at 9 to 12 months.',
    ],
    heads: ['Clinical evidence', 'Regulatory path', 'Go-to-market', 'Risks', 'Next steps'],
    items: [
      'Pilot data from 1,240 patients across three sites',
      'Two peer-reviewed abstracts accepted for spring conferences',
      'Sales cycle of 7 to 11 months with hospital groups',
      'Integration with Epic and Cerner through FHIR APIs',
      'Clinician NPS of 61 after the first quarter',
      'Payer contracts still missing in two target states',
      'Need a Chief Medical Officer before the Series A',
      'Liability insurance quote expected next week',
    ],
  },
  biohacking: {
    intro: [
      'Consumers now pay for longevity out of pocket, and the best companies turn a one-off test into a subscription.',
      'Continuous glucose monitors for people without diabetes went from niche to mainstream in eighteen months.',
      'Retention is the whole question: most wearables lose half their users by month six.',
      'Regulators are watching peptides and compounded drugs closely, so the clinical partner matters more than the brand.',
      'Sleep is the easiest habit to sell and the hardest to change; the data has to turn into one clear daily action.',
      'Biomarker panels are getting cheaper every year, which makes the interpretation layer the product.',
    ],
    heads: ['Market', 'Product', 'Retention', 'Regulation', 'Our view'],
    items: [
      'Average order value of $289 for the quarterly blood panel',
      'Month-6 retention at 54%, well above the category',
      'Coach-led programmes convert three times better than the app alone',
      'Partnership with a lab network in 31 states',
      'Community of 40k members drives most of the acquisition',
      'Claims on the website need a legal review before launch',
      'Hardware margin is thin; software must carry the business',
      'Strong founder story, but no medical leadership yet',
    ],
  },
  climate: {
    intro: [
      'Long-duration storage is the missing piece of the grid, and utilities now sign offtakes before the plant is built.',
      'Carbon removal buyers want durability and measurement, not just tonnes on paper.',
      'Heat pump installs are limited by installers, not demand, so the marketplace that trains and routes them wins.',
      'Ocean farming is early, but kelp grows without land, fresh water or fertiliser.',
      'Green loans need data to price risk; that is where climate fintech has a real edge.',
    ],
    heads: ['Thesis', 'Economics', 'Risks', 'Milestones'],
    items: [
      'Offtake signed for 40,000 tonnes over seven years',
      'Levelised cost on track to fall below $60 per MWh',
      'Grant funding covers 35% of the first plant',
      'Permitting is the main schedule risk',
      'MRV partner selected for the pilot',
      'Installer network grew from 120 to 410 in two quarters',
    ],
  },
  fund: {
    intro: [
      'The quarter was quiet on new deals and busy on follow-ons, which is where most of the fund\'s return will come from.',
      'Three portfolio companies raised up-rounds; one needs a bridge and a clear plan before we commit more.',
      'LPs asked for more detail on reserves, so this update adds a page on how we decide follow-ons.',
      'Deployment is at 41% of the fund, in line with a four-year investment period.',
      'Our best-performing company grew revenue 3.2x year on year with flat burn.',
    ],
    heads: ['Highlights', 'Portfolio', 'Asks', 'Next quarter'],
    items: [
      'Gross TVPI of 1.6x and DPI of 0.2x',
      'Two new investments, both in fintech infrastructure',
      'Follow-on reserved for Ledgerly and Mira Health',
      'One write-down after a failed pivot',
      'Intros wanted to heads of payments at European banks',
      'Annual meeting moved to the second week of May',
    ],
  },
  team: {
    intro: [
      'We agreed to keep the weekly sync to thirty minutes and move deal reviews to their own slot.',
      'Feedback this round: more ownership of the pipeline, less time in status meetings.',
      'Hiring is the priority for the next two quarters; every partner owns one open role.',
      'The offsite should leave us with three themes for next year, not a list of twenty projects.',
      'Everyone gets a learning budget; we track what was useful, not what was spent.',
    ],
    heads: ['Agenda', 'Notes', 'Decisions', 'Action items'],
    items: [
      'Sarah owns the analyst hiring loop',
      'James reviews the comp bands before the end of the month',
      'Move Friday reviews to Thursday afternoon',
      'Draft the team values and share them before the offsite',
      'Try two weeks without internal decks',
      'Pair every new hire with a buddy for the first month',
    ],
  },
  legal: {
    intro: [
      'Standard terms protect us in most deals; this note lists where we usually agree to change them.',
      'The side letter grants information rights and an MFN, nothing else, and expires at the next priced round.',
      'GDPR applies to every portfolio company with European users, including the US ones.',
      'Counsel recommends a single template for board consents to avoid signature delays.',
      'The AI Act puts health and credit models in the high-risk category, which affects several of our companies.',
    ],
    heads: ['Summary', 'Key clauses', 'Our position', 'Follow-ups'],
    items: [
      'Information rights above $250K invested',
      'Pro-rata rights for the next two rounds',
      'MFN on economic terms only',
      'Two-year confidentiality, mutual',
      'Governing law: Delaware for US entities, England for UK',
      'Counsel to confirm the data transfer clauses',
    ],
  },
  product: {
    intro: [
      'Long notes are hard to scan; a short summary at the top would save a lot of scrolling.',
      'People share folders, not notes, so permissions should start from folders.',
      'Most notes start on the phone and are finished on the laptop.',
      'A weekly digest would bring people back without another notification.',
      'Teams copy the same structure over and over; templates should be one click away.',
    ],
    heads: ['Problem', 'Idea', 'Open questions', 'Success looks like'],
    items: [
      'Summary appears only for notes over 500 words',
      'Works offline and syncs when back online',
      'Import from Slack threads keeps the authors',
      'One shortcut to capture from anywhere',
      'Measure: weekly active writers, not readers',
      'Ship to the internal team first',
    ],
  },
  template: {
    intro: [
      'Copy this note, fill in the sections and delete what you do not need.',
      'Keep it short: if a section is empty, the meeting probably did not need it.',
      'Write decisions as full sentences so anyone can read them later.',
    ],
    heads: ['Context', 'Agenda', 'Notes', 'Decisions', 'Action items'],
    items: [
      'Date and attendees',
      'Goal of the meeting in one sentence',
      'Three questions we want answered',
      'Owner and due date for every action',
      'Links to the related notes',
      'What we will check next time',
    ],
  },
};

// The Markdown of a sample note: some with lists, some with a numbered list, some with bold leads, some text only
export function sampleMarkdown(title, domain, i) {
  const p = POOLS[domain] || POOLS.fund;
  const [intro1, intro2] = pick(p.intro, i, 2);
  const [h1, h2] = pick(p.heads, i, 2);
  const items = pick(p.items, i, 4);
  const shape = i % 4;
  const parts = [`# ${title}`, `${intro1} ${intro2}`];
  if (shape === 0) parts.push(`## ${h1}`, items.map((x) => `- ${x}`).join('\n'), `## ${h2}`, pick(p.intro, i + 2, 1)[0]);
  if (shape === 1) parts.push(`## ${h1}`, items.map((x, k) => `${k + 1}. ${x}`).join('\n'));
  if (shape === 2) parts.push(`## ${h1}`, items.slice(0, 3).map((x) => `- **${x.split(' ').slice(0, 2).join(' ')}** ${x.split(' ').slice(2).join(' ')}`).join('\n'), pick(p.intro, i + 1, 1)[0]);
  if (shape === 3) parts.push(pick(p.intro, i + 3, 1)[0]);
  return parts.join('\n\n');
}

// A folder's notes: titles in, ids out; the notes go into the shared notes map
export function makeNotes(notes, prefix, folder, domain, titles) {
  return titles.map((title, i) => {
    const id = `${prefix}-${i + 1}`;
    notes[id] = { title, folder, md: sampleMarkdown(title, domain, i), body: [] };
    return id;
  });
}
