function sendJson(res, status, body, headers = {}) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    ...headers
  });
  res.end(JSON.stringify(body));
}

function fail(res, status, message, details) {
  sendJson(res, status, { error: { status, message, details } });
}

async function parseBody(req, res) {
  req.setEncoding('utf8');
  let text = '';
  for await (const chunk of req) text += chunk;

  let body;
  try {
    body = JSON.parse(text);
  } catch {
    return fail(res, 400, 'Invalid JSON');
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return fail(res, 400, 'Expected a JSON object');
  }
  return body;
}

module.exports = { sendJson, fail, parseBody };
