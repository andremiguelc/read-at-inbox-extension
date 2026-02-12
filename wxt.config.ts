import { defineConfig } from 'wxt';

export default defineConfig({
  manifest: {
    name: 'Read at Inbox',
    version: '1.0.0',
    description: 'Send articles to your email for distraction-free reading.',
    permissions: ['activeTab', 'storage', 'scripting'],
    host_permissions: ['https://api.resend.com/*'],
  },
  dev: {
    server: {
      port: 3100,
    },
  },
});
