import { spawn } from 'node:child_process';
import { resolve } from 'node:path';

const root = process.cwd();
const isWindows = process.platform === 'win32';
const pnpmCmd = isWindows ? 'pnpm.cmd' : 'pnpm';

function start(name, cwd, args) {
  const child = spawn(pnpmCmd, args, {
    cwd: resolve(root, cwd),
    stdio: 'inherit',
    shell: isWindows,
  });
  child.on('exit', (code) => {
    if (code && code !== 0) {
      console.error(`[${name}] exited with code ${code}`);
    }
  });
  return child;
}

const backend = start('backend', 'backend', ['start:dev']);
const frontend = start('frontend', 'frontend', ['dev']);

function shutdown() {
  backend.kill('SIGTERM');
  frontend.kill('SIGTERM');
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
