/**
 * Candles & Wicks — Centralized Site Copy & Configuration
 *
 * Edit all visible copy, founder placeholders, social URLs, and route metadata here.
 */

export interface ChannelPreview {
  id: string;
  number: string;
  name: string;
  description: string;
  caption: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const siteMeta = {
  brandName: 'Candles & Wicks',
  tagline: 'Understand the why. Build the discipline.',
  positioning:
    'Learn the markets the way we trade them: fundamentals for the why, algorithms for the discipline.',
  canonicalUrl: 'https://candlesandwicks.si/',
  // Placeholder: confirm official contact email usage when needed
  contactEmail: 'contact@candlesandwicks.si',
  copyright: '© 2026 Candles & Wicks',
  descriptor: 'Trading education, market research and systematic thinking.',
  noPaymentMicrocopy: 'No payment needed to request access.',
  shortDisclaimer: 'Educational only. Not financial advice. Trading involves risk of loss.',
  fullDisclaimer:
    'Educational only. Not financial advice. Trading involves risk of loss. Candles & Wicks does not provide buy or sell recommendations. Hypothetical or past performance is not indicative of future results.',
} as const;

export const routeMeta = {
  home: {
    title: 'Candles & Wicks | Trading Education & Market Research',
    description:
      'Explore market movements through trading education, market research and systematic thinking. Request early access to the Candles & Wicks community for retail traders.',
    path: '/',
  },
  earlyAccess: {
    title: 'Request early access | Candles & Wicks',
    description:
      'Request early access to be notified when the Candles & Wicks trading education and research community opens.',
    path: '/waitlist',
  },
  privacy: {
    title: 'Privacy Policy | Candles & Wicks',
    description: 'Privacy policy for Candles & Wicks.',
    path: '/privacy',
  },
  terms: {
    title: 'Terms of Use | Candles & Wicks',
    description: 'Terms of use for Candles & Wicks.',
    path: '/terms',
  },
  riskDisclaimer: {
    title: 'Risk Disclaimer | Candles & Wicks',
    description: 'Educational risk disclaimer for Candles & Wicks.',
    path: '/risk-disclaimer',
  },
  notFound: {
    title: 'Page Not Found | Candles & Wicks',
    description: 'The requested page could not be found on Candles & Wicks.',
    path: '/404',
  },
} as const;

export const navCopy = {
  links: [
    { label: 'Approach', href: '#approach' },
    { label: 'Pillars', href: '#pillars' },
    { label: 'Process', href: '#process' },
    { label: 'Community', href: '#community' },
    { label: 'Founders', href: '#founders' },
    { label: 'FAQ', href: '#faq' },
  ],
  ctaDesktop: 'Request early access',
  ctaMobile: 'Early access',
} as const;

export const heroCopy = {
  eyebrow: 'TRADING EDUCATION · MARKET RESEARCH · SYSTEMATIC THINKING',
  headlineLine1Prefix: 'Understand the ',
  headlineLine1Emphasis: 'why.',
  headlineLine2Prefix: 'Build the ',
  headlineLine2Emphasis: 'discipline.',
  subhead:
    'Fundamentals for the why. Algorithms for the discipline. Education for retail traders who want to understand how markets move, and why plans break.',
  primaryCta: 'Request early access',
  secondaryCta: 'See how we think',
  trustChips: [
    'Education, not signals',
    'No promised returns',
    'Built by working traders',
  ],
  scrollCue: 'Scroll',
  marqueeTopics: [
    'MACRO',
    'RATES',
    'INFLATION',
    'CENTRAL BANKS',
    'CURRENCIES',
    'COMMODITIES',
    'EQUITIES',
    'RISK MANAGEMENT',
    'TRADER PSYCHOLOGY',
    'BACKTESTING',
    'SYSTEMATIC EXECUTION',
  ],
} as const;

export const problemCopy = {
  eyebrow: 'THE PROBLEM WE CARE ABOUT',
  statement:
    'Every manual trader knows the plan is easy to write and hard to follow. Fear and greed make the calls in the moment, and results drift away from the plan. We build systems and teach the thinking behind them, so discipline stops depending on mood.',
} as const;

export const approachCopy = {
  eyebrow: 'HOW WE THINK',
  heading: 'Fundamentals for the why. Algorithms for the discipline.',
  cards: [
    {
      id: 'why',
      title: 'The Why',
      body: 'Macro explained. We break down economic data, central banks and geopolitics so you understand why markets moved, not just what price did.',
    },
    {
      id: 'discipline',
      title: 'The Discipline',
      body: 'Systematic thinking. We show how rule-based approaches are researched, built and tested, so a plan runs the way it was written.',
    },
  ],
} as const;

export const pillarsCopy = {
  eyebrow: 'PILLARS',
  heading: 'What we cover',
  items: [
    {
      number: '01',
      title: 'Macro explained',
      body: 'Why the market moved: economic data, central banks and geopolitics, in plain language.',
    },
    {
      number: '02',
      title: 'Behind the algo',
      body: 'How rule-based strategies are researched, built and tested, including what fails. Confidential settings stay confidential.',
    },
    {
      number: '03',
      title: 'Trader psychology',
      body: 'Why plans break under pressure, and how automation can help.',
    },
    {
      number: '04',
      title: 'Education',
      body: 'From basics to intermediate concepts, organised as a learning journey.',
    },
  ],
} as const;

export const psychologyCopy = {
  eyebrow: 'THE CONCEPT',
  heading: 'Plan vs. impulse',
  toggleFollow: 'Follow the plan',
  toggleBreak: 'Break the plan',
  deviations: ['hesitation', 'early exit', 'rule change'] as const,
  microDisclaimer: 'Conceptual illustration. Not market data, not results.',
  caption:
    "Automation doesn't remove risk or guarantee outcomes. It removes in-the-moment improvisation.",
} as const;

export const processCopy = {
  eyebrow: 'METHODOLOGY',
  heading: 'Process over promises.',
  steps: [
    {
      step: '01',
      title: 'Research',
      body: 'Start from published academic research and macro context.',
    },
    {
      step: '02',
      title: 'Build',
      body: 'Turn ideas into clear, rule-based logic.',
    },
    {
      step: '03',
      title: 'Test',
      body: 'Backtest with costs included, and look at drawdown, not just returns.',
    },
    {
      step: '04',
      title: 'Forward-test',
      body: 'Check how it behaves on fresh data before it is ever trusted.',
    },
    {
      step: '05',
      title: 'Share',
      body: 'Show the process, including what fails.',
    },
  ],
  closingLine: 'We never promise returns. Anything we share comes with risk context.',
} as const;

export const communityCopy = {
  eyebrow: 'UPCOMING STRUCTURE',
  heading: 'A community, opening soon.',
  subhead:
    'A structured learning journey with direct discussion with the founders and other members. Not a signals group.',
  previewChip: 'Preview of the structure. Opening soon.',
  illustrativeNote: 'Illustrative preview. Not real messages or members.',
  cta: 'Request early access',
  channels: [
    {
      id: 'newsroom',
      number: '01',
      name: 'Newsroom',
      description: 'News and economic updates, with interpretation. No entry calls.',
      caption: 'WHY IT MOVED',
    },
    {
      id: 'knowledge-sharing',
      number: '02',
      name: 'Knowledge sharing',
      description: 'Structured lessons and archived content, organised as a journey.',
      caption: 'A JOURNEY, NOT A PILE',
    },
    {
      id: 'technical-discussions',
      number: '03',
      name: 'Technical discussions',
      description: 'Building and testing trading software, and the tools behind it.',
      caption: 'BUILT IN THE OPEN',
    },
    {
      id: 'tools',
      number: '04',
      name: 'Tools',
      description: 'The tools we use, shared with members.',
      caption: 'THE TOOLKIT',
    },
    {
      id: 'banter',
      number: '05',
      name: 'Banter',
      description: 'General chat with like-minded traders.',
      caption: 'REAL CONVERSATION',
    },
  ] satisfies ChannelPreview[],
} as const;

export const foundersCopy = {
  eyebrow: 'THE FOUNDERS',
  heading: 'A word from the founders.',
  // NOTE: Founders must confirm the line below ("7+ years in forex. 5 years studying fundamentals and macro.") before launch.
  sharedExperienceLine: '7+ years in forex. 5 years studying fundamentals and macro.',
  video: {
    src: '/video.mp4',
    posterBase: '/video-poster',
    poster: '/video-poster-1600.webp',
    posterAlt: 'Understand the market beyond the chart — Candles & Wicks founder introduction',
    title: 'Founder introduction',
    playLabel: 'Play founder introduction',
    caption: 'Hear directly from the founders before requesting early access.',
    cta: 'Request early access',
  },
} as const;

export const scopeCopy = {
  eyebrow: 'CLEAR BOUNDARIES',
  heading: "What this is. And what it isn't.",
  isTitle: 'This is',
  isItems: [
    'Education that explains why markets move',
    'Research and process, shown openly',
    'A structured learning journey',
    'A community that values discipline and growth',
  ],
  isntTitle: "This isn't",
  isntItems: [
    'A signals or trade-calls group',
    'Buy/sell advice or entry and exit levels',
    'Promised or guaranteed returns',
    "'Get rich' or 'passive income' marketing",
  ],
} as const;

export const faqCopy = {
  eyebrow: 'QUESTIONS',
  heading: 'Frequently asked.',
  items: [
    {
      id: 'signals',
      question: 'Is this a signals group?',
      answer:
        "No. We don't give buy or sell signals, entry calls or trade recommendations. We explain markets and share how systematic approaches are built.",
    },
    {
      id: 'returns',
      question: 'Do you promise returns?',
      answer:
        'No. Trading involves real risk, and losses and drawdowns are part of every strategy. Anything we share comes with risk context.',
    },
    {
      id: 'experience',
      question: 'Do I need trading experience?',
      answer:
        'To start, working basics help: markets, candlesticks, sessions and price action. Beginner-friendly courses are planned for later.',
    },
    {
      id: 'opening',
      question: 'When does the community open?',
      answer: "Request early access and we'll let you know when the doors open.",
    },
    // CONFIRM WITH FOUNDERS: early-access signups are admitted before general opening.
    {
      id: 'early-access',
      question: 'What does early access mean?',
      answer:
        "It means you're on the list before the community opens. We'll email you when it's time to join, and we'll ask a few quick questions so we can tailor what we share.",
    },
    {
      id: 'cost',
      question: 'What will it cost?',
      answer: 'Details will be shared via email when the community opens.',
    },
    {
      id: 'software',
      question: 'Is the trading software for sale?',
      answer:
        'Our focus right now is education and research. Content about the software is for educational and research purposes only.',
    },
    {
      id: 'markets',
      question: 'Which markets do you teach?',
      answer:
        'We teach the concepts behind how markets work, so you can apply them to any market or pair you want to trade or research. Macro, rates, risk, psychology and systematic thinking carry across instruments.',
    },
  ] satisfies FaqItem[],
} as const;

export const finalCtaCopy = {
  headlinePrefix: 'Understand the ',
  headlineEmphasis: 'why.',
  subtext: "Request early access and we'll let you know when the community opens.",
  cta: 'Request early access',
} as const;

export const footerCopy = {
  socials: [
    {
      label: 'X',
      handle: '@_candlesandwick',
      url: 'https://x.com/_candlesandwick',
    },
    {
      label: 'Instagram',
      handle: '@_candlesandwicks_',
      url: 'https://www.instagram.com/_candlesandwicks_',
    },
    {
      label: 'LinkedIn',
      handle: 'Candles & Wicks',
      // Placeholder URL supplied in prior repo config; confirm before launch
      url: 'https://www.linkedin.com/company/candles-and-wicks/',
      isPlaceholder: true,
    },
  ],
  legalLinks: [
    { label: 'Risk Disclaimer', to: '/risk-disclaimer' },
    { label: 'Terms', to: '/terms' },
    { label: 'Privacy', to: '/privacy' },
  ],
} as const;

export const earlyAccessCopy = {
  eyebrow: 'EARLY ACCESS',
  heading: 'Request early access',
  body: 'Early access opens here shortly.',
  backLabel: 'Back to overview',
} as const;

export const legalCopy = {
  placeholderText: 'Final text to be supplied.',
  backLabel: 'Back to overview',
} as const;

export const notFoundCopy = {
  eyebrow: '404',
  heading: 'This page does not exist.',
  body: 'The route you requested could not be found. Return to the main research overview or request early access.',
  homeCta: 'Return home',
  earlyAccessCta: 'Request early access',
} as const;
