#!/usr/bin/env node
// Дев-серверы приложений из apps/ параллельно: npm run dev — все, npm run dev -- lecture-3 — общий хост и lecture-3.
// npm run dev --workspaces не подходит: он запускает скрипты по очереди и ждёт, пока закончится первый дев-сервер.

import { spawn, spawnSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const appsDir = fileURLToPath(new URL('../apps', import.meta.url));
const HOST = 'host';
const COLORS = [36, 35, 33, 32, 31, 34, 96, 91];
const isWindows = process.platform === 'win32';

const hasDevScript = (dir) => {
  try {
    return 'dev' in JSON.parse(readFileSync(join(appsDir, dir, 'package.json'), 'utf8')).scripts;
  } catch {
    return false;
  }
};

const apps = readdirSync(appsDir, { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && hasDevScript(entry.name))
  .map((entry) => entry.name)
  .sort((a, b) => (a === HOST ? -1 : b === HOST ? 1 : a.localeCompare(b)));

// Без аргументов запускаются все приложения, с аргументами — названные и общий хост
const requested = process.argv.slice(2);
const unknown = requested.filter((name) => !apps.includes(name));
if (unknown.length > 0) {
  console.error(`Нет приложений: ${unknown.join(', ')}. В apps/ есть: ${apps.join(', ')}`);
  process.exit(1);
}
const selected =
  requested.length > 0 ? apps.filter((name) => name === HOST || requested.includes(name)) : apps;

const children = selected.map((name, index) => {
  const color = `\x1b[${COLORS[index % COLORS.length]}m`;
  const prefix = (line) => `${color}[${name}]\x1b[0m ${line}`;
  const child = spawn(isWindows ? 'npm.cmd' : 'npm', ['run', 'dev'], {
    cwd: join(appsDir, name),
    shell: isWindows,
    env: { ...process.env, FORCE_COLOR: '1' },
    // Своя группа процессов: сигнал уйдёт не только в npm, но и в vite
    detached: !isWindows,
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  // К каждой строке добавляется имя приложения, иначе вывод серверов перемешивается
  const pipe = (stream, output) => {
    let rest = '';
    stream.setEncoding('utf8');
    stream.on('data', (chunk) => {
      const lines = (rest + chunk).split('\n');
      rest = lines.pop();
      for (const line of lines) {
        if (line) output.write(prefix(line) + '\n');
      }
    });
    stream.on('end', () => {
      if (rest) output.write(prefix(rest) + '\n');
    });
  };
  pipe(child.stdout, process.stdout);
  pipe(child.stderr, process.stderr);

  return { name, child };
});

// Ctrl+C приходит в раннер, а дев-серверы живут в своих группах процессов: сигнал нужно переслать
let stopping = false;
const stopAll = (signal) => {
  if (stopping) return;
  stopping = true;
  for (const { child } of children) {
    if (child.exitCode === null && child.signalCode === null) {
      try {
        if (isWindows) {
          spawnSync('taskkill', ['/pid', String(child.pid), '/T', '/F']);
        } else {
          process.kill(-child.pid, signal);
        }
      } catch {
        // Процесс уже завершился
      }
    }
  }
};
process.on('SIGINT', () => stopAll('SIGINT'));
process.on('SIGTERM', () => stopAll('SIGTERM'));

const exitCodes = await Promise.all(
  children.map(
    ({ name, child }) =>
      new Promise((resolve) => {
        child.on('exit', (code, signal) => {
          const reason = signal ? `завершён сигналом ${signal}` : `вышел с кодом ${code}`;
          console.log(`[${name}] ${reason}`);
          resolve(code ?? 1);
        });
      })
  )
);

// Если одно приложение не стартовало, например порт занят, остальные продолжают работать
process.exit(stopping ? 0 : Math.max(0, ...exitCodes));
