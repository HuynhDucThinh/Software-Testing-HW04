import type { FullConfig } from '@playwright/test';
import { stopIsolatedBackend } from './support/sut';

export default async function globalTeardown(_config: FullConfig): Promise<void> {
  await stopIsolatedBackend();
}
