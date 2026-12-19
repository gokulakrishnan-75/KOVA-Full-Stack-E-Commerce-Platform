import { spawn } from 'child_process';
import process from 'process';

const useMemory = process.argv.includes('--memory');
const isWin = process.platform === 'win32';
const serverScript = useMemory ? 'dev:memory' : 'dev';

const services = [
  {
    name: 'SERVER',
    color: '\x1b[36m',
    args: ['--prefix', 'server', 'run', serverScript],
  },
  {
    name: 'CLIENT',
    color: '\x1b[32m',
    args: ['--prefix', 'client', 'run', 'dev'],
  },
];

const reset = '\x1b[0m';
const children = [];
let shuttingDown = false;

function prefixStream(stream, label, color, target) {
  let buffer = '';
  stream.setEncoding('utf8');
  stream.on('data', (chunk) => {
    buffer += chunk;
    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop() ?? '';
    for (const line of lines) {
      target.write(`${color}[${label}]${reset} ${line}\n`);
    }
  });
  stream.on('end', () => {
    if (buffer) {
      target.write(`${color}[${label}]${reset} ${buffer}\n`);
    }
  });
}

function shutdown(exitCode = 0) {
  if (shuttingDown) return;
  shuttingDown = true;

  for (const child of children) {
    if (!child.killed) {
      if (isWin) {
        spawn('taskkill', ['/pid', String(child.pid), '/f', '/t'], {
          stdio: 'ignore',
        });
      } else {
        child.kill('SIGTERM');
      }
    }
  }

  setTimeout(() => process.exit(exitCode), 300);
}

console.log(
  `Starting KOVA (${useMemory ? 'in-memory MongoDB' : 'configured MONGODB_URI'}) — backend + frontend...\n`
);

for (const svc of services) {
  const child = isWin
    ? spawn('cmd.exe', ['/d', '/s', '/c', `npm ${svc.args.join(' ')}`], {
        stdio: ['ignore', 'pipe', 'pipe'],
      })
    : spawn('npm', svc.args, {
        stdio: ['ignore', 'pipe', 'pipe'],
      });

  children.push(child);
  prefixStream(child.stdout, svc.name, svc.color, process.stdout);
  prefixStream(child.stderr, svc.name, svc.color, process.stderr);

  child.on('exit', (code) => {
    if (!shuttingDown && code !== 0 && code !== null) {
      console.error(`\n[${svc.name}] exited with code ${code}. Stopping all services...`);
      shutdown(code);
    }
  });
}

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));
