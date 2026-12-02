import express from 'express';
import fs from 'fs';
import path from 'path';
import zlib from 'zlib';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const htmlPath = path.join(__dirname, 'code.html');
const thankYouPath = path.join(__dirname, 'thank-you.html');
const faviconPath = path.join(__dirname, 'assets', 'images', 'trevita-emblem.webp');

function sendHtmlFile(req, res, filePath) {
  const html = fs.readFileSync(filePath);
  const acceptEncoding = req.headers['accept-encoding'] || '';
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  res.setHeader('X-Trevita-Page', filePath === thankYouPath ? 'thank-you' : 'home');
  res.setHeader('Vary', 'Accept-Encoding');

  if (acceptEncoding.includes('gzip')) {
    res.setHeader('Content-Encoding', 'gzip');
    return res.send(zlib.gzipSync(html));
  }
  return res.send(html);
}

app.get(['/robots.txt', '/triveta/robots.txt'], (_req, res) => {
  res.type('text/plain');
  res.send('User-agent: *\nAllow: /\nSitemap: /sitemap.xml\n');
});

app.get(['/sitemap.xml', '/triveta/sitemap.xml'], (req, res) => {
  const origin = `${req.protocol}://${req.get('host')}`;
  res.type('application/xml');
  res.send(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${origin}/</loc>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>`);
});

const stylesPath = path.join(__dirname, 'assets', 'styles.css');
let cachedStylesMtime = 0;
let cachedStyles = null;
let cachedStylesGzip = null;

function getStylesPayload() {
  if (fs.existsSync(stylesPath)) {
    const mtime = fs.statSync(stylesPath).mtimeMs;
    if (!cachedStyles || mtime !== cachedStylesMtime) {
      cachedStyles = fs.readFileSync(stylesPath);
      cachedStylesGzip = zlib.gzipSync(cachedStyles);
      cachedStylesMtime = mtime;
    }
  }
  return { raw: cachedStyles, gzip: cachedStylesGzip };
}

app.get(['/assets/styles.css', '/triveta/assets/styles.css'], (req, res) => {
  const { raw, gzip } = getStylesPayload();
  if (!raw) {
    return res.status(404).send('Stylesheet not built');
  }
  const acceptEncoding = req.headers['accept-encoding'] || '';
  res.setHeader('Content-Type', 'text/css; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  res.setHeader('Vary', 'Accept-Encoding');
  if (acceptEncoding.includes('gzip') && gzip) {
    res.setHeader('Content-Encoding', 'gzip');
    return res.send(gzip);
  }
  return res.send(raw);
});

app.get(['/favicon.ico', '/triveta/favicon.ico'], (_req, res) => {
  if (!fs.existsSync(faviconPath)) {
    return res.status(204).end();
  }
  res.setHeader('Content-Type', 'image/webp');
  res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  return res.sendFile(faviconPath);
});

const staticImagesMiddleware = express.static(path.join(__dirname, 'assets', 'images'), {
  maxAge: '365d',
  immutable: true,
});
app.use('/assets/images', staticImagesMiddleware);
app.use('/triveta/assets/images', staticImagesMiddleware);

// Enforce trailing slash on /triveta without matching /triveta/
app.get(/^\/triveta$/, (_req, res) => res.redirect(301, '/triveta/'));

app.all(/^\/(?:triveta\/)?thank-you(?:\.html)?\/?$/i, (req, res) => sendHtmlFile(req, res, thankYouPath));
app.get(['/', '/code.html', '/index.html', '/triveta/', '/triveta/code.html', '/triveta/index.html'], (req, res) =>
  sendHtmlFile(req, res, htmlPath)
);

app.use(express.static(__dirname, { index: false }));
app.use('/triveta', express.static(__dirname, { index: false }));
app.use((req, res) => sendHtmlFile(req, res, htmlPath));

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running at http://0.0.0.0:${PORT}`);
});
