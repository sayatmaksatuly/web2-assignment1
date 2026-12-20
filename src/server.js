'use strict';

const http = require('http');
const { matchRoute } = require('./router');
const { sendError, HttpError } = require('./utils');

const PORT = process.env.PORT || 3000;

function logRequest(req, res, startedAt) {
  res.on('finish', () => {
    const ms = Date.now() - startedAt;
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url} ${res.statusCode} - ${ms}ms`);
  });
}

async function handleRequest(req, res) {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const route = matchRoute(req.method, url.pathname);

  if (!route) return sendError(res, 404, 'Not found');
  if (route.allowed) {
    return sendError(res, 405, 'Method not allowed', undefined, { Allow: route.allowed.join(', ') });
  }
  await route.handler(req, res, { params: route.params, query: url.searchParams });
}

const server = http.createServer(async (req, res) => {
  logRequest(req, res, Date.now());
  try {
    await handleRequest(req, res);
  } catch (err) {
    if (err instanceof HttpError) {
      return sendError(res, err.status, err.message, err.details);
    }
    console.error(err);
    sendError(res, 500, 'Internal server error');
  }
});

server.listen(PORT, () => console.log(`Server listening on port ${PORT}`));
