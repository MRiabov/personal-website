# personal-website

Source for the personal site: four work areas plus about, built with Astro and
deployed as static files.

## Content

All prose lives in `src/content/pages/`:

| File | Route |
|---|---|
| `home.mdx` | `/` |
| `ml.mdx` | `/ml` |
| `llm.mdx` | `/llm` |
| `product.mdx` | `/product` |
| `research.mdx` | `/research` |
| `about.mdx` | `/about` |

Frontmatter carries only what the layout needs: `title`, `nav`, `eyebrow`,
`summary` (homepage card copy), `order` (nav position and card order), `kind`,
and optionally `description`, `cover`, `coverAlt`, `avatar`, `avatarAlt` and
`greeting`.

Prose lives in one place. A page's opening line is simply its first paragraph;
there is no separate lede field. `description` exists for the meta tag and is
never rendered.

Screenshots and charts go in `src/assets/images/` and are placed with the
`Figure` component, which imports the image so Astro can resize and convert it
at build time:

```mdx
import Figure from '../../components/Figure.astro';
import example from '../../assets/images/area/example.png';

<Figure src={example} alt="..." caption="..." />
```

Two images that belong together use `FigurePair.astro` with `items={[{ src, alt
}, { src, alt }]}`; they sit side by side and stack on a phone.

Images in `public/images/` are copied verbatim and never optimized, which is
correct only for the cover SVGs and the pre-sized `portrait.webp`.

Cover art for the homepage cards is set per area in frontmatter. The four
`cover-*.svg` files are engineered placeholders and should be replaced by
screenshots of the actual work.

## Development

    pnpm install
    pnpm dev

## Build

    pnpm build

Output is static in `dist/`.

## Deploy

Production is a Cloudflare Pages project (`personal-website`) connected to this
repository. Pushing to `main` builds and deploys automatically to
<https://personal-website-c4t.pages.dev>; pushing any other branch, or opening a
pull request, produces a preview URL instead. There is no workflow file and no
token in the repository — Cloudflare runs `pnpm run build` and serves `dist/`.

Node and pnpm versions come from `.nvmrc` and `packageManager`, which the Pages
build image reads directly. Do not replace them with dashboard variables.

## Design reference

The visual system is derived from <https://truth-and-beauty.net> by Moritz
Stefaner: warm dark surfaces, a single warm accent, light grotesk body text,
serif italic for the lede and pull quotes, uppercase monospaced labels, and a
2x2 grid of 16:9 covers on the homepage. No assets or code were copied; only the
typographic and layout decisions.

Type is the IBM Plex superfamily (OFL) standing in for Atlas Grotesk and Atlas
Typewriter, which are commercial. Tokens live at the top of
`src/styles/global.css`.
