const { spawn } = require('child_process');
const path = require('path');

const root = path.resolve(__dirname, '..');
const isWin = process.platform === 'win32';
const npmCmd = isWin ? 'npm.cmd' : 'npm';

const procs = [
  { name: 'BACKEND', color: '\x1b[36m', args: ['--prefix', 'backend', 'run', 'dev'] },
  { name: 'FRONTEND', color: '\x1b[35m', args: ['--prefix', 'frontend', 'run', 'dev'] },
];

const reset = '\x1b[0m';
const children = [];

function prefixStream(stream, label, color) {
  let buffer = '';
  stream.on('data', (chunk) => {
    buffer += chunk.toString();
    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop() || '';
    for (const line of lines) {
      if (line.trim()) process.stdout.write(`${color}[${label}]${reset} ${line}\n`);
    }
  });
}

console.log('\x1b[35mPORTIFY\x1b[0m — Starting Backend (:5000) & Frontend (:5173)...\n');

for (const p of procs) {
  const child = spawn(npmCmd, p.args, { cwd: root, shell: isWin });
  prefixStream(child.stdout, p.name, p.color);
  prefixStream(child.stderr, p.name, p.color);
  child.on('exit', (code) => {
    if (code !== null && code !== 0) {
      console.log(`${p.color}[${p.name}]${reset} exited with code ${code}`);
    }
  });
  children.push(child);
}

function shutdown() {
  for (const c of children) {
    if (!c.killed) c.kill('SIGINT');
  }
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
