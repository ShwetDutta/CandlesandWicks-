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
  earlyAccessThankYou: {
    title: 'Thanks | Candles & Wicks',
    description: 'Confirmation for requesting early access to Candles & Wicks.',
    path: '/waitlist/thank-you',
    robots: 'noindex, nofollow',
  },
  unsubscribe: {
    title: 'Marketing preferences | Candles & Wicks',
    description: 'Manage optional marketing email preferences for Candles & Wicks.',
    path: '/waitlist/unsubscribe',
    robots: 'noindex, nofollow',
  },
  cancelWaitlist: {
    title: 'Cancel waitlist registration | Candles & Wicks',
    description: 'Confirm cancellation of your Candles & Wicks early-access waitlist registration.',
    path: '/waitlist/cancel',
    robots: 'noindex, nofollow',
  },
  admin: {
    title: 'Admin Console | Candles & Wicks',
    description: 'Private waitlist administration console for Candles & Wicks.',
    path: '/admin',
    robots: 'noindex, nofollow',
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
    { label: 'Founder', href: '#founders' },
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
    'A structured learning journey with community discussion and opportunities to learn alongside other members. Not a signals group.',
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
  eyebrow: 'THE FOUNDER',
  heading: 'A word from the founder.',
  // Confirmed by founders
  sharedExperienceLine: '7+ years in forex. 5 years studying fundamentals and macro.',
  video: {
    src: '/video.mp4',
    posterBase: '/video-poster',
    poster: '/video-poster-1600.webp',
    posterAlt: 'Understand the market beyond the chart — Candles & Wicks founder introduction',
    title: 'Founder introduction',
    playLabel: 'Play founder introduction',
    caption: 'Hear directly from the founder before requesting early access.',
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
    {
      id: 'early-access',
      question: 'What does early access mean?',
      answer:
        "Joining the waitlist means you're registering to become part of the Candles & Wicks community. Registration does not provide immediate access while the community is closed; we'll notify you by email when the community opens and share the next steps.",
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
      url: 'https://www.linkedin.com/company/candles-and-wicks/',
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
  heading: 'Request early access.',
  desktopSubhead:
    "A structured learning journey in how markets work, with community discussion and opportunities to learn alongside other members. Joining the waitlist means you're registering to become part of the Candles & Wicks community; registration does not grant immediate access while the community is closed, and we'll email you with next steps when it opens.",
  mobileSubhead:
    "Registering for the community — we'll email next steps when it opens. No immediate access while closed.",
  whatYouGetTitle: 'What you get',
  whatYouGet: [
    'A structured path from basics to intermediate market concepts',
    'Macro explained: why markets move, in plain language',
    'Behind the algo: how rule-based approaches are researched and tested',
    'Community discussion and opportunities to learn alongside other members',
  ],
  whatThisIsnt:
    "What this isn't: not a signals group, no trade calls, no promised returns.",
  previewBanner: 'PREVIEW MODE. Nothing you enter is saved or sent.',
  closed: {
    eyebrow: 'OPENING SHORTLY',
    heading: 'Early access opens shortly.',
    body: "We're finishing the last pieces. In the meantime, here's where we share how we think.",
  },
  step1: {
    eyebrow: 'STEP 01 · REACH YOU',
    nameLabel: 'Name',
    emailLabel: 'Email',
    consentPrefix:
      'I agree to receive marketing updates by email from Candles & Wicks. I\'ve read the ',
    consentLinkLabel: 'Privacy Policy',
    consentSuffix: '. (Optional)',
    submitLabel: 'Request early access',
    submittingLabel: 'Sending request…',
  },
  step2: {
    confirmationPill: "You're on the list.",
    heading: 'Help us tailor what we share',
    skipLabel: 'Skip for now',
    countryLabel: 'Country (optional)',
    countryPlaceholder: 'Select country',
    experienceLabel: 'Trading experience',
    experienceOptions: [
      { value: 'none', label: 'None' },
      { value: 'lt1', label: 'Under 1 year' },
      { value: '1to3', label: '1-3 years' },
      { value: '3plus', label: '3+ years' },
    ],
    marketsLabel: 'Markets you trade or want to learn',
    marketsPlaceholder: 'e.g. forex, indices, commodities, not sure yet',
    goalLabel: 'What do you want?',
    goalOptions: [
      { value: 'learn', label: 'Learn' },
      { value: 'software', label: 'Use the software' },
      { value: 'both', label: 'Both' },
    ],
    involvementLabel: 'How would you like to be involved?',
    involvementOptions: [
      { value: 'learn', label: 'Learn' },
      { value: 'share', label: 'Learn and share what I know' },
      { value: 'shape', label: 'Help shape it' },
    ],
    whatsappLabel: 'WhatsApp number (optional)',
    whatsappConsentLabel:
      "It's OK to contact me on WhatsApp about early access.",
    submitLabel: 'Save and finish',
    submittingLabel: 'Saving…',
  },
  backLabel: 'Back to overview',
} as const;

export const thankYouCopy = {
  eyebrow: "YOU'RE ON THE LIST",
  heading: 'Thanks. Check your inbox.',
  welcomeSentence: "We've sent a welcome email from Candles & Wicks.",
  previewSentence: '(Preview: no email is sent.)',
  followUpSentence:
    "If you don't see it in a few minutes, check Promotions or spam, and add the sender to your contacts.",
  whileYouWaitTitle: 'While you wait',
  backLabel: 'Back to overview',
} as const;

export interface LegalSectionBlock {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface LegalDocumentCopy {
  lastUpdated: string;
  intro: string;
  sections: LegalSectionBlock[];
}

export const legalCopy = {
  draftBanner: 'DRAFT. Pending legal review.',
  backLabel: 'Back to overview',
  privacy: {
    lastUpdated: 'Last updated: December 2026',
    intro:
      'This Privacy Policy explains how Candles & Wicks collects, uses, and protects the information you choose to share when requesting early access.',
    sections: [
      {
        heading: 'Who we are',
        paragraphs: [
          'Candles & Wicks provides trading education, market research, and systematic thinking resources at candlesandwicks.si. You can contact us regarding privacy questions or requests at contact@candlesandwicks.si (or by replying to our welcome email).',
        ],
      },
      {
        heading: 'Information we collect',
        paragraphs: [
          'When you submit the early-access request form, we collect only the information you provide plus basic campaign attribution:',
        ],
        bullets: [
          'Required details: your name and email address.',
          'Optional marketing consent: recorded only if you opt in to marketing email updates (with timestamp and version; defaults to false).',
          'Optional tailoring details (Step 2): your country, trading experience range, markets you trade or want to learn, learning/software goals, and preferred involvement.',
          'Optional WhatsApp number: stored only if you enter a number and separately check the box confirming it is OK to contact you on WhatsApp about early access.',
          'Attribution parameters: referral or UTM parameters (?ref=, utm_source, utm_medium, utm_campaign) and landing path.',
        ],
      },
      {
        heading: 'How and why we use your information',
        paragraphs: [
          'We use your information strictly to send your one-time transactional waitlist confirmation email, notify you by email with next steps when the Candles & Wicks community opens (even if you leave optional marketing updates unchecked), send optional marketing updates only if you explicitly opted in, and tailor educational materials to what members want to learn.',
          'We do not sell, rent, or trade your personal data. We do not store raw IP addresses with your contact record (temporary salted one-way hashed rate-limit counters are used solely for endpoint abuse protection and expire within 24 hours).',
        ],
      },
      {
        heading: 'Infrastructure & email delivery (Supabase, Resend & Vercel)',
        paragraphs: [
          'Our website is hosted on Vercel, waitlist registrations are stored in our Supabase (PostgreSQL) database with Row Level Security enabled, and transactional confirmation emails and any opted-in email communications are delivered through Resend acting solely as service providers on our behalf.',
        ],
      },
      {
        heading: 'How long we keep your data',
        paragraphs: [
          'We retain your waitlist record until you cancel your waitlist registration or ask us to delete your data (retention periods and regional compliance terms are subject to final legal review).',
        ],
      },
      {
        heading: 'Your choices and rights',
        paragraphs: [
          'Marketing updates are optional and off by default. Every confirmation email separates opting out of optional marketing updates (which disables marketing emails while keeping you on the early-access notification list) from cancelling your waitlist registration completely (which marks your registration unsubscribed and turns off all further waitlist and marketing emails).',
          'You can also request access to, correction of, or deletion of your information by replying to our welcome email or writing to contact@candlesandwicks.si. WhatsApp messages are sent only if you provide a number and separately check the WhatsApp consent box.',
        ],
      },
    ],
  } satisfies LegalDocumentCopy,
  terms: {
    lastUpdated: 'Last updated: December 2026',
    intro:
      'By accessing candlesandwicks.si or requesting early access to Candles & Wicks updates, you agree to these Terms of Use.',
    sections: [
      {
        heading: 'Educational content only — no advice',
        paragraphs: [
          'All materials, discussions, research notes, examples, and conceptual diagrams provided by Candles & Wicks are for educational and research purposes only. Nothing on this site or in our communications constitutes financial, investment, tax, or legal advice, nor a recommendation to buy or sell any instrument.',
        ],
      },
      {
        heading: 'Waitlist registration and community admission',
        paragraphs: [
          "Joining the waitlist means you're registering to become part of the Candles & Wicks community. Registration does not provide immediate access while the community is closed; we'll notify you by email when the community opens and share the next steps.",
        ],
      },
      {
        heading: 'No guarantees or promised outcomes',
        paragraphs: [
          'Candles & Wicks makes no representations or guarantees regarding trading outcomes, profitability, or software performance. Examples and backtesting concepts are illustrative only and do not guarantee future results.',
        ],
      },
      {
        heading: 'Acceptable use',
        paragraphs: [
          'You agree to use the site only for lawful personal use, not to attempt automated scraping, abuse, or interference with our endpoints, and not to submit another person’s contact information without permission.',
        ],
      },
      {
        heading: 'Limitation of liability',
        paragraphs: [
          'To the maximum extent permitted by applicable law, Candles & Wicks and its team are not liable for any trading losses, financial decisions, or indirect or consequential damages arising from your use of this website or reliance on educational material.',
        ],
      },
      {
        heading: 'Changes to these terms',
        paragraphs: [
          'We may update these Terms of Use before and after the community opens. Updated terms take effect when published on this page with an updated revision date.',
        ],
      },
    ],
  } satisfies LegalDocumentCopy,
  riskDisclaimer: {
    lastUpdated: 'Last updated: December 2026',
    intro:
      'Please read this Risk Disclaimer carefully before engaging with any educational materials, research, or tools discussed by Candles & Wicks.',
    sections: [
      {
        heading: 'Educational only — not financial advice',
        paragraphs: [
          'Candles & Wicks exists strictly for trading education, macro research, and systematic thinking. We are not a licensed investment advisor or broker, and nothing we share should be treated as personalized investment advice.',
        ],
      },
      {
        heading: 'Trading involves risk of loss',
        paragraphs: [
          'Trading currencies, commodities, indices, equities, or other leveraged financial instruments carries a high level of risk and may not be suitable for all participants. Losses can exceed expectations and capital can be lost.',
        ],
      },
      {
        heading: 'No signals or trade recommendations',
        paragraphs: [
          'We do not provide buy or sell signals, entry or exit levels, stop-loss or target calls, account management, or trade copying.',
        ],
      },
      {
        heading: 'Hypothetical and past performance',
        paragraphs: [
          'Any discussion of historical market behavior, backtesting, or systematic rules reflects research concepts only. Hypothetical or past performance is not indicative of future results.',
        ],
      },
      {
        heading: 'Do your own research',
        paragraphs: [
          'You remain solely responsible for every trading or financial decision you make, including position sizing, risk controls, and independent verification.',
        ],
      },
    ],
  } satisfies LegalDocumentCopy,
} as const;

export const waitlistManageCopy = {
  unsubscribe: {
    eyebrow: 'MARKETING PREFERENCES',
    heading: 'Turn off optional marketing updates?',
    body: 'You will remain on the early-access waitlist. This only turns off optional marketing updates.',
    confirmLabel: 'Unsubscribe from marketing updates',
    submittingLabel: 'Updating preferences…',
    successHeading: 'Marketing updates turned off.',
    successBody:
      'You will remain on the early-access waitlist. We have turned off optional marketing updates for your registration.',
    alreadyHeading: 'You have already unsubscribed from marketing updates.',
    alreadyBody:
      'Optional marketing updates are currently turned off for your email, while your spot on the early-access waitlist remains active. Would you like to opt in again?',
    resubscribeLabel: 'Opt in to marketing updates again',
    resubscribingLabel: 'Opting back in…',
    resubscribeSuccessHeading: 'You are opted back in to marketing updates.',
    resubscribeSuccessBody:
      'Optional marketing updates are turned back on for your early-access waitlist registration.',
    alreadyCancelledHeading: 'You have already cancelled your waitlist registration.',
    alreadyCancelledBody:
      'Your early-access waitlist registration is currently cancelled and marketing updates are off. Would you like to opt in again?',
    invalidHeading: 'Invalid or expired unsubscribe link.',
    invalidBody:
      'This unsubscribe link is invalid or has expired. If you still want to opt out of marketing updates, reply to contact@candlesandwicks.si.',
  },
  cancel: {
    eyebrow: 'WAITLIST REGISTRATION',
    heading: 'Cancel your waitlist registration?',
    body: 'Confirming below removes you from the early-access waitlist and turns off marketing updates. If you only wanted to stop marketing updates while staying on the waitlist, close this page and use the marketing unsubscribe link instead.',
    confirmLabel: 'Confirm waitlist cancellation',
    submittingLabel: 'Cancelling registration…',
    successHeading: 'Waitlist registration cancelled.',
    successBody:
      'You have been removed from the Candles & Wicks early-access waitlist and marketing updates are turned off. We have also sent a confirmation email with a link in case you decide to opt in again.',
    alreadyHeading: 'You have already cancelled your waitlist registration.',
    alreadyBody:
      'Your early-access waitlist registration is currently cancelled and marketing updates are turned off. Would you like to opt in again?',
    rejoinLabel: 'Opt in again',
    rejoiningLabel: 'Rejoining waitlist…',
    rejoinMarketingLabel: 'Also send me optional marketing updates',
    rejoinSuccessHeading: 'You are back on the waitlist.',
    rejoinSuccessBody:
      'Your Candles & Wicks early-access waitlist registration is active again.',
    invalidHeading: 'Invalid or expired cancellation link.',
    invalidBody:
      'This waitlist cancellation link is invalid or has expired. Write to contact@candlesandwicks.si if you need help updating your registration.',
  },
  backLabel: 'Back to overview',
} as const;

export const notFoundCopy = {
  eyebrow: '404',
  heading: 'This page does not exist.',
  body: 'The route you requested could not be found. Return to the main research overview or request early access.',
  homeCta: 'Return home',
  earlyAccessCta: 'Request early access',
} as const;
