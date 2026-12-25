#!/usr/bin/env node
// Раздаёт сборку с одного origin: общий хост в корне, каждое приложение из apps/ — в папке со своим именем.
// На статическом хостинге файлы раскладывают так же: apps/host/dist → в корень, apps/<имя>/dist → <имя>/.

import { createReadStream, existsSync, readdirSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const appsDir = join(root, 'apps');
const port = Number(process.env.PORT) || 4173;
// BASE_PATH — путь, под которым лежит сайт: '/' или, например, '/eschool-react-lectures/' на GitHub Pages.
// При сборке задаётся то же значение
const BASE_PATH = (process.env.BASE_PATH ?? '').replace(/^\/+|\/+$/g, '');
const base = BASE_PATH ? `/${BASE_PATH}/` : '/';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
};

const apps = readdirSync(appsDir).filter((name) => existsSync(join(appsDir, name, 'dist')));
if (!apps.includes('host')) {
  console.error('Нет сборки apps/host/dist. Сначала запустите npm run build');
  process.exit(1);
}

const distOf = (name) => join(appsDir, name, 'dist');

createServer((request, response) => {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
  } catch {
    response.writeHead(400).end();
    return;
  }
  if (base !== '/' && pathname.startsWith(base)) {
    pathname = pathname.slice(base.length - 1);
  }

  // Хост лежит в корне, остальные приложения — в папках со своими именами
  const [first, ...rest] = pathname.slice(1).split('/');
  const isApp = first !== 'host' && apps.includes(first);
  const dir = distOf(isApp ? first : 'host');
  const relative = isApp ? rest.join('/') || 'index.html' : pathname.slice(1) || 'index.html';

  let file = normalize(join(dir, relative));
  if (!file.startsWith(dir)) {
    response.writeHead(403).end();
    return;
  }
  // Адреса без расширения — страницы общего хоста: им отдаётся его index.html
  if (!existsSync(file) || statSync(file).isDirectory()) {
    if (extname(file) || isApp) {
      response.writeHead(404).end('Not found');
      return;
    }
    file = join(distOf('host'), 'index.html');
  }

  response.setHeader('Content-Type', MIME[extname(file)] ?? 'application/octet-stream');
  response.setHeader('Cache-Control', 'no-cache');
  createReadStream(file)
    .on('error', () => response.destroy())
    .pipe(response);
}).listen(port, () => {
  console.log(`\n  Сборка: http://localhost:${port}${base}\n`);
});
