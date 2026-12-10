// @ts-check
import { defineConfig } from 'astro/config';

// Static output: `npm run build` writes plain files to dist/,
// which works on Vercel, Netlify or Cloudflare Pages without an adapter.
export default defineConfig({
  output: 'static',
  devToolbar: { enabled: false },
});
