# AGENTS.md

Instructions for agents working in this repository.

## What this is

A personal site for Max Riabov: four work areas, an about page, and a
homepage that links to them. Astro, static output, no database, no API, no auth.
Prose is the product; almost no JavaScript ships to the browser.

## Stack and commands

- Astro 7 with the MDX integration, pnpm, TypeScript strict.
- `pnpm dev` for a local preview, `pnpm build` for `dist/`, `pnpm preview` to
  serve the build.
- `pnpm-workspace.yaml` carries `allowBuilds` for esbuild and sharp because pnpm
  11 refuses postinstall scripts otherwise. Do not remove it.
- `sharp` is a direct devDependency because `astro:assets` needs it to process
  images. It is not optional: without it in `package.json`, `pnpm build` fails
  with `MissingSharp` and no image is ever optimized.
- Deployment: Cloudflare Pages, project `personal-website`, Git-integrated with
  `MRiabov/personal-website`. A push to `main` builds and deploys to
  https://maxriabov.com; other branches and pull requests get preview URLs.
  There is no CI file: the whole pipeline is the Pages Git integration, so the
  build settings (framework Astro, `pnpm run build`, output `dist`, root `/`)
  live in the dashboard and cannot be changed from the repo.
- No build environment variables are configured, and none should be needed. The
  Pages image reads `.nvmrc` and `packageManager` from the repo and logs
  `nodejs@22.23.4, pnpm@11.24.0`; that is what keeps the hosted build identical
  to a local one.
- `site` in `astro.config.mjs` is `https://maxriabov.com` and drives the
  canonical tag on every page. Both the apex and `www` are attached to the
  Pages project and neither redirects to the other, so the canonical tag is what
  keeps them from competing; if a host redirect is ever added, the canonical
  stays correct as written.
- DNS: the domain is registered at Porkbun, but its nameservers are
  `dora`/`kyrie.ns.cloudflare.com`, so the `maxriabov.com` zone in Cloudflare is
  authoritative. The apex is a proxied `CNAME` to
  `personal-website-c4t.pages.dev` (Cloudflare flattens it; an apex cannot be a
  real CNAME), with the same record on `www`. Certificates are Google Trust
  Services and issue on their own once those records resolve.
- Do not delete the zone's `MX` and SPF `TXT` records. They point at
  `fwd1/fwd2.porkbun.com` and belong to Porkbun email forwarding, not to the
  site. When the domain joined Cloudflare, the zone imported Porkbun's parking
  records — three `A` records at the apex and `www`/`*` `CNAME`s to
  `uixie.porkbun.com` — and served the parking page with a 302 until those were
  replaced. If the site ever starts redirecting to `*.l.ink` or `porkbun.com`
  again, that import is the thing to look for.
- Local `dig` on this machine is unreliable (port 53 is intercepted and returns
  stale answers). Check DNS over HTTPS instead:
  `curl 'https://dns.google/resolve?name=maxriabov.com&type=A'`.
- The build runs on Cloudflare's image, so versions are pinned in the repo, not
  in a dashboard field: `.nvmrc` (22, Astro 7 needs >= 22.23.4) and
  `packageManager` in `package.json` (pnpm 11, the first version to understand
  `allowBuilds`; an older pnpm silently skips sharp's postinstall and the build
  dies on `MissingSharp`).

## Content model

- Every page is an MDX entry in `src/content/pages/`, one per route. The schema
  is in `src/content.config.ts`.
- Frontmatter fields: `title`, `nav`, `eyebrow`, `summary` (homepage card
  copy), `order` (nav and card position), `kind`, and optional `description`,
  `cover`, `coverAlt`, `avatar`, `avatarAlt`, `greeting`.
- There is no `lede` field. The first paragraph of a body is the lede and gets
  the larger serif treatment; `description` is meta-only and never rendered.
  Keep prose in the body rather than spreading it across frontmatter.
- Page structure is headings inside the MDX file; the layout adds the eyebrow,
  h1, lede and footer. Do not hardcode page copy in `.astro` files.
- Screenshots, charts and figures live in `src/assets/images/` (grouped per
  page) and are imported, not referenced by URL, so Astro resizes and converts
  them at build time. Place them with `Figure.astro` for a single image or
  `FigurePair.astro` for two side by side, ideally with a caption describing
  what the reader is looking at and why it matters.
- Both figure components wrap the image in a link to the original file, and
  `[...slug].astro` intercepts the click into a full-screen `<dialog>`, which is
  how dense UI is read without leaving the page. With JavaScript off the link
  still opens the image on its own, so a new figure needs no extra wiring. Do
  not add a second copy of that viewer.
- `public/images/` is only for files that must be served byte-for-byte: the
  cover SVGs and the pre-sized `portrait.webp`. Anything there skips image
  optimization entirely, so do not put screenshots in it.
- A bare Markdown `![](relative.png)` also works and is optimized the same way:
  `image.layout` in `astro.config.mjs` applies to Markdown images too. Dropping
  a screenshot next to the `.mdx` and referencing it relatively is fine; prefer
  `src/assets/images/` so it has a meaningful name and is not mixed with prose.
- `src/components/CoverCard.astro` renders the homepage grid from frontmatter.
  A cover is a pair of drawings, `cover-*.svg` and `cover-*-light.svg`, and the
  schema refuses `cover` without `coverLight`, so a light-mode visitor never
  sees an ink plate on paper. The pairs are drawn, not filtered: the plates are
  charts, so the paper version needs a paper ground and the deeper accent. The
  light file is the dark one with its palette swapped, and the swap is
  one-for-one — plate `#1b1a19`→`#ece7dd`, minor grid `#262524`→`#ded5c4`,
  major grid `#33302d`→`#d5cbb8`, dashed rules `#2b2927`→`#d2c8b6`, outline
  `#3a3835`→`#c8bdab`, axis `#4a4744`→`#9a9082`, bars `#55504b`/`#57524d`→
  `#ada392`, edges `#56514c`→`#857c6e`, points `#5a5550`→`#9c9284`, baseline
  `#6b6660`→`#867d70`, node strokes `#6f6a65`→`#8a8173`, ink
  `#e9e6e2`→`#332e28`, accent `#e8a087`→`#a84a22`. Edit the pair together.
- The favicon set is `public/favicon.ico` (16/32/48, PNG-embedded),
  `public/favicon-32.png` and `public/apple-touch-icon.png`, linked from
  `Page.astro`. All three are crops of `portrait.webp`, tightened 1.18x so the
  face fills the tile at 16px; regenerate them together if the portrait changes,
  since a looser crop reads as a grey smudge in a tab strip.

## Writing rules

- **The prose is Max's.** Do not write site copy, headlines, or case study
  paragraphs unless explicitly asked for that text. Scaffolding, structure,
  headings, and placeholders are fine.
- Claims must be defensible and are governed by
  `~/Work/resume/list-of-projects.md`, which is the source of truth for what is
  measured, what is a ballpark, and what must not be said.
- Never introduce these: the retired `$400K` / `$160K` advertising figures, the
  `3x faster audits` claim, or `4x ROAS`. The client work is never "validated",
  never described as mock fixtures, and never identifies the client.
- One number per page at most, and only when it supports a sentence rather than
  standing in for one. A metric that needs a paragraph of method to be honest
  belongs in the paragraph, not in the headline.
- Private company work is described by name and role, with no internal
  architecture beyond what the public claim needs.
- Dates: Nyle AI April-October 2026, RunAudit two stints (build, then a one
  month redesign contract), freelance November 2026, MSc at NCI to February
  2027. Avoid a "currently at" framing that a new engagement would falsify.

## Design constraints

- Tokens live at the top of `src/styles/global.css`. Warm surfaces,
  `#e8a087` as the accent, IBM Plex Sans at weight 300 for body, IBM Plex
  Serif italic for the lede and quotes, IBM Plex Mono uppercase for labels.
- Two palettes carry that language: warm ink is the default, warm paper
  (`#f5f2ec`) arrives through `@media (prefers-color-scheme: light)`. The site
  follows the OS setting and ships no toggle on purpose — a switch costs
  JavaScript plus a stored class that has to land before first paint, and a
  static site should not flash the wrong theme to earn one. Do not add a
  light/dark switcher without deciding that cost out loud.
- The token ladder is identical in both palettes and its ratios are matched, so
  nothing re-tunes per theme: headings ~13:1, body ~9:1, secondary labels ~6:1,
  captions ~4.5:1, hairlines ~1.9:1. Components must read from tokens and never
  hardcode a colour; a hardcoded `#1b1a19` is invisible in one of the two.
- `--accent` is not the same hue in both. `#e8a087` is luminous enough to sit on
  ink at 7.4:1 but drops to 1.9:1 on paper, where link text must clear 4.5:1,
  so light mode uses the deeper terracotta `#a84a22` (5.1:1). Hover
  (`--accent-hover`) moves away from the surface: brighter on ink, deeper on
  paper.
- The two surface colours appear twice: as tokens and in the `theme-color` and
  `color-scheme` meta tags in `Page.astro`, because the browser paints the
  address bar before any CSS is parsed. Change both together.
- Hairline rules and borders instead of cards, shadows or rounded corners. Two
  accent uses on one screen is a bug.
- No gradients, glows, emoji headings, scroll animations, or illustration that
  is not a screenshot, chart, or deliberately engineered figure.
- Do not add a UI framework or a component library for six static pages.

## Workflow

**All work happens on `main` in the primary checkout.** This repository is an
explicit exception to the global worktree rule, the same way `~/Work/resume` is:
it is a single-author site with no CI, no deployment gate and no concurrent
work, so a branch plus a worktree costs more than it protects.

- Commit directly on `main`, locally, after each self-contained step.
- Still never push and never open a PR unless asked for in that conversation.
- Commit as the bot identity so model-written work stays filterable:
  `git -c user.name="agent" -c user.email="agent@local" commit ...`.
- If a change is genuinely risky or experimental, ask before inventing a branch
  convention; do not quietly reintroduce worktrees here.

## Checks before committing

    pnpm build

Nothing else gates the site yet. If a change touches the layout or a colour
token, check the homepage and one area page at 1440px and 390px, once with the
OS in light and once in dark (DevTools: Rendering → Emulate CSS
`prefers-color-scheme`).
