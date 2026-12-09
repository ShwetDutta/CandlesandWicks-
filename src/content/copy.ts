/**
 * Candles & Wicks — Centralized Site Copy & Configuration
 *
 * Edit all visible copy, founder placeholders, social URLs, and route metadata here.
 */

export interface FounderProfile {
  id: 'madhav' | 'mahith';
  name: string;
  role: string;
  bio: string;
  imageBase: string;
  alt: string;
}

export interface ChannelPreview {
  id: string;
  name: string;
  description: string;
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
  shortDisclaimer: 'Educational only. Not financial advice. Trading involves risk of loss.',
  fullDisclaimer:
    'Educational only. Not financial advice. Trading involves risk of loss. Candles & Wicks does not provide buy or sell recommendations. Hypothetical or past performance is not indicative of future results.',
} as const;

export const routeMeta = {
  home: {
    title: 'Candles & Wicks | Trading Education & Market Research',
    description:
      'Fundamentals for the why. Algorithms for the discipline. Trading education, market research and systematic thinking for retail traders.',
    path: '/',
  },
  waitlist: {
    title: 'Join the Waitlist | Candles & Wicks',
    description:
      'Join the Candles & Wicks waitlist to be notified when the trading education and research community opens.',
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
  ctaDesktop: 'Join the waitlist',
  ctaMobile: 'Join',
} as const;

export const heroCopy = {
  eyebrow: 'TRADING EDUCATION · MARKET RESEARCH · SYSTEMATIC THINKING',
  headlineLine1Prefix: 'Understand the ',
  headlineLine1Emphasis: 'why.',
  headlineLine2Prefix: 'Build the ',
  headlineLine2Emphasis: 'discipline.',
  subhead:
    'Fundamentals for the why. Algorithms for the discipline. Education for retail traders who want to understand how markets move, and why plans break.',
  primaryCta: 'Join the waitlist',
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
    'GOLD',
    'S&P 500',
    'USDJPY',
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
      label: '01 / THE WICK',
      title: 'The Why',
      body: 'Macro explained. We break down economic data, central banks and geopolitics so you understand why markets moved, not just what price did.',
    },
    {
      id: 'discipline',
      label: '02 / THE BODY',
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
  cta: 'Join the waitlist',
  channels: [
    {
      id: 'newsroom',
      name: 'Newsroom',
      description: 'News and economic updates, with interpretation. No entry calls.',
    },
    {
      id: 'knowledge-sharing',
      name: 'Knowledge sharing',
      description: 'Structured lessons and archived content, organised as a journey.',
    },
    {
      id: 'technical-discussions',
      name: 'Technical discussions',
      description: 'Building and testing trading software, and the tools behind it.',
    },
    {
      id: 'tools',
      name: 'Tools',
      description: 'The tools we use, shared with members.',
    },
    {
      id: 'banter',
      name: 'Banter',
      description: 'General chat with like-minded traders.',
    },
  ] satisfies ChannelPreview[],
} as const;

export const foundersCopy = {
  eyebrow: 'THE FOUNDERS',
  heading: 'Built by traders, not resellers.',
  founders: [
    {
      id: 'madhav',
      name: 'Madhav',
      role: '[Role: to be supplied]',
      bio: '[Bio: to be supplied by founders]',
      imageBase: '/founders/madhav',
      alt: 'Madhav — Candles & Wicks founder placeholder portrait',
    },
    {
      id: 'mahith',
      name: 'Mahith',
      role: '[Role: to be supplied]',
      bio: '[Bio: to be supplied by founders]',
      imageBase: '/founders/mahith',
      alt: 'Mahith — Candles & Wicks founder placeholder portrait',
    },
  ] satisfies FounderProfile[],
  // NOTE: Founders must confirm the line below ("7+ years in forex. 5 years studying fundamentals and macro.") before launch.
  sharedExperienceLine: '7+ years in forex. 5 years studying fundamentals and macro.',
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
      answer: "Join the waitlist and we'll let you know when the doors open.",
    },
    {
      id: 'cost',
      question: 'What will it cost?',
      answer: 'Details will be shared with the waitlist when the community opens.',
    },
    {
      id: 'software',
      question: 'Is the trading software for sale?',
      answer:
        'Our focus right now is education and research. Content about the software is for educational and research purposes only.',
    },
    {
      id: 'markets',
      question: 'Which markets do you cover?',
      answer:
        'Mainly gold (XAUUSD), the S&P 500 and USDJPY, plus the macro themes that move them.',
    },
  ] satisfies FaqItem[],
} as const;

export const finalCtaCopy = {
  headlinePrefix: 'Understand the ',
  headlineEmphasis: 'why.',
  subtext: 'Join the waitlist and get notified when the community opens.',
  cta: 'Join the waitlist',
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

export const waitlistCopy = {
  eyebrow: 'WAITLIST',
  heading: 'Join the waitlist',
  body: 'The waitlist opens here shortly.',
  backLabel: 'Back to overview',
} as const;

export const legalCopy = {
  placeholderText: 'Final text to be supplied.',
  backLabel: 'Back to overview',
} as const;

export const notFoundCopy = {
  eyebrow: '404',
  heading: 'This page does not exist.',
  body: 'The route you requested could not be found. Return to the main research overview or join the waitlist.',
  homeCta: 'Return home',
  waitlistCta: 'Join the waitlist',
} as const;
