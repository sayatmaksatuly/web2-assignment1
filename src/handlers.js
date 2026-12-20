'use strict';

const crypto = require('crypto');
const storage = require('./storage');
const { validateTask } = require('./validate');
const { sendJson, parseBody, HttpError } = require('./utils');
const { BASE_PATH, STUDENT } = require('./config');

async function findTask(id) {
  const tasks = await storage.readAll();
  const index = tasks.findIndex((task) => task.id === id);
  if (index === -1) throw new HttpError(404, 'Task not found');
  return { tasks, index };
}

function validateOrThrow(body, options) {
  const { errors, value } = validateTask(body, options);
  if (errors.length > 0) throw new HttpError(400, 'Validation failed', errors);
  return value;
}

async function info(req, res) {
  sendJson(res, 200, {
    data: {
      ...STUDENT,
      endpoints: [
        'GET /',
        `GET ${BASE_PATH}?status=<todo|in-progress|done>`,
        `GET ${BASE_PATH}/:id`,
        `POST ${BASE_PATH}`,
        `PUT ${BASE_PATH}/:id`,
        `PATCH ${BASE_PATH}/:id`,
        `DELETE ${BASE_PATH}/:id`,
      ],
    },
  });
}

async function list(req, res, { query }) {
  let tasks = await storage.readAll();

  const status = query.get('status');
  if (status !== null) {
    const wanted = status.toLowerCase();
    tasks = tasks.filter((task) => typeof task.status === 'string' && task.status.toLowerCase() === wanted);
  }

  sendJson(res, 200, { count: tasks.length, data: tasks });
}

async function getOne(req, res, { params }) {
  const { tasks, index } = await findTask(params.id);
  sendJson(res, 200, { data: tasks[index] });
}

async function create(req, res) {
  const value = validateOrThrow(await parseBody(req), { partial: false });

  const now = new Date().toISOString();
  const task = { id: crypto.randomUUID(), ...value, createdAt: now, updatedAt: now };

  const tasks = await storage.readAll();
  tasks.push(task);
  await storage.writeAll(tasks);

  sendJson(res, 201, { data: task }, { Location: `${BASE_PATH}/${task.id}` });
}

// PUT and PATCH: the record must exist (404) before the body is checked (400).
async function replace(req, res, { params }) {
  const { tasks, index } = await findTask(params.id);
  const value = validateOrThrow(await parseBody(req), { partial: false });

  const { id, createdAt } = tasks[index];
  tasks[index] = { id, ...value, createdAt, updatedAt: new Date().toISOString() };
  await storage.writeAll(tasks);

  sendJson(res, 200, { data: tasks[index] });
}

async function update(req, res, { params }) {
  const { tasks, index } = await findTask(params.id);
  const value = validateOrThrow(await parseBody(req), { partial: true });

  tasks[index] = { ...tasks[index], ...value, updatedAt: new Date().toISOString() };
  await storage.writeAll(tasks);

  sendJson(res, 200, { data: tasks[index] });
}

async function remove(req, res, { params }) {
  const { tasks, index } = await findTask(params.id);
  tasks.splice(index, 1);
  await storage.writeAll(tasks);

  res.writeHead(204);
  res.end();
}

module.exports = { info, list, getOne, create, replace, update, remove };
