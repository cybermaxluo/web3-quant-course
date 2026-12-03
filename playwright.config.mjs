import { defineConfig } from '@playwright/test'
export default defineConfig({
  testDir: './tests/browser',
  timeout: 30_000,
  workers: 2,
  fullyParallel: true,
  retries: 0,
  use: { baseURL: 'http://127.0.0.1:4184/web3-quant-course/', browserName: 'chromium', trace: 'retain-on-failure' },
  webServer: { command: 'npm run preview -- --port 4184', url: 'http://127.0.0.1:4184/web3-quant-course/', reuseExistingServer: !process.env.CI, timeout: 30_000 },
  reporter: [['list']]
})
