const fs = require('node:fs/promises');
const path = require('node:path');
const { resource } = require('./config');

const directory = path.join(__dirname, '..', 'data');
const file = path.join(directory, resource + '.json');

async function readAll() {
  try {
    const records = JSON.parse(await fs.readFile(file, 'utf8'));
    if (!Array.isArray(records)) throw new Error('Expected an array in storage');
    return records;
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    await fs.mkdir(directory, { recursive: true });
    await fs.appendFile(file, '[]', { flag: 'wx' }).catch(err => {
      if (err.code !== 'EEXIST') throw err;
    });
    return readAll();
  }
}

async function writeAll(records) {
  await fs.writeFile(file + '.tmp', JSON.stringify(records, null, 2) + '\n');
  await fs.rename(file + '.tmp', file);
}

// Serialize read-modify-write operations so simultaneous edits are preserved.
let pending = Promise.resolve();
function update(operation) {
  const result = pending.then(async () => {
    const records = await readAll();
    const response = operation(records);
    if (response) await writeAll(records);
    return response;
  });
  pending = result.catch(() => {});
  return result;
}

module.exports = { readAll, update };
