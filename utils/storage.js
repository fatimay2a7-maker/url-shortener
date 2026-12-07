const fs = require("fs/promises");
const path = require("path");

const DATA_FILE = path.join(__dirname, "..", "data", "urls.json");

async function ensureDataFile() {
  const directory = path.dirname(DATA_FILE);
  await fs.mkdir(directory, { recursive: true });

  try {
    await fs.access(DATA_FILE);
  } catch {
    await fs.writeFile(DATA_FILE, "[]", "utf8");
  }
}

async function readUrls() {
  await ensureDataFile();
  const content = await fs.readFile(DATA_FILE, "utf8");
  return JSON.parse(content);
}

async function writeUrls(urls) {
  await ensureDataFile();
  await fs.writeFile(DATA_FILE, JSON.stringify(urls, null, 2), "utf8");
}

module.exports = { readUrls, writeUrls };