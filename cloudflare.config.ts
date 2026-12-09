import { defineConfig } from 'cf/config';

export default defineConfig({
  accountId: 'efd2692f14158521743e17fb17d10d03',
  worker: {
    name: 'containeroo-ch',
    compatibilityDate: '2026-07-21',
    previewUrls: true,
    assets: {
      notFoundHandling: '404-page',
    },
  },
});
