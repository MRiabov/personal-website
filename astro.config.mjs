import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';

// TODO: set `site` once the domain is chosen, it is required for sitemap and OG URLs.
export default defineConfig({
  integrations: [mdx()],
  // Every local image is processed by sharp at build time and emitted as WebP with
  // a content hash. `constrained` caps each image at its own intrinsic width and emits
  // a srcset, so a phone downloads a small variant instead of the full screenshot.
  // It also applies to bare Markdown `![]()` images, which is what a pasted
  // screenshot becomes, so the paste workflow stays optimized without extra steps.
  image: {
    layout: 'constrained',
    responsiveStyles: true,
  },
});
