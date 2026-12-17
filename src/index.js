#!/usr/bin/env node
import { readFile, writeFile } from 'node:fs/promises';
import { stdin, stdout, exit, argv } from 'node:process';
import { request as httpRequest } from 'node:http';
import { request as httpsRequest } from 'node:https';
import { URL } from 'node:url';

function parseData(data) {
  const trimmed = data.trim();
  if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
    return JSON.parse(trimmed);
  }
  if (trimmed.includes(',') && trimmed.includes('
')) {
    const lines = trimmed.split('
');
    const headers = lines[0].split(',');
    return lines.slice(1).map(line => {
      const values = line.split(',');
      const obj = {};
      headers.forEach((h, i) => {
        obj[h.trim()] = values[i]?.trim();
      });
      return obj;
    });
  }
  return trimmed;
}

function serializeData(data, format) {
  if (format === 'json') {
    return JSON.stringify(data, null, 2);
  }
  if (format === 'csv') {
    if (!Array.isArray(data)) {
      data = [data];
    }
    const headers = Object.keys(data[0] ?? {});
    const rows = data.map(item => headers.map(h => item[h] ?? '').join(','));
    return [headers.join(','), ...rows].join('
');
  }
  return typeof data === 'string' ? data : String(data);
}

function fetchUrl(targetUrl) {
  return new Promise((resolve, reject) => {
    const urlObj = new URL(targetUrl);
    const lib = urlObj.protocol === 'https:' ? httpsRequest : httpRequest;
    const req = lib(urlObj, res => {
      const chunks = [];
      res.on('data', chunk => chunks.push(chunk));
      res.on('end', () => resolve(Buffer.concat(chunks).toString()));
    });
    req.on('error', reject);
    req.end();
  });
}

async function main() {
  const args = argv.slice(2);
  let input = '';
  let url = null;
  let outFormat = 'json';
  let outFile = null;

  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '--url' && i + 1 < args.length) {
      url = args[++i];
    } else if (a === '--file' && i + 1 < args.length) {
      const filePath = args[++i];
      input = await readFile(filePath, 'utf8');
    } else if (a === '--format' && i + 1 < args.length) {
      outFormat = args[++i];
    } else if (a === '--out' && i + 1 < args.length) {
      outFile = args[++i];
    }
  }

  if (url) {
    input = await fetchUrl(url);
  }

  if (!input) {
    input = await new Promise(resolve => {
      let data = '';
      stdin.setEncoding('utf8');
      stdin.on('data', chunk => (data += chunk));
      stdin.on('end', () => resolve(data));
    });
  }

  const parsed = parseData(input);
  const serialized = serializeData(parsed, outFormat);

  if (outFile) {
    await writeFile(outFile, serialized, 'utf8');
  } else {
    stdout.write(serialized + '
');
  }

  exit(0);
}

await main();