import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// GitHub Pages serves the site under the repository's name. With a domain of its own, set site to it, drop base,
// and add public/CNAME.
export default defineConfig({
  site: 'https://monkilabs.github.io',
  base: '/sengu',
  trailingSlash: 'always',
  integrations: [sitemap()],
  devToolbar: { enabled: false },
  // The texts and the logo lie outside of this folder.
  vite: { server: { fs: { allow: ['..'] } } },
});
