import { defineConfig, devices } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { ADMIN_BASE_URL, WEB_BASE_URL } from './support/sut';

export const STUDENT_ID = '23120199';

/**
 * Format Date as local ISO-8601 with explicit timezone offset (e.g. 2026-12-12T15:30:05+07:00).
 * Computed once in the main process and inherited by workers via HW04_RUN_ISO.
 */
function formatLocalIso(d: Date): string {
  const tzOffsetMin = -d.getTimezoneOffset(); // +420 for Asia/Ho_Chi_Minh (+07:00)
  const sign = tzOffsetMin >= 0 ? '+' : '-';
  const pad = (n: number) => String(Math.abs(n)).padStart(2, '0');
  const localMs = d.getTime() + tzOffsetMin * 60_000;
  const localIso = new Date(localMs).toISOString().slice(0, 19);
  const hh = pad(Math.trunc(tzOffsetMin / 60));
  const mm = pad(tzOffsetMin % 60);
  return `${localIso}${sign}${hh}:${mm}`;
}

process.env.HW04_RUN_ISO ??= formatLocalIso(new Date());
export const RUN_ISO = process.env.HW04_RUN_ISO;
const RUN_TAG = RUN_ISO.slice(0, 19).replace(/[-:]/g, ''); // YYYYMMDDTHHMMSS

const IS_LIST_ONLY =
  process.argv.includes('--list') || process.env.HW04_LIST_ONLY === '1';
const IS_SMOKE = process.env.HW04_SMOKE === '1';

// Extract --project=<browser> or --project <browser>
const selectedProjects = process.argv
  .flatMap((arg, idx, arr) => {
    if (arg.startsWith('--project=')) return [arg.slice('--project='.length)];
    if (arg === '--project' && arr[idx + 1]) return [arr[idx + 1]];
    return [];
  })
  .filter(Boolean);
const PROJECT_TAG = selectedProjects.length > 0 ? selectedProjects.join('+') : 'all';

// Extract target feature (FR03 / FR08 / FR14) from CLI args
function detectFeatureTag(argv: string[]): string {
  if (IS_SMOKE) return 'SMOKE';
  const found = new Set<string>();
  for (const arg of argv.slice(2)) {
    if (arg.startsWith('-')) continue;
    const m = arg.match(/\b(FR03|FR08|FR14)\b/i);
    if (m) found.add(m[1].toUpperCase());
  }
  return found.size > 0 ? Array.from(found).join('+') : 'ALL';
}

const FEATURE_TAG = detectFeatureTag(process.argv);
export const RUN_BY_LABEL = `Run by: ${STUDENT_ID} · ${RUN_ISO}`;

const REPO_ROOT = path.resolve(__dirname, '..');
const OUT_ROOT = process.env.HW04_OUT
  ? path.resolve(REPO_ROOT, process.env.HW04_OUT)
  : path.join(REPO_ROOT, 'reports');
const REPORT_DIR = path.join(OUT_ROOT, `${FEATURE_TAG}_${PROJECT_TAG}_${RUN_TAG}`);

if (!IS_LIST_ONLY && process.env.TEST_WORKER_INDEX === undefined) {
  const modeNote = process.env.HW04_OUT ? ` (custom HW04_OUT=${process.env.HW04_OUT})` : ' (official reports/)';
  console.log(`[HW04] Report output: ${REPORT_DIR}${modeNote}`);
}

const SUT_DIR = process.env.ESHOP_SUT_DIR
  ? path.resolve(process.env.ESHOP_SUT_DIR)
  : path.resolve(REPO_ROOT, '..', 'eshop-sut');
const HAS_SUT_FRONTEND =
  fs.existsSync(path.join(SUT_DIR, 'frontend-web', 'package.json')) &&
  fs.existsSync(path.join(SUT_DIR, 'frontend-admin', 'package.json'));

export default defineConfig({
  testDir: '.',
  // L8 fix: use clean glob patterns instead of path-anchored regex (which matched drive prefix D:\)
  testMatch: IS_SMOKE ? '_demo/**/*.spec.ts' : '**/*.spec.ts',
  testIgnore: IS_SMOKE
    ? ['**/ai-outputs/**']
    : ['**/ai-outputs/**', '**/_demo/**', '**/_*.spec.ts'],
  globalSetup: IS_LIST_ONLY ? undefined : './global-setup.ts',
  globalTeardown: IS_LIST_ONLY ? undefined : './global-teardown.ts',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 30_000,
  expect: {
    timeout: 5_000,
  },
  outputDir: IS_SMOKE ? './_demo/test-results' : './test-results',
  metadata: {
    'Run by': `${STUDENT_ID} · ${RUN_ISO}`,
    'Student ID': STUDENT_ID,
    'Timestamp (ISO)': RUN_ISO,
    Feature: FEATURE_TAG,
    Browser: PROJECT_TAG,
    SUT: 'EShop (isolated SQLite .hw04_run.sqlite)',
  },
  reporter: IS_LIST_ONLY
    ? [['list']]
    : [
        ['list'],
        [
          'html',
          {
            title: `HW04 EShop – ${FEATURE_TAG} – ${PROJECT_TAG} – ${RUN_BY_LABEL}`,
            outputFolder: REPORT_DIR,
            open: 'never',
          },
        ],
        [
          'json',
          {
            outputFile: path.join(REPORT_DIR, 'results.json'),
          },
        ],
      ],
  use: {
    baseURL: WEB_BASE_URL,
    // L2 fix: bound individual actions & navigations below 30s test timeout so step() catches TimeoutError -> Blocked
    actionTimeout: 10_000,
    navigationTimeout: 15_000,
    screenshot: 'only-on-failure',
    trace: 'off',
    video: 'off',
    locale: 'vi-VN',
    timezoneId: 'Asia/Ho_Chi_Minh',
    viewport: { width: 1280, height: 800 },
  },
  webServer:
    IS_LIST_ONLY || !HAS_SUT_FRONTEND
      ? undefined
      : [
          {
            command: 'npm run dev -- --port 5173 --strictPort',
            cwd: path.join(SUT_DIR, 'frontend-web'),
            url: WEB_BASE_URL,
            reuseExistingServer: !process.env.CI,
            timeout: 30_000,
          },
          {
            command: 'npm run dev -- --port 5174 --strictPort',
            cwd: path.join(SUT_DIR, 'frontend-admin'),
            url: ADMIN_BASE_URL,
            reuseExistingServer: !process.env.CI,
            timeout: 30_000,
          },
        ],
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
  ],
});
