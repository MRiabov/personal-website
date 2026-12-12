import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';

// TODO: set `site` once the domain is chosen, it is required for sitemap and OG URLs.
export default defineConfig({
  integrations: [mdx()],
});
