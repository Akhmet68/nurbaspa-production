import http from 'node:http';
import { readFile, writeFile, mkdir, stat } from 'node:fs/promises';
import { createReadStream } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import crypto from 'node:crypto';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const publicDir = path.join(root, 'public');
const dataDir = path.join(__dirname, 'data');
const ordersFile = path.join(dataDir, 'orders.json');
const uploadsDir = path.join(dataDir, 'uploads');
const catalogFile = path.join(dataDir, 'catalog.json');
const adminToken = process.env.ADMIN_TOKEN || 'nurbaspa-admin-2026';
const port = Number(process.env.PORT || 4173);
const maxJsonBytes = 32 * 1024 * 1024;

const mime = new Map([
  ['.html', 'text/html; charset=utf-8'],
  ['.css', 'text/css; charset=utf-8'],
  ['.js', 'application/javascript; charset=utf-8'],
  ['.json', 'application/json; charset=utf-8'],
  ['.svg', 'image/svg+xml'],
  ['.png', 'image/png'],
  ['.jpg', 'image/jpeg'],
  ['.jpeg', 'image/jpeg'],
  ['.webp', 'image/webp'],
  ['.ico', 'image/x-icon'],
  ['.txt', 'text/plain; charset=utf-8'],
  ['.xml', 'application/xml; charset=utf-8']
]);

function sendJson(res, code, data) {
  const body = JSON.stringify(data);
  res.writeHead(code, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store'
  });
  res.end(body);
}

function sendText(res, code, text) {
  res.writeHead(code, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end(text);
}

function isAdmin(req, url) {
  return req.headers['x-admin-token'] === adminToken || url.searchParams.get('token') === adminToken;
}

async function readJsonFile(file, fallback) {
  try {
    return JSON.parse(await readFile(file, 'utf8'));
  } catch {
    return fallback;
  }
}

async function writeJsonFile(file, data) {
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, JSON.stringify(data, null, 2), 'utf8');
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > maxJsonBytes) {
        reject(new Error('JSON payload is too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const text = Buffer.concat(chunks).toString('utf8');
        resolve(text ? JSON.parse(text) : {});
      } catch (error) {
        reject(error);
      }
    });
    req.on('error', reject);
  });
}

function cleanText(value, max = 500) {
  return String(value ?? '').replace(/[<>]/g, '').trim().slice(0, max);
}

function safeFilename(name) {
  const base = path.basename(String(name || 'file')).replace(/[^a-zA-Z0-9а-яА-ЯёЁ._-]/g, '_');
  return base || 'file';
}

function parseDataUrl(dataUrl) {
  const match = /^data:([^;,]+)?(;base64)?,(.*)$/s.exec(String(dataUrl || ''));
  if (!match || match[2] !== ';base64') return null;
  return Buffer.from(match[3], 'base64');
}

function validateOrder(input) {
  const services = ['document-print', 'color-print', 'copy-scan', 'id-photo', 'lamination', 'binding', 'wide-format', 'business-cards', 'urgent'];
  const formats = ['A4', 'A3', 'A2', 'A1'];
  const order = {
    id: 'NB-' + new Date().toISOString().slice(0, 10).replaceAll('-', '') + '-' + crypto.randomBytes(3).toString('hex').toUpperCase(),
    createdAt: new Date().toISOString(),
    status: 'new',
    name: cleanText(input.name, 80),
    phone: cleanText(input.phone, 40),
    serviceId: services.includes(input.serviceId) ? input.serviceId : 'document-print',
    serviceName: cleanText(input.serviceName, 120),
    branchId: cleanText(input.branchId, 80),
    branchName: cleanText(input.branchName, 160),
    quantity: Math.min(9999, Math.max(1, Number(input.quantity) || 1)),
    pages: Math.min(9999, Math.max(1, Number(input.pages) || 1)),
    paperFormat: formats.includes(input.paperFormat) ? input.paperFormat : 'A4',
    colorMode: input.colorMode === 'color' ? 'color' : 'bw',
    sideMode: input.sideMode === 'duplex' ? 'duplex' : 'single',
    contactMethod: input.contactMethod === 'call' ? 'call' : 'whatsapp',
    lamination: Boolean(input.lamination),
    binding: Boolean(input.binding),
    urgent: Boolean(input.urgent),
    comment: cleanText(input.comment, 1200),
    estimatedTotal: Math.max(0, Number(input.estimatedTotal) || 0),
    files: []
  };
  if (!order.name || !order.phone) throw new Error('Name and phone are required');
  return order;
}

async function saveOrder(req, res) {
  const body = await parseBody(req);
  const order = validateOrder(body);
  const files = Array.isArray(body.files) ? body.files.slice(0, 5) : [];
  await mkdir(uploadsDir, { recursive: true });

  for (const file of files) {
    const buffer = parseDataUrl(file.dataUrl);
    if (!buffer || buffer.length > 15 * 1024 * 1024) continue;
    const storedName = `${order.id}-${safeFilename(file.name)}`;
    await writeFile(path.join(uploadsDir, storedName), buffer);
    order.files.push({
      name: cleanText(file.name, 160),
      type: cleanText(file.type, 120),
      size: buffer.length,
      storedName,
      url: `/api/uploads/${encodeURIComponent(storedName)}`
    });
  }

  const orders = await readJsonFile(ordersFile, []);
  orders.unshift(order);
  await writeJsonFile(ordersFile, orders);
  sendJson(res, 201, { ok: true, orderId: order.id, status: order.status });
}

async function listOrders(req, res, url) {
  if (!isAdmin(req, url)) return sendJson(res, 401, { error: 'Unauthorized' });
  const orders = await readJsonFile(ordersFile, []);
  const withUrls = orders.map((order) => ({
    ...order,
    files: (order.files || []).map((file) => ({ ...file, url: `${file.url}?token=${encodeURIComponent(adminToken)}` }))
  }));
  sendJson(res, 200, withUrls);
}

async function updateStatus(req, res, url, id) {
  if (!isAdmin(req, url)) return sendJson(res, 401, { error: 'Unauthorized' });
  const body = await parseBody(req);
  const allowed = new Set(['new', 'work', 'ready', 'done', 'cancelled']);
  if (!allowed.has(body.status)) return sendJson(res, 400, { error: 'Invalid status' });
  const orders = await readJsonFile(ordersFile, []);
  const order = orders.find((item) => item.id === id);
  if (!order) return sendJson(res, 404, { error: 'Order not found' });
  order.status = body.status;
  order.updatedAt = new Date().toISOString();
  await writeJsonFile(ordersFile, orders);
  sendJson(res, 200, { ok: true });
}

async function handleUpload(req, res, url, storedName) {
  if (!isAdmin(req, url)) return sendJson(res, 401, { error: 'Unauthorized' });
  const clean = safeFilename(decodeURIComponent(storedName));
  const file = path.join(uploadsDir, clean);
  try {
    const info = await stat(file);
    res.writeHead(200, {
      'Content-Type': 'application/octet-stream',
      'Content-Disposition': `attachment; filename="${encodeURIComponent(clean)}"`,
      'Content-Length': info.size,
      'Cache-Control': 'private, max-age=0, no-store'
    });
    createReadStream(file).pipe(res);
  } catch {
    sendJson(res, 404, { error: 'File not found' });
  }
}

async function getCatalog(res) {
  const catalog = await readJsonFile(catalogFile, null);
  if (catalog) return sendJson(res, 200, catalog);
  const fallback = JSON.parse(await readFile(path.join(publicDir, 'assets', 'catalog.seed.json'), 'utf8'));
  sendJson(res, 200, fallback);
}

async function saveCatalog(req, res, url) {
  if (!isAdmin(req, url)) return sendJson(res, 401, { error: 'Unauthorized' });
  const body = await parseBody(req);
  if (!Array.isArray(body.services) || !Array.isArray(body.branches)) return sendJson(res, 400, { error: 'Invalid catalog' });
  await writeJsonFile(catalogFile, body);
  sendJson(res, 200, { ok: true });
}

function resolveStaticPath(urlPath) {
  let pathname = decodeURIComponent(urlPath.split('?')[0]);
  if (pathname === '/') pathname = '/index.html';
  if (pathname === '/admin') pathname = '/admin.html';
  if (!path.extname(pathname)) pathname += '.html';
  const file = path.normalize(path.join(publicDir, pathname));
  if (!file.startsWith(publicDir)) return null;
  return file;
}

async function serveStatic(req, res, url) {
  const file = resolveStaticPath(url.pathname);
  if (!file) return sendText(res, 403, 'Forbidden');
  try {
    const info = await stat(file);
    const ext = path.extname(file).toLowerCase();
    const cache = ext === '.html' ? 'no-cache' : 'public, max-age=31536000, immutable';
    res.writeHead(200, {
      'Content-Type': mime.get(ext) || 'application/octet-stream',
      'Content-Length': info.size,
      'Cache-Control': cache,
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin'
    });
    createReadStream(file).pipe(res);
  } catch {
    sendText(res, 404, 'Not found');
  }
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  try {
    if (url.pathname === '/api/orders' && req.method === 'POST') return await saveOrder(req, res);
    if (url.pathname === '/api/orders' && req.method === 'GET') return await listOrders(req, res, url);
    const statusMatch = /^\/api\/orders\/([^/]+)\/status$/.exec(url.pathname);
    if (statusMatch && req.method === 'PATCH') return await updateStatus(req, res, url, statusMatch[1]);
    const uploadMatch = /^\/api\/uploads\/(.+)$/.exec(url.pathname);
    if (uploadMatch && req.method === 'GET') return await handleUpload(req, res, url, uploadMatch[1]);
    if (url.pathname === '/api/catalog' && req.method === 'GET') return await getCatalog(res);
    if (url.pathname === '/api/catalog' && req.method === 'PUT') return await saveCatalog(req, res, url);
    if (req.method === 'GET' || req.method === 'HEAD') return await serveStatic(req, res, url);
    sendJson(res, 405, { error: 'Method not allowed' });
  } catch (error) {
    console.error(error);
    sendJson(res, 500, { error: error instanceof Error ? error.message : 'Internal error' });
  }
});

await mkdir(dataDir, { recursive: true });
await mkdir(uploadsDir, { recursive: true });
server.listen(port, () => {
  console.log(`NurBaspa site is running: http://localhost:${port}`);
  console.log(`Admin panel: http://localhost:${port}/admin`);
  console.log(`Admin token: ${adminToken}`);
});
