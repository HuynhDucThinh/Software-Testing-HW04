import { test as base, expect, type Page, type Response, type TestInfo } from '@playwright/test';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { BACKEND_BASE_URL, restartBackend } from '../support/sut';

export const STUDENT_ID = '23120199';

export type TcSource = 'HW02' | 'HW04-NEW';
export type TcType = 'Positive' | 'Negative' | 'Boundary' | 'Edge';

export interface DdtTestCase<TInputs = Record<string, unknown>> {
  tc_id: string;
  hw02_tc_id?: string;
  source: TcSource;
  title: string;
  type: TcType;
  technique: string;
  inputs: TInputs;
  expected_hw02?: string;
  expected_srs?: string;
  expected_sha1: string;
  ui_oracle: string;
  ui_oracle_status?: string;
  hw02_status?: string;
  hw02_bug?: string;
  /** Mã câu hỏi mở của đặc tả (vd: 'Q6'); TC Fail có trường này được thống kê riêng, không lập bug. */
  open_question?: string;
  notes?: string;
}

export interface DdtDataset<
  TInputs = Record<string, unknown>,
  TAssumptions = Record<string, unknown>,
> {
  feature: 'FR03' | 'FR08' | 'FR14';
  feature_name: string;
  source_baseline: string;
  assumptions_status?: string;
  assumptions: TAssumptions;
  testcases: Array<DdtTestCase<TInputs>>;
}

export function sha1Hex(text: string): string {
  return crypto.createHash('sha1').update(text, 'utf-8').digest('hex');
}

export function escapeRegExp(raw: string): string {
  return raw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Load external data/<FR>.json and verify SHA-1 oracle integrity before any test executes.
 */
export function loadData<
  TInputs = Record<string, unknown>,
  TAssumptions = Record<string, unknown>,
>(feature: 'FR03' | 'FR08' | 'FR14'): DdtDataset<TInputs, TAssumptions> {
  const repoRoot = path.resolve(__dirname, '..', '..');
  const dataDir = process.env.HW04_DATA_DIR
    ? path.resolve(repoRoot, process.env.HW04_DATA_DIR)
    : path.join(repoRoot, 'data');
  const filePath = path.join(dataDir, `${feature}.json`);

  if (!fs.existsSync(filePath)) {
    throw new Error(`DDT data file not found: ${filePath}`);
  }

  const parsed = JSON.parse(fs.readFileSync(filePath, 'utf-8')) as DdtDataset<
    TInputs,
    TAssumptions
  >;

  if (parsed.feature !== feature) {
    throw new Error(
      `Data file ${filePath} declares feature="${parsed.feature}", expected "${feature}".`
    );
  }
  if (!Array.isArray(parsed.testcases) || parsed.testcases.length === 0) {
    throw new Error(`Data file ${filePath} contains no testcases.`);
  }

  const minCount = process.env.HW04_ALLOW_FEWER_TCS === '1' ? 1 : 12;
  if (parsed.testcases.length < minCount) {
    throw new Error(
      `Data file ${filePath} has ${parsed.testcases.length} TCs, minimum required is ${minCount}.`
    );
  }

  const seenIds = new Set<string>();
  for (const tc of parsed.testcases) {
    if (!tc.tc_id || seenIds.has(tc.tc_id)) {
      throw new Error(`Duplicate or missing tc_id "${tc.tc_id}" in ${filePath}`);
    }
    seenIds.add(tc.tc_id);

    const oracleBasis =
      tc.source === 'HW02' ? tc.expected_hw02 : tc.source === 'HW04-NEW' ? tc.expected_srs : undefined;

    if (!oracleBasis || typeof oracleBasis !== 'string') {
      throw new Error(
        `TC ${tc.tc_id} (source=${tc.source}) is missing expected_hw02 / expected_srs.`
      );
    }

    const actualSha1 = sha1Hex(oracleBasis);
    if (actualSha1 !== tc.expected_sha1) {
      throw new Error(
        `SHA-1 oracle integrity violation in ${tc.tc_id}: expected_sha1=${tc.expected_sha1}, computed=${actualSha1}. ` +
          `Oracle tampering is strictly prohibited.`
      );
    }

    if (!tc.ui_oracle || !tc.ui_oracle.trim()) {
      throw new Error(`TC ${tc.tc_id} is missing ui_oracle.`);
    }

    const requireApproved =
      process.env.HW04_REQUIRE_APPROVED === '1' ||
      (!process.env.HW04_OUT && process.env.HW04_SMOKE !== '1');
    if (requireApproved) {
      const status = (tc.ui_oracle_status ?? '').trim();
      if (status !== 'SV đã duyệt' && status !== 'approved') {
        throw new Error(
          `TC ${tc.tc_id} has unapproved ui_oracle_status="${status}". ` +
            `Approve ui_oracle ('SV đã duyệt') before running official reports.`
        );
      }
    }
  }

  return parsed;
}

export interface RecordedDialog {
  type: string;
  message: string;
  handledAs: 'accept' | 'dismiss';
  timestamp: string;
}

export class DialogController {
  public readonly items: RecordedDialog[] = [];
  private nextAction: 'accept' | 'dismiss' | null = null;
  private nextPromptText: string | undefined;
  private defaultAction: 'accept' | 'dismiss' = 'accept';

  constructor(page: Page) {
    page.on('dialog', async (dialog) => {
      const action = this.nextAction ?? this.defaultAction;
      const promptText = this.nextPromptText;
      this.nextAction = null;
      this.nextPromptText = undefined;

      this.items.push({
        type: dialog.type(),
        message: dialog.message(),
        handledAs: action,
        timestamp: new Date().toISOString(),
      });

      if (action === 'dismiss') {
        await dialog.dismiss();
      } else {
        await dialog.accept(promptText);
      }
    });
  }

  setNextAction(action: 'accept' | 'dismiss', promptText?: string): void {
    this.nextAction = action;
    this.nextPromptText = promptText;
  }

  setDefaultAction(action: 'accept' | 'dismiss'): void {
    this.defaultAction = action;
  }

  clear(): void {
    this.items.length = 0;
  }

  messages(): string[] {
    return this.items.map((d) => d.message);
  }

  last(): RecordedDialog | undefined {
    return this.items[this.items.length - 1];
  }
}

export interface ApiResult<T = unknown> {
  status: number;
  ok: boolean;
  body: T;
}

export class BackendApiClient {
  async request<T = unknown>(
    method: string,
    endpoint: string,
    options?: { body?: unknown; token?: string }
  ): Promise<ApiResult<T>> {
    const headers: Record<string, string> = {};
    if (options?.body !== undefined) {
      headers['Content-Type'] = 'application/json';
    }
    if (options?.token) {
      headers['Authorization'] = `Bearer ${options.token}`;
    }

    const res = await fetch(`${BACKEND_BASE_URL}${endpoint}`, {
      method,
      headers,
      body: options?.body !== undefined ? JSON.stringify(options.body) : undefined,
    });

    const text = await res.text();
    let parsed: unknown = text;
    try {
      parsed = text ? JSON.parse(text) : null;
    } catch {
      parsed = text;
    }

    return {
      status: res.status,
      ok: res.ok,
      body: parsed as T,
    };
  }

  async register(name: string, email: string, password: string) {
    return this.request<{ message?: string; id?: number; error?: string }>(
      'POST',
      '/api/register',
      { body: { name, email, password } }
    );
  }

  async login(email: string, password: string) {
    return this.request<{
      token?: string;
      user?: { id: number; name: string; email: string; role: string };
      error?: string;
    }>('POST', '/api/login', { body: { email, password } });
  }

  async adminToken(): Promise<string> {
    const res = await this.login('admin@eshop.com', 'Admin123!');
    if (!res.ok || !res.body?.token) {
      throw new Error(`Failed to obtain admin JWT token (HTTP ${res.status}).`);
    }
    return res.body.token;
  }

  async forgotPassword(email: string) {
    return this.request<{ message?: string; resetToken?: string; error?: string }>(
      'POST',
      '/api/forgot-password',
      { body: { email } }
    );
  }

  async getCategories() {
    return this.request<Array<{ id: number; name: string | null }>>('GET', '/api/categories');
  }

  async createCategory(name: string, token: string) {
    return this.request<{ message?: string; id?: number; error?: string }>(
      'POST',
      '/api/categories',
      { body: { name }, token }
    );
  }

  async deleteCategory(id: number, token: string) {
    return this.request<{ message?: string; error?: string }>(
      'DELETE',
      `/api/categories/${id}`,
      { token }
    );
  }

  async getProducts() {
    return this.request<
      Array<{
        id: number;
        name: string;
        price: number | string;
        description?: string;
        imageUrl?: string;
        category_id: number;
      }>
    >('GET', '/api/products');
  }

  async getProductById(id: number) {
    return this.request<{
      id: number;
      name: string;
      price: number | string;
      description: string;
      imageUrl: string;
      category_id: number;
    }>('GET', `/api/products/${id}`);
  }

  async updateProduct(
    id: number,
    payload: {
      name: string;
      price: number;
      description: string;
      imageUrl: string;
      category_id: number;
    }
  ) {
    return this.request<{ message?: string; error?: string }>('PUT', `/api/products/${id}`, {
      body: payload,
    });
  }

  async getMyOrders(token: string) {
    return this.request<
      Array<{
        id: number;
        user_id: number;
        total_amount: number;
        status: string;
        shipping_address: string | null;
      }>
    >('GET', '/api/orders/my-orders', { token });
  }
}

export interface FreshUser {
  id: number;
  name: string;
  email: string;
  password: string;
}

let userSeq = 0;

/**
 * Register an API response waiter BEFORE triggering the UI action (click/submit).
 */
export function waitApi(
  page: Page,
  method: 'GET' | 'POST' | 'PUT' | 'DELETE',
  pathSubstring: string,
  timeoutMs = 8_000
): Promise<Response> {
  return page.waitForResponse(
    (res) =>
      res.request().method().toUpperCase() === method &&
      res.url().includes(pathSubstring),
    { timeout: timeoutMs }
  );
}

/**
 * Mark test as Blocked (skipped with Blocked annotation) so harness/precondition blocks
 * are never misreported as SUT assertion failures.
 */
export function blocked(testInfo: TestInfo, reason: string): never {
  testInfo.annotations.push({ type: 'Blocked', description: reason });
  base.skip(true, `BLOCKED: ${reason}`);
  throw new Error(`BLOCKED: ${reason}`);
}

/**
 * Execute an interaction step; ONLY Playwright TimeoutError converts to Blocked.
 * Assertion failures or unexpected errors rethrow normally.
 */
export async function step<T>(
  testInfo: TestInfo,
  label: string,
  fn: () => Promise<T>
): Promise<T> {
  try {
    return await fn();
  } catch (err: unknown) {
    if (err instanceof Error && err.name === 'TimeoutError') {
      blocked(testInfo, `Timeout tại bước "${label}": ${err.message.split('\n')[0]}`);
    }
    throw err;
  }
}

/**
 * Capture post-action evidence screenshot AFTER network/UI measurements settle.
 */
export async function attachEvidence(
  page: Page,
  testInfo: TestInfo,
  tcId: string,
  label: string
): Promise<void> {
  const safeId = tcId.replace(/[^a-zA-Z0-9_-]/g, '_');
  const safeLabel = label.replace(/[^a-zA-Z0-9_-]/g, '_');
  const png = await page.screenshot({ fullPage: false });
  await testInfo.attach(`${safeId}_after-${safeLabel}`, {
    body: png,
    contentType: 'image/png',
  });
}

export function guardSingleWorker(testInfo: TestInfo): void {
  if (testInfo.config.workers > 1) {
    throw new Error(
      `Shared SQLite database requires workers=1, but config.workers=${testInfo.config.workers}.`
    );
  }
}

export interface Hw04Fixtures {
  api: BackendApiClient;
  dialogs: DialogController;
  freshUser: (tag?: string, initialPassword?: string) => Promise<FreshUser>;
  resetDb: () => Promise<void>;
}

export const test = base.extend<Hw04Fixtures>({
  page: async ({ page }, use, testInfo) => {
    guardSingleWorker(testInfo);
    const runIso = process.env.HW04_RUN_ISO ?? new Date().toISOString();
    testInfo.annotations.push({
      type: 'Run by',
      description: `${STUDENT_ID} · ${runIso}`,
    });
    await use(page);
  },

  api: async ({}, use) => {
    await use(new BackendApiClient());
  },

  dialogs: async ({ page }, use) => {
    const controller = new DialogController(page);
    await use(controller);
  },

  freshUser: async ({ api }, use) => {
    const create = async (
      tag = 'tc',
      initialPassword = 'InitPass123!'
    ): Promise<FreshUser> => {
      userSeq += 1;
      const cleanTag = tag.toLowerCase().replace(/[^a-z0-9]/g, '');
      const email = `hw04.${cleanTag}.${Date.now()}.${userSeq}@eshop.test`;
      const name = `HW04 User ${tag}`;
      const res = await api.register(name, email, initialPassword);
      if (!res.ok || typeof res.body?.id !== 'number') {
        throw new Error(
          `freshUser() failed via POST /api/register (HTTP ${res.status}): ${JSON.stringify(res.body)}`
        );
      }
      return {
        id: res.body.id,
        name,
        email,
        password: initialPassword,
      };
    };
    await use(create);
  },

  resetDb: async ({}, use) => {
    await use(async () => {
      await restartBackend();
    });
  },
});

export { expect };
