import { copyFile, mkdir, readFile, stat } from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.json': 'application/json; charset=utf-8',
  '.woff2': 'font/woff2',
  '.pdf': 'application/pdf',
};

const PDF_TARGETS = [
  {
    variant: 'classic',
    lang: 'fr',
    filename: 'CV_Pierre_EYSSERIC_FR.pdf',
  },
  {
    variant: 'jojo',
    lang: 'fr',
    filename: 'CV_Pierre_EYSSERIC_JOJO_FR.pdf',
  },
  {
    variant: 'classic',
    lang: 'en',
    filename: 'CV_Pierre_EYSSERIC_EN.pdf',
  },
  {
    variant: 'jojo',
    lang: 'en',
    filename: 'CV_Pierre_EYSSERIC_JOJO_EN.pdf',
  },
];

function buildClassicHeaderTemplate() {
  return `
    <style>
      #header, #footer { padding: 0 !important; margin: 0 !important; }
    </style>
    <div style="
      width: 100%;
      height: 10mm;
      background: linear-gradient(
        90deg,
        #f3efe8 0,
        #f3efe8 66mm,
        #e6dfd3 66mm,
        #e6dfd3 calc(66mm + 1px),
        #faf8f5 calc(66mm + 1px),
        #faf8f5 100%
      );
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    "></div>
  `;
}

function buildClassicFooterTemplate(lang) {
  const leftText =
    lang === 'en'
      ? 'Resume automatically generated from <strong>THE ORB</strong> — Pierre EYSSERIC'
      : 'CV généré automatiquement depuis <strong>THE ORB</strong> — Pierre EYSSERIC';
  const portfolioLabel =
    lang === 'en' ? 'Interactive portfolio:' : 'Portfolio interactif :';

  return `
    <style>
      #header, #footer { padding: 0 !important; margin: 0 !important; }
    </style>
    <div style="
      width: 100%;
      height: 11mm;
      box-sizing: border-box;
      padding: 0 14mm;
      border-top: 1px solid #e6dfd3;
      background-color: #f3efe8;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-family: 'Inter', 'Segoe UI', -apple-system, sans-serif;
      font-size: 7.2pt;
      color: #787267;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    ">
      <span>${leftText}</span>
      <span>
        ${portfolioLabel} <strong style="color:#4a463f;">p-ey8.github.io/the-orb-cv</strong>
        &nbsp;·&nbsp;
        <span class="pageNumber"></span> / <span class="totalPages"></span>
      </span>
    </div>
  `;
}

function normalizeBasePrefix(rawBase) {
  if (!rawBase || rawBase === './' || rawBase === '/') {
    return '/';
  }
  const withLeading = rawBase.startsWith('/') ? rawBase : `/${rawBase}`;
  return withLeading.endsWith('/') ? withLeading : `${withLeading}/`;
}

function createStaticDistServer(distDir, basePrefix) {
  return http.createServer(async (req, res) => {
    try {
      const requestUrl = new URL(req.url ?? '/', 'http://127.0.0.1');
      let pathname = decodeURIComponent(requestUrl.pathname);

      if (basePrefix !== '/' && pathname.startsWith(basePrefix)) {
        pathname = pathname.slice(basePrefix.length - 1);
      }

      if (pathname === '/' || pathname === '') {
        pathname = '/index.html';
      }

      const resolvedPath = path.resolve(distDir, `.${pathname}`);
      if (!resolvedPath.startsWith(distDir)) {
        res.writeHead(403);
        res.end('Forbidden');
        return;
      }

      const fileStat = await stat(resolvedPath);
      if (!fileStat.isFile()) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }

      const ext = path.extname(resolvedPath).toLowerCase();
      const contentType = MIME_TYPES[ext] ?? 'application/octet-stream';
      const content = await readFile(resolvedPath);

      res.writeHead(200, { 'Content-Type': contentType });
      res.end(content);
    } catch {
      res.writeHead(404);
      res.end('Not found');
    }
  });
}

async function generatePdfs() {
  const shouldCopyPublic = process.argv.includes('--copy-public');
  const basePrefix = normalizeBasePrefix(process.env.VITE_BASE_PATH);

  const server = createStaticDistServer(DIST_DIR, basePrefix);
  await new Promise((resolve) => {
    server.listen(0, '127.0.0.1', resolve);
  });

  const address = server.address();
  if (!address || typeof address === 'string') {
    server.close();
    throw new Error(
      'Impossible de démarrer le serveur local pour la génération PDF.',
    );
  }

  const origin = `http://127.0.0.1:${String(address.port)}`;
  const browser = await chromium.launch({ headless: true });

  try {
    const context = await browser.newContext({
      viewport: { width: 1240, height: 1754 },
      deviceScaleFactor: 2,
    });
    const page = await context.newPage();

    if (shouldCopyPublic) {
      await mkdir(PUBLIC_DIR, { recursive: true });
    }

    for (const target of PDF_TARGETS) {
      const targetUrl = `${origin}${basePrefix}?print=cv&variant=${target.variant}&lang=${target.lang}`;
      await page.goto(targetUrl, { waitUntil: 'networkidle' });
      await page.waitForSelector('.print-cv-page', { state: 'visible' });

      const distPdfPath = path.join(DIST_DIR, target.filename);
      const isClassic = target.variant === 'classic';
      await page.pdf({
        path: distPdfPath,
        format: 'A4',
        printBackground: true,
        preferCSSPageSize: true,
        displayHeaderFooter: isClassic,
        headerTemplate: isClassic
          ? buildClassicHeaderTemplate()
          : '<div></div>',
        footerTemplate: isClassic
          ? buildClassicFooterTemplate(target.lang)
          : '',
      });

      if (shouldCopyPublic) {
        await copyFile(distPdfPath, path.join(PUBLIC_DIR, target.filename));
      }

      console.log(`✓ PDF généré : ${target.filename}`);
    }

    await context.close();
  } finally {
    await browser.close();
    await new Promise((resolve) => {
      server.close(resolve);
    });
  }
}

generatePdfs().catch((error) => {
  console.error('Erreur lors de la génération des CV PDF :', error);
  process.exitCode = 1;
});
