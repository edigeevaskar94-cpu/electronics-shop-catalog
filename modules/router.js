import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getAll, getById, create } from './storage.js';
import { validateProduct } from './validator.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.join(__dirname, '..', 'public');

// Only these files can be served. A fixed list prevents path traversal (../)
const STATIC_FILES = {
  '/': { file: 'index.html', type: 'text/html; charset=utf-8' },
  '/style.css': { file: 'style.css', type: 'text/css; charset=utf-8' },
  '/app.js': { file: 'app.js', type: 'text/javascript; charset=utf-8' }
};

const PRODUCTS_PATH = '/api/products';
const PRODUCT_BY_ID = /^\/api\/products\/([^/]+)$/;

/* ---------- response helpers ---------- */

function sendJson(res, status, data, extraHeaders = {}) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    ...extraHeaders
  });
  res.end(JSON.stringify(data));
}

// Every JSON error has the same format: { "error": "..." }
function sendError(res, status, message, extraHeaders = {}) {
  sendJson(res, status, { error: message }, extraHeaders);
}

function sendMethodNotAllowed(res, method, pathname, allowed) {
  sendError(res, 405, `Method ${method} is not allowed on ${pathname}`, {
    Allow: allowed.join(', ')
  });
}

function sendHtmlNotFound(res) {
  res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end('<!DOCTYPE html><html><head><title>Not Found</title></head>' +
    '<body><h1>404 Not Found</h1><p>The page you requested does not exist.</p>' +
    '<a href="/">Back to home</a></body></html>');
}

/* ---------- request body ---------- */

async function readBody(req) {
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString('utf-8');
}

/* ---------- handlers ---------- */

async function serveStatic(res, { file, type }) {
  try {
    const content = await readFile(path.join(PUBLIC_DIR, file));
    res.writeHead(200, { 'Content-Type': type });
    res.end(content);
  } catch (err) {
    if (err.code === 'ENOENT') return sendHtmlNotFound(res);
    throw err;
  }
}

async function listProducts(res, url) {
  const category = url.searchParams.get('category');
  const products = await getAll({ category });
  sendJson(res, 200, products);
}

async function getProduct(res, id) {
  const product = await getById(id);
  if (!product) {
    return sendError(res, 404, `Product with id ${id} not found`);
  }
  sendJson(res, 200, product);
}

async function createProduct(req, res) {
  const raw = await readBody(req);

  let body;
  try {
    body = JSON.parse(raw);
  } catch {
    return sendError(res, 400, 'Request body must be valid JSON');
  }

  const { errors, value } = validateProduct(body);
  if (errors.length > 0) {
    return sendError(res, 400, errors.join('; '));
  }

  const product = await create(value);
  sendJson(res, 201, product);
}

/* ---------- main router ---------- */ 

export async function handleRequest(req, res) {
  try {
    const { method } = req;
    const url = new URL(req.url, 'http://localhost');
    const { pathname } = url;

    // Static files
    if (STATIC_FILES[pathname]) {
      if (method !== 'GET') {
        return sendMethodNotAllowed(res, method, pathname, ['GET']);
      }
      return await serveStatic(res, STATIC_FILES[pathname]);
    }

    // /api/products
    if (pathname === PRODUCTS_PATH) {
      if (method === 'GET') return await listProducts(res, url);
      if (method === 'POST') return await createProduct(req, res);
      return sendMethodNotAllowed(res, method, pathname, ['GET', 'POST']);
    }

    // /api/products/:id
    const match = pathname.match(PRODUCT_BY_ID);
    if (match) {
      if (method === 'GET') return await getProduct(res, match[1]);
      return sendMethodNotAllowed(res, method, pathname, ['GET']);
    }

    // Unknown path
    if (pathname.startsWith('/api')) {
      return sendError(res, 404, `Route ${method} ${pathname} not found`);
    }
    return sendHtmlNotFound(res);
  } catch (err) {
    // Details only in the terminal, never to the client
    console.error('Unexpected error:', err);
    if (res.headersSent) {
      res.end();
    } else {
      sendError(res, 500, 'Internal Server Error');
    }
  }
}