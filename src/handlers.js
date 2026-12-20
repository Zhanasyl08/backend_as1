const { randomUUID } = require('node:crypto');
const config = require('./config');
const { readAll, update } = require('./storage');
const validate = require('./validate');
const { sendJson, fail, parseBody } = require('./utils');

function info(req, res) {
  const endpoints = [
    'GET /', 'GET /api/movies', 'POST /api/movies', 'GET /api/movies/:id',
    'PUT /api/movies/:id', 'PATCH /api/movies/:id', 'DELETE /api/movies/:id'
  ];
  sendJson(res, 200, { data: { ...config, endpoints } });
}

async function list(req, res, id, url) {
  const genre = url.searchParams.get('genre');
  let data = await readAll();
  if (genre !== null) {
    data = data.filter(movie => movie.genre.toLowerCase() === genre.toLowerCase());
  }
  sendJson(res, 200, { count: data.length, data });
}

async function getOne(req, res, id) {
  const data = (await readAll()).find(movie => movie.id === id);
  if (!data) return fail(res, 404, 'Movie not found');
  sendJson(res, 200, { data });
}

async function readMovie(req, res, partial = false) {
  const body = await parseBody(req, res);
  if (!body) return;
  const { movie, details } = validate(body, partial);
  if (details.length) return fail(res, 400, 'Validation failed', details);
  return movie;
}

async function create(req, res) {
  const movie = await readMovie(req, res);
  if (!movie) return;
  const data = await update(records => {
    const now = new Date().toISOString();
    const record = { id: randomUUID(), ...movie, createdAt: now, updatedAt: now };
    records.push(record);
    return record;
  });
  sendJson(res, 201, { data }, { Location: '/api/movies/' + data.id });
}

async function edit(req, res, id, partial) {
  if (!(await readAll()).some(movie => movie.id === id)) {
    return fail(res, 404, 'Movie not found');
  }
  const fields = await readMovie(req, res, partial);
  if (!fields) return;

  const data = await update(records => {
    // Another request may have deleted the movie while the body was arriving.
    const index = records.findIndex(movie => movie.id === id);
    if (index < 0) return;
    const old = records[index];
    records[index] = {
      ...(partial ? old : {}),
      id, ...fields, createdAt: old.createdAt, updatedAt: new Date().toISOString()
    };
    return records[index];
  });
  if (!data) return fail(res, 404, 'Movie not found');
  sendJson(res, 200, { data });
}

function replace(req, res, id) {
  return edit(req, res, id, false);
}

function patch(req, res, id) {
  return edit(req, res, id, true);
}

async function remove(req, res, id) {
  const deleted = await update(records => {
    const index = records.findIndex(movie => movie.id === id);
    if (index < 0) return;
    return records.splice(index, 1);
  });
  if (!deleted) return fail(res, 404, 'Movie not found');
  sendJson(res, 204);
}

module.exports = { info, list, getOne, create, replace, patch, remove };
