import { test as base, expect } from '@playwright/test';
import fs from 'node:fs/promises';
import path from 'node:path';

function formatErrors(testInfo) {
  const parts = [];
  if (testInfo.error?.message) {
    parts.push(testInfo.error.message);
  }
  if (Array.isArray(testInfo.errors)) {
    for (const e of testInfo.errors) {
      const msg = typeof e === 'string' ? e : e?.message;
      if (msg && !parts.includes(msg)) {
        parts.push(msg);
      }
    }
  }
  return parts.join('\n\n').trim() || 'No error message captured.';
}

function safeSegment(text) {
  return text
    .replace(/[—–]/g, '-')
    .replace(/[/\\?%*:|"<>]/g, '-')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .trim()
    .slice(0, 100);
}

/**
 * Extend from this fixture so failed tests get artifacts under failure-snapshots/.
 * Imports: `import { test, expect } from '../fixtures/base.fixture.js'`
 */
export const test = base.extend({
  _failureArtifacts: [
    async ({ page }, use, testInfo) => {
      await use();

      if (testInfo.status !== 'failed' && testInfo.status !== 'timedOut') {
        return;
      }

      const errorText = formatErrors(testInfo);
      const slug = safeSegment(testInfo.title) || 'test';
      const dirName = `${Date.now()}-retry${testInfo.retry}-${slug}`;
      const dir = path.join(process.cwd(), 'failure-snapshots', dirName);

      await fs.mkdir(dir, { recursive: true });
      await fs.writeFile(path.join(dir, 'error-message.txt'), errorText, 'utf8');

      try {
        await page.screenshot({ path: path.join(dir, 'failure-page.png'), fullPage: true });
      } catch {
        /* Page may already be closed. */
      }

      try {
        await page
          .evaluate((msg) => {
            const existing = document.querySelector('[data-playwright-failure-banner]');
            existing?.remove();
            const d = document.createElement('div');
            d.dataset.playwrightFailureBanner = '1';
            d.textContent = `Playwright failure\n${msg}`;
            d.style.cssText = [
              'position:fixed',
              'top:0',
              'left:0',
              'right:0',
              'max-height:40vh',
              'overflow:auto',
              'background:#b91c1c',
              'color:#fff',
              'padding:16px',
              'z-index:2147483647',
              'font:13px/1.45 ui-monospace,Menlo,monospace',
              'white-space:pre-wrap',
              'word-break:break-word',
              'box-shadow:0 4px 12px rgba(0,0,0,.35)',
            ].join(';');
            (document.body ?? document.documentElement).appendChild(d);
          }, errorText)
          .catch(() => {});
        await page.waitForTimeout(150).catch(() => {});
        await page.screenshot({
          path: path.join(dir, 'failure-with-error-banner.png'),
          fullPage: true,
        });
      } catch {
        /* Page may already be closed before annotated shot. */
      }

      await testInfo.attach('failure-snapshots-folder.txt', {
        body: Buffer.from(dir, 'utf8'),
        contentType: 'text/plain',
      });
    },
    { auto: true },
  ],
});

export { expect };
