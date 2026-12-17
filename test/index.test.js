import test from 'node:test';
import assert from 'node:assert/strict';
import { writeFile, readFile, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { execFile } from 'node:child_process';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';
import { dirname } from 'node:path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const cliPath = join(__dirname, '..', '..', 'src', 'index.js');

test('parse JSON file and output CSV', async t => {
  const jsonPath = join(t.testDir, 'sample.json');
  const outPath = join(t.testDir, 'out.csv');
  const jsonContent = JSON.stringify([
    { name: 'Alice', age: 30 },
    { name: 'Bob', age: 25 }
  ]);
  await writeFile(jsonPath, jsonContent, 'utf8');

  await new Promise((resolve, reject) => {
    execFile('node', [cliPath, '--file', jsonPath, '--format', 'csv', '--out', outPath], (error, stdout, stderr) => {
      if (error) reject(error);
      else resolve();
    });
  });

  const result = await readFile(outPath, 'utf8');
  const expected = 'name,age
Alice,30
Bob,25';
  assert.strictEqual(result.trim(), expected);
});

test('fetch remote JSON and serialize to pretty JSON', async t => {
  const server = createServer((req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ hello: 'world' }));
  });
  server.listen(0);
  await once(server, 'listening');
  const port = server.address().port;
  const url = `http://127.0.0.1:${port}/`;

  const { stdout } = await new Promise((resolve, reject) => {
    execFile('node', [cliPath, '--url', url, '--format', 'json'], (error, out, err) => {
      if (error) reject(error);
      else resolve({ stdout: out, stderr: err });
    });
  });

  const parsed = JSON.parse(stdout);
  assert.deepStrictEqual(parsed, { hello: 'world' });

  server.close();
});