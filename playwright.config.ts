import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: 'list',
  timeout: 30_000,
  use: { baseURL: 'http://127.0.0.1:4175', serviceWorkers: 'allow', trace: 'off' },
  projects: [{ name: 'edge', use: { ...devices['Desktop Edge'], channel: 'msedge' } }],
  webServer: {
    command: `${process.platform === 'win32' ? 'npm.cmd' : 'npm'} run preview -- --outDir dist-e2e --port 4175 --strictPort`,
    url: 'http://127.0.0.1:4175',
    reuseExistingServer: false,
  },
});
