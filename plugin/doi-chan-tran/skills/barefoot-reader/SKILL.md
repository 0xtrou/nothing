---
name: barefoot-reader
description: The web reader of "Đôi chân trần" (Barefoot) at publication.solo.engineer/book/barefoot/ — how tools/build-reader.mjs turns the markdown chapters into one static page, chapter ordering and scrolls, front matter, themes and typography, the fixed ink-wash effect, the cover page-curl, table of contents and per-chapter URLs, highlights/notes/share cards, PWA and service worker, VI/EN strings and analytics. Use when changing presentation, layout, effects, navigation or any reader behaviour.
---

# Barefoot · Reader

One generator, no framework: `node tools/build-reader.mjs` reads the book and writes

- `deploy/public/book/barefoot/index.html` (the whole reader, data inlined as JSON),
- `deploy/public/book/barefoot/sw.js` and `manifest.webmanifest`,
- the repo-root `index.html` (same page, for local preview; commit it too).

Run it after any change to chapters, plates.json or the generator. Never edit the generated files by hand.

## 1. Content in

- Editions: `book/chapters/` (EN) and `book/chapters-vi/` (VI), plus front matter and the field notes (`NOTES = ['field-note', 'field-note-galaxy']`). Both editions must have the same chapter count and order.
- **Order = sorted filenames.** The Nth file is chapter N and gets id `ch-N`; the roman numeral shown comes from its `# Chương X:` / `# Chapter X:` line. Rename files (`NN-slug.md`) to reorder, then rotate images (barefoot-illustration §3).
- **Scrolls** come from `ARCS` (currently `1–3, 4–6, 7–12, 13–19, 20–23`) and `ARC_META` (names and the question of each scroll, VI and EN). The `*Cuộn… / *Scroll…*` line inside a chapter is stripped by the build, so ARCS is the single source.
- Markdown subset handled by `md2html`: headings, paragraphs, `>` quotes (the three-line poems), `*italic*`, `**bold**`, `---`, `·` separators, simple tables. Keep chapters inside it.
- Reading time: `WPM = 230`.
- The build fails if a plate or wash for any `ch-N` is missing — that is intended.

## 2. Presentation

- Themes `light`, `sepia`, `dark` (`data-theme` on `<html>`), serif/sans toggle, font size 14–28 px, saved locally.
- Typography: serif body, generous line height, narrow measure; poems as indented italic blocks; Hư Không's entrances after `·`.
- **Plate** at the head of each chapter with its caption from plates.json (`en`/`vi`).
- **Wash**: the chapter's watermark sits fixed behind the text. Landscape on wide screens, portrait (`-p-`) on tall ones. Opacity follows scroll position (`washLevel`): strongest at the chapter head, fading as you read, so the text always wins. Light themes use `mix-blend-mode: multiply`; dark inverts the image and uses `screen`.
- **Cover**: `cover.webp`, opened with a page-curl peel (`makeCurl`, `runCurl`). Every animation respects `prefers-reduced-motion` (no curl, no fades).
- Progress bar at the top; chapter footer with next/previous.

## 3. Navigation

- Table of contents drawer grouped by scroll, with search over titles and text.
- Each chapter has its own URL; moving between chapters uses `history.pushState`, scroll position uses `replaceState`. Deep links must open the right chapter in either language.
- Keyboard (arrows), swipe and wheel at chapter edges move between chapters.
- VI/EN switch keeps the current chapter.

## 4. Reader tools

- Select text to highlight, quote, add a note, or make a **share card** (an image of the quote over the chapter's ink wash). Stored in `localStorage` under `voids-archive-v2`; reading progress under `publication:progress:nothingness`.
- No account, no server state.

## 5. Platform

- PWA: manifest, icons (`deploy/public/book/barefoot/icons/`, built by `tools/build-icons.py`, `tools/render-icons.mjs`), `sw.js` versioned by a hash of the page; precaches the page, cover and icons, caches fonts and images on use. A new build means a new version and old caches are dropped.
- `BASE = '/book/barefoot/'`, `ORIGIN = 'https://publication.solo.engineer'`; all asset URLs are relative to BASE.
- Analytics: PostHog page and chapter events only; no text content is sent.
- UI strings live in `STR` (en, vi). Add every new string to both.

## 6. Checks after a change

- `node tools/build-reader.mjs` exits 0.
- Open the built page with Playwright at a phone size and a desktop size, both languages, light and dark: cover curl, a chapter with plate and wash, TOC, a deep link, a highlight. Screenshot once at deviceScaleFactor 1 and look at it.
- No console errors.
