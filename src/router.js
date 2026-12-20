const handlers = require('./handlers');
const { fail } = require('./utils');

const home = { GET: handlers.info };
const collection = { GET: handlers.list, POST: handlers.create };
const item = {
  GET: handlers.getOne,
  PUT: handlers.replace,
  PATCH: handlers.patch,
  DELETE: handlers.remove
};

async function route(req, res) {
  const url = new URL(req.url, 'http://localhost');
  const match = url.pathname.match(/^\/api\/movies\/([^/]+)$/);
  let methods;
  if (url.pathname === '/') methods = home;
  else if (url.pathname === '/api/movies') methods = collection;
  else if (match) methods = item;
  else return fail(res, 404, 'Route not found');

  if (!Object.hasOwn(methods, req.method)) {
    res.setHeader('Allow', Object.keys(methods).join(', '));
    return fail(res, 405, 'Method not allowed');
  }
  await methods[req.method](req, res, match?.[1], url);
}

module.exports = route;
