const http = require('node:http');
const route = require('./router');
const { fail } = require('./utils');

const server = http.createServer(async (req, res) => {
  const start = Date.now();
  res.on('finish', () => {
    const time = new Date().toISOString();
    console.log(`[${time}] ${req.method} ${req.url} ${res.statusCode} - ${Date.now() - start}ms`);
  });

  try {
    await route(req, res);
  } catch (error) {
    console.error(error);
    if (!res.headersSent) fail(res, 500, 'Internal server error');
    else res.end();
  }
});

const port = process.env.PORT || 3000;
server.listen(port, () => console.log(`Listening on port ${port}`));
