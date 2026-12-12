import type { FullConfig } from '@playwright/test';
import { startIsolatedBackend } from './support/sut';

export default async function globalSetup(_config: FullConfig): Promise<void> {
  await startIsolatedBackend();
}
