import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = process.cwd();
const DIST_DIR = path.join(ROOT, 'dist');
const SSR_DIR = path.join(ROOT, 'dist-ssr');
const TEMPLATE_PATH = path.join(DIST_DIR, 'index.html');

const ROUTES = [
  {
    route: '/',
    outFile: path.join(DIST_DIR, 'index.html'),
    title: 'Candles & Wicks | Trading Education & Market Research',
    description:
      'Explore market movements through trading education, market research and systematic thinking. Request early access to the Candles & Wicks community for retail traders.',
    canonical: 'https://candlesandwicks.si/',
  },
  {
    route: '/waitlist',
    outFile: path.join(DIST_DIR, 'waitlist', 'index.html'),
    title: 'Request early access | Candles & Wicks',
    description:
      'Request early access to be notified when the Candles & Wicks trading education and research community opens.',
    canonical: 'https://candlesandwicks.si/waitlist',
  },
  {
    route: '/waitlist/thank-you',
    outFile: path.join(DIST_DIR, 'waitlist', 'thank-you', 'index.html'),
    title: 'Thanks | Candles & Wicks',
    description: 'Confirmation for requesting early access to Candles & Wicks.',
    canonical: 'https://candlesandwicks.si/waitlist/thank-you',
    noindex: true,
  },
  {
    route: '/waitlist/unsubscribe',
    outFile: path.join(DIST_DIR, 'waitlist', 'unsubscribe', 'index.html'),
    title: 'Marketing preferences | Candles & Wicks',
    description: 'Manage optional marketing email preferences for Candles & Wicks.',
    canonical: 'https://candlesandwicks.si/waitlist/unsubscribe',
    noindex: true,
  },
  {
    route: '/waitlist/cancel',
    outFile: path.join(DIST_DIR, 'waitlist', 'cancel', 'index.html'),
    title: 'Cancel waitlist registration | Candles & Wicks',
    description: 'Confirm cancellation of your Candles & Wicks early-access waitlist registration.',
    canonical: 'https://candlesandwicks.si/waitlist/cancel',
    noindex: true,
  },
  {
    route: '/privacy',
    outFile: path.join(DIST_DIR, 'privacy', 'index.html'),
    title: 'Privacy Policy | Candles & Wicks',
    description: 'Privacy policy for Candles & Wicks.',
    canonical: 'https://candlesandwicks.si/privacy',
  },
  {
    route: '/terms',
    outFile: path.join(DIST_DIR, 'terms', 'index.html'),
    title: 'Terms of Use | Candles & Wicks',
    description: 'Terms of use for Candles & Wicks.',
    canonical: 'https://candlesandwicks.si/terms',
  },
  {
    route: '/risk-disclaimer',
    outFile: path.join(DIST_DIR, 'risk-disclaimer', 'index.html'),
    title: 'Risk Disclaimer | Candles & Wicks',
    description: 'Educational risk disclaimer for Candles & Wicks.',
    canonical: 'https://candlesandwicks.si/risk-disclaimer',
  },
  {
    route: '/404',
    outFile: path.join(DIST_DIR, '404.html'),
    title: 'Page Not Found | Candles & Wicks',
    description: 'The requested page could not be found on Candles & Wicks.',
    canonical: 'https://candlesandwicks.si/404',
  },
];

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

async function run() {
  const template = fs.readFileSync(TEMPLATE_PATH, 'utf-8');
  const entryPath = path.join(SSR_DIR, 'entry-server.js');
  const { renderRoute } = await import(pathToFileURL(entryPath).href);

  for (const item of ROUTES) {
    const appHtml = renderRoute(item.route);
    let html = template.replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`);

    const safeTitle = escapeHtml(item.title);
    const safeDesc = escapeHtml(item.description);

    html = html
      .replace(/<title>[\s\S]*?<\/title>/, `<title>${safeTitle}</title>`)
      .replace(
        /<meta name="description" content="[^"]*"\s*\/>/,
        `<meta name="description" content="${safeDesc}" />`
      )
      .replace(
        /<link rel="canonical" href="[^"]*"\s*\/>/,
        `<link rel="canonical" href="${item.canonical}" />`
      )
      .replace(
        /<meta property="og:title" content="[^"]*"\s*\/>/,
        `<meta property="og:title" content="${safeTitle}" />`
      )
      .replace(
        /<meta property="og:description" content="[^"]*"\s*\/>/,
        `<meta property="og:description" content="${safeDesc}" />`
      )
      .replace(
        /<meta property="og:url" content="[^"]*"\s*\/>/,
        `<meta property="og:url" content="${item.canonical}" />`
      )
      .replace(
        /<meta name="robots" content="[^"]*"\s*\/>/,
        `<meta name="robots" content="${
          item.noindex || item.route === '/404'
            ? 'noindex, nofollow'
            : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
        }" />`
      );

    fs.mkdirSync(path.dirname(item.outFile), { recursive: true });
    fs.writeFileSync(item.outFile, html, 'utf-8');
    console.log(`Prerendered ${item.route} -> ${path.relative(ROOT, item.outFile)}`);
  }

  fs.rmSync(SSR_DIR, { recursive: true, force: true });
}

run().catch((err) => {
  console.error('Prerender failed:', err);
  process.exit(1);
});
