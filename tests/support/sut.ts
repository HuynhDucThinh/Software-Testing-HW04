import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

export const BACKEND_PORT = 3000;
export const BACKEND_BASE_URL = `http://localhost:${BACKEND_PORT}`;
export const WEB_BASE_URL = 'http://localhost:5173';
export const ADMIN_BASE_URL = 'http://localhost:5174';
export const HW04_JWT_SECRET = 'supersecretjwtkeyforhw04testing12345';

const TESTS_DIR = path.resolve(__dirname, '..');
const STATE_FILE = path.join(TESTS_DIR, '.hw04-sut-state.json');
const BACKEND_LOG_FILE = path.join(TESTS_DIR, 'test-results', 'backend.log');

export interface SutState {
  pid: number;
  dbPath: string;
  logPath: string;
  sutDir: string;
  startedByHarness: true;
  startedAt: string;
}

export function resolveSutDir(): string {
  const raw = process.env.ESHOP_SUT_DIR || path.resolve(TESTS_DIR, '..', '..', 'eshop-sut');
  const resolved = path.resolve(raw);
  if (!fs.existsSync(path.join(resolved, 'backend', 'server.js'))) {
    throw new Error(`EShop SUT backend not found at ${resolved}. Set ESHOP_SUT_DIR if located elsewhere.`);
  }
  return resolved;
}

export function resolveTempDbPath(sutDir = resolveSutDir()): string {
  return path.join(sutDir, 'backend', '.hw04_run.sqlite');
}

export function readSutState(): SutState | null {
  if (!fs.existsSync(STATE_FILE)) return null;
  const parsed = JSON.parse(fs.readFileSync(STATE_FILE, 'utf-8'));
  if (parsed && parsed.startedByHarness === true && typeof parsed.pid === 'number') {
    return parsed as SutState;
  }
  return null;
}

function writeSutState(state: SutState): void {
  fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2) + '\n', 'utf-8');
}

function clearSutStateFile(): void {
  if (fs.existsSync(STATE_FILE)) {
    fs.unlinkSync(STATE_FILE);
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function readBackendLogTail(maxLines = 20): string {
  if (!fs.existsSync(BACKEND_LOG_FILE)) return '(no backend.log found)';
  const lines = fs.readFileSync(BACKEND_LOG_FILE, 'utf-8').trim().split(/\r?\n/);
  return lines.slice(-maxLines).join('\n');
}

/**
 * L6 fix: Fail-closed port inspection.
 * Returns the PID currently LISTENING on `port`, or null if port is genuinely free.
 * Throws explicitly if `netstat` itself fails to run so port conflicts are never silently ignored.
 */
export function getListeningPid(port: number): number | null {
  let out: string;
  try {
    out = execFileSync('netstat', ['-ano', '-p', 'TCP'], { encoding: 'utf-8' });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    throw new Error(`Failed to inspect TCP port ${port} via netstat: ${msg}`);
  }

  for (const rawLine of out.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line.startsWith('TCP')) continue;
    const parts = line.split(/\s+/);
    if (parts.length < 5) continue;
    const localAddr = parts[1];
    const state = parts[3];
    const pidStr = parts[4];
    if (state === 'LISTENING' && localAddr.endsWith(`:${port}`)) {
      const pid = Number(pidStr);
      if (Number.isInteger(pid) && pid > 0) return pid;
    }
  }
  return null;
}

function isProcessAlive(pid: number): boolean {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

function terminatePid(pid: number): void {
  if (!isProcessAlive(pid)) return;
  try {
    if (process.platform === 'win32') {
      execFileSync('taskkill', ['/PID', String(pid), '/T', '/F'], { stdio: 'ignore' });
    } else {
      process.kill(pid, 'SIGTERM');
    }
  } catch {
    // Process terminated between check and kill
  }
}

async function waitPortFree(port: number, timeoutMs = 5_000): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (getListeningPid(port) === null) return;
    await sleep(100);
  }
  const stillPid = getListeningPid(port);
  if (stillPid !== null) {
    throw new Error(`Port ${port} is still occupied by PID ${stillPid} after termination attempt.`);
  }
}

export async function removeTempSqliteWithRetry(dbPath: string): Promise<void> {
  const candidates = [dbPath, `${dbPath}-journal`, `${dbPath}-wal`, `${dbPath}-shm`];
  for (const filePath of candidates) {
    for (let attempt = 0; attempt < 10; attempt++) {
      if (!fs.existsSync(filePath)) break;
      try {
        fs.unlinkSync(filePath);
        break;
      } catch (err: unknown) {
        const code = (err as NodeJS.ErrnoException)?.code;
        if ((code === 'EBUSY' || code === 'EPERM') && attempt < 9) {
          await sleep(100);
          continue;
        }
        throw err;
      }
    }
  }
}

/**
 * L5 + L6 fix: Wait until GET /api/products returns 5 seeded items AND verify the PID listening
 * on port 3000 matches `expectedPid` (proving our isolated SQLite backend owns the port).
 */
async function waitForSeededBackend(expectedPid: number, timeoutMs = 15_000): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  let lastError = 'no response';
  while (Date.now() < deadline) {
    if (!isProcessAlive(expectedPid)) {
      throw new Error(
        `Spawned backend process PID=${expectedPid} exited prematurely.\nBackend log tail:\n${readBackendLogTail()}`
      );
    }

    try {
      const res = await fetch(`${BACKEND_BASE_URL}/api/products`);
      if (res.ok) {
        const products = await res.json();
        if (Array.isArray(products) && products.length === 5) {
          const ownerPid = getListeningPid(BACKEND_PORT);
          if (ownerPid !== expectedPid) {
            throw new Error(
              `Port ${BACKEND_PORT} ownership mismatch: expected spawned PID=${expectedPid}, but port is owned by PID=${ownerPid}.`
            );
          }
          return;
        }
        lastError = `expected 5 seeded products, got ${Array.isArray(products) ? products.length : typeof products}`;
      } else {
        lastError = `HTTP ${res.status}`;
      }
    } catch (err: unknown) {
      if (err instanceof Error && err.message.startsWith('Port ')) {
        throw err;
      }
      lastError = err instanceof Error ? err.message : String(err);
    }
    await sleep(150);
  }
  throw new Error(
    `Backend PID=${expectedPid} at ${BACKEND_BASE_URL} failed seed health-check within ${timeoutMs}ms (${lastError}).\n` +
      `Backend log tail:\n${readBackendLogTail()}`
  );
}

export async function startIsolatedBackend(): Promise<SutState> {
  const sutDir = resolveSutDir();
  const dbPath = resolveTempDbPath(sutDir);
  const existingState = readSutState();
  const listeningPid = getListeningPid(BACKEND_PORT);

  if (listeningPid !== null) {
    if (existingState && existingState.pid === listeningPid) {
      terminatePid(listeningPid);
      await waitPortFree(BACKEND_PORT);
      clearSutStateFile();
    } else {
      throw new Error(
        `Port ${BACKEND_PORT} is already in use by external process PID=${listeningPid}. ` +
          `Stop it manually before running HW04 tests (e.g., Stop-Process -Id ${listeningPid}). ` +
          `HW04 harness will not kill external processes.`
      );
    }
  } else if (existingState) {
    clearSutStateFile();
  }

  await removeTempSqliteWithRetry(dbPath);

  // L5 fix: Persist backend stdout/stderr to gitignored tests/test-results/backend.log for crash diagnostics
  fs.mkdirSync(path.dirname(BACKEND_LOG_FILE), { recursive: true });
  const startedAt = new Date().toISOString();
  fs.appendFileSync(
    BACKEND_LOG_FILE,
    `\n=== [${startedAt}] Starting isolated EShop backend (DB_PATH=${dbPath}) ===\n`,
    'utf-8'
  );
  const logFd = fs.openSync(BACKEND_LOG_FILE, 'a');

  const backendDir = path.join(sutDir, 'backend');
  let childPid: number | undefined;
  try {
    const child = spawn(process.execPath, ['server.js'], {
      cwd: backendDir,
      env: {
        ...process.env,
        DB_PATH: dbPath,
        JWT_SECRET: HW04_JWT_SECRET,
      },
      detached: true,
      stdio: ['ignore', logFd, logFd],
      windowsHide: true,
    });
    child.unref();
    childPid = child.pid;
  } finally {
    fs.closeSync(logFd);
  }

  if (!childPid) {
    throw new Error('Failed to spawn EShop backend server.js (missing child.pid).');
  }

  const state: SutState = {
    pid: childPid,
    dbPath,
    logPath: BACKEND_LOG_FILE,
    sutDir,
    startedByHarness: true,
    startedAt,
  };
  writeSutState(state);

  try {
    await waitForSeededBackend(childPid);
  } catch (err) {
    terminatePid(childPid);
    clearSutStateFile();
    await removeTempSqliteWithRetry(dbPath).catch(() => undefined);
    throw err;
  }

  return state;
}

export async function stopIsolatedBackend(): Promise<void> {
  const state = readSutState();
  const sutDir = state?.sutDir ?? resolveSutDir();
  const dbPath = state?.dbPath ?? resolveTempDbPath(sutDir);

  if (state) {
    const listeningPid = getListeningPid(BACKEND_PORT);
    terminatePid(state.pid);
    if (listeningPid === state.pid) {
      await waitPortFree(BACKEND_PORT);
    }
    clearSutStateFile();
  }

  await removeTempSqliteWithRetry(dbPath);
}

/**
 * Safe cross-process reset callable from inside a Playwright worker (e.g., beforeAll / after crash).
 * Stops ONLY the harness-managed backend, wipes `.hw04_run.sqlite`, and boots a freshly seeded backend.
 */
export async function restartBackend(): Promise<SutState> {
  await stopIsolatedBackend();
  return startIsolatedBackend();
}
