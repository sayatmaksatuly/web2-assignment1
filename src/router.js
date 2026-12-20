'use strict';

const handlers = require('./handlers');

const { BASE_PATH: BASE } = require('./config');

// Each route: method -> handler, grouped by path pattern.
// Returns { handler, params } or { allowed } (path known, method not) or null.
function matchRoute(method, pathname) {
  const segments = pathname.split('/').filter(Boolean);

  let table;
  let params = {};

  if (pathname === '/') {
    table = { GET: handlers.info };
  } else if (pathname === BASE) {
    table = { GET: handlers.list, POST: handlers.create };
  } else if (segments.length === 3 && pathname.startsWith(`${BASE}/`)) {
    params = { id: decodeURIComponent(segments[2]) };
    table = {
      GET: handlers.getOne,
      PUT: handlers.replace,
      PATCH: handlers.update,
      DELETE: handlers.remove,
    };
  } else {
    return null;
  }

  if (!table[method]) return { allowed: Object.keys(table) };
  return { handler: table[method], params };
}

module.exports = { matchRoute };
