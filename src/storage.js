'use strict';

const fs = require('fs/promises');
const path = require('path');

const FILE = path.join(__dirname, '..', 'data', 'tasks.json');

async function readAll() {
  try {
    return JSON.parse(await fs.readFile(FILE, 'utf8'));
  } catch (err) {
    if (err.code === 'ENOENT') {
      await writeAll([]);
      return [];
    }
    throw err;
  }
}

async function writeAll(records) {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  await fs.writeFile(FILE, JSON.stringify(records, null, 2), 'utf8');
}

module.exports = { readAll, writeAll };
