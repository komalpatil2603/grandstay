const { spawn, spawnSync } = require('child_process');
const fs = require('fs');
const net = require('net');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const BACKEND_DIR = path.join(ROOT, 'backend');
const FRONTEND_DIR = path.join(ROOT, 'frontend');

const children = [];
let shuttingDown = false;

function loadEnv() {
  const envPath = path.join(BACKEND_DIR, '.env');
  const config = {};

  if (!fs.existsSync(envPath)) {
    return config;
  }

  fs.readFileSync(envPath, 'utf8')
    .split(/\r?\n/)
    .forEach((line) => {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) return;

      const separator = trimmed.indexOf('=');
      if (separator === -1) return;

      config[trimmed.slice(0, separator).trim()] = trimmed.slice(separator + 1).trim();
    });

  return config;
}

function commandExists(command) {
  return spawnSync('sh', ['-c', `command -v ${command}`], { stdio: 'ignore' }).status === 0;
}

function isPortOpen(port, host = '127.0.0.1') {
  return new Promise((resolve) => {
    const socket = net.connect({ port, host });
    let settled = false;

    function finish(value) {
      if (settled) return;
      settled = true;
      socket.destroy();
      resolve(value);
    }

    socket.setTimeout(700);
    socket.once('connect', () => finish(true));
    socket.once('timeout', () => finish(false));
    socket.once('error', () => finish(false));
  });
}

async function ensureMysql() {
  if (await isPortOpen(3306)) {
    console.log('[db] MySQL is already running on port 3306');
    return true;
  }

  console.log('[db] MySQL is not running. Trying to start it...');

  if (process.platform === 'darwin' && commandExists('brew')) {
    spawnSync('brew', ['services', 'start', 'mysql'], { stdio: 'inherit' });
  } else if (commandExists('mysql.server')) {
    spawnSync('mysql.server', ['start'], { stdio: 'inherit' });
  } else {
    console.error('[db] Could not start MySQL automatically. Start it manually and try again.');
    return false;
  }

  for (let attempt = 0; attempt < 40; attempt++) {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    if (await isPortOpen(3306)) {
      console.log('[db] MySQL is running');
      return true;
    }
  }

  console.error('[db] MySQL did not start within 40 seconds.');
  return false;
}

function databaseReady(config) {
  if (!commandExists('mysql')) {
    return true;
  }

  const host = config.DB_HOST || 'localhost';
  const user = config.DB_USER || 'root';
  const password = config.DB_PASSWORD || '';
  const database = config.DB_NAME || 'hotel_management';

  const result = spawnSync('mysql', ['-h', host, '-u', user, '-e', 'SELECT 1', database], {
    env: { ...process.env, MYSQL_PWD: password },
    stdio: 'ignore'
  });

  return result.status === 0;
}

function ensureDependencies(directory, name) {
  if (fs.existsSync(path.join(directory, 'node_modules'))) {
    return;
  }

  console.log(`[${name}] Installing dependencies...`);
  const result = spawnSync('npm', ['install'], { cwd: directory, stdio: 'inherit' });

  if (result.status !== 0) {
    console.error(`[${name}] npm install failed.`);
    process.exit(1);
  }
}

function prefixOutput(name, chunk) {
  return chunk
    .toString()
    .split('\n')
    .filter((line, index, lines) => !(index === lines.length - 1 && line === ''))
    .map((line) => `[${name}] ${line}\n`)
    .join('');
}

function startProcess(name, directory, args, extraEnv = {}) {
  const child = spawn('npm', args, {
    cwd: directory,
    env: { ...process.env, ...extraEnv },
    detached: true,
    stdio: ['ignore', 'pipe', 'pipe']
  });

  children.push(child);
  child.stdout.on('data', (chunk) => process.stdout.write(prefixOutput(name, chunk)));
  child.stderr.on('data', (chunk) => process.stderr.write(prefixOutput(name, chunk)));
  child.on('exit', (code) => {
    console.log(`[${name}] stopped with exit code ${code}`);
    shutdown(code || 0);
  });

  return child;
}

function shutdown(code = 0) {
  if (shuttingDown) return;
  shuttingDown = true;

  console.log('\n[dev] Stopping backend and frontend...');

  for (const child of children) {
    if (child.killed) continue;

    try {
      process.kill(-child.pid, 'SIGTERM');
    } catch (err) {
      try {
        child.kill('SIGTERM');
      } catch (killErr) {
        console.error(killErr.message);
      }
    }
  }

  setTimeout(() => process.exit(code), 600);
}

async function main() {
  console.log('[dev] Starting Hotel Management System...');

  const config = loadEnv();

  if (!(await ensureMysql())) {
    process.exit(1);
  }

  if (!databaseReady(config)) {
    console.error(`[db] Database "${config.DB_NAME || 'hotel_management'}" is not accessible.`);
    console.error('[db] Create it once with: npm run db:setup');
    console.error('[db] Then check DB_USER and DB_PASSWORD in backend/.env.');
    process.exit(1);
  }

  const backendPort = Number(config.PORT) || 5000;
  const frontendPort = 3000;

  if (await isPortOpen(backendPort)) {
    console.error(`[dev] Port ${backendPort} is already in use.`);
    console.error(`[dev] Stop the existing server with: lsof -ti:${backendPort} | xargs kill`);
    process.exit(1);
  }

  if (await isPortOpen(frontendPort)) {
    console.error(`[dev] Port ${frontendPort} is already in use.`);
    console.error(`[dev] Stop the existing server with: lsof -ti:${frontendPort} | xargs kill`);
    process.exit(1);
  }

  ensureDependencies(BACKEND_DIR, 'backend');
  ensureDependencies(FRONTEND_DIR, 'frontend');

  process.on('SIGINT', () => shutdown(0));
  process.on('SIGTERM', () => shutdown(0));

  startProcess('backend', BACKEND_DIR, ['start']);
  startProcess('frontend', FRONTEND_DIR, ['start'], { BROWSER: 'none', CI: 'false' });

  console.log('');
  console.log('==============================================');
  console.log(' Hotel Management System is starting');
  console.log(` Backend  : http://localhost:${backendPort}`);
  console.log(` Frontend : http://localhost:${frontendPort}`);
  console.log(' Login    : admin / admin123');
  console.log(' Press Ctrl+C to stop backend and frontend.');
  console.log('==============================================');
}

main();
