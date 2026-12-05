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

function buildJojoFooterTemplate(lang) {
  const leftText =
    lang === 'en'
      ? '★ Stand Edition unlocked from <strong style="color:#ffe08a;">THE ORB</strong> — Pierre EYSSERIC'
      : '★ Édition Stand débloquée depuis <strong style="color:#ffe08a;">THE ORB</strong> — Pierre EYSSERIC';

  return `
    <style>
      #header, #footer { padding: 0 !important; margin: 0 !important; }
    </style>
    <div style="
      width: 100%;
      height: 11mm;
      box-sizing: border-box;
      padding: 0 14mm;
      border-top: 1px solid rgba(245, 184, 65, 0.45);
      background: linear-gradient(90deg, #131029 0%, #1b153d 100%);
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-family: 'Inter', 'Segoe UI', -apple-system, sans-serif;
      font-size: 7.2pt;
      color: #988fb3;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    ">
      <span>${leftText}</span>
      <span style="display: inline-flex; align-items: center; gap: 8px;">
        <span><span class="pageNumber"></span> / <span class="totalPages"></span></span>
        <span style="
          display: inline-flex;
          align-items: center;
          background: linear-gradient(90deg, #f5b841, #e09f24);
          color: #120e26;
          font-family: Georgia, serif;
          font-weight: 800;
          font-size: 7.2pt;
          letter-spacing: 0.06em;
          padding: 2px 10px 2px 8px;
          clip-path: polygon(0% 0%, 92% 0%, 100% 50%, 92% 100%, 0% 100%, 4% 50%);
        ">TO BE CONTINUED ➔</span>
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
  const executablePath = process.env.PLAYWRIGHT_CHROME_PATH || undefined;
  const browser = await chromium.launch({
    headless: true,
    executablePath,
  });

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
        displayHeaderFooter: true,
        headerTemplate: '<div></div>',
        footerTemplate: isClassic
          ? buildClassicFooterTemplate(target.lang)
          : buildJojoFooterTemplate(target.lang),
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
