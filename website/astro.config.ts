import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// GitHub Pages serves the site at this address, which the repository's Pages settings name too. The old one,
// monkilabs.github.io/sengu, redirects here.
export default defineConfig({
  site: 'https://sengu.monkilabs.dev',
  trailingSlash: 'always',
  integrations: [sitemap()],
  devToolbar: { enabled: false },
  // The texts and the logo lie outside of this folder.
  vite: { server: { fs: { allow: ['..'] } } },
});
