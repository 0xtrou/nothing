# Conviction: Cozy video kit, Game Kit moments and Spatial toys

_Slug: video-kit · Opened: 2026-12-11 · Owner confirmed: yes, 2026-12-11 ("oke, phân loại, đưa vào gamekit, spatial, và core components đi em"; "làm đi em")_

## Goal
- In the owner's words: "phân loại, đưa vào gamekit, spatial, và core components đi em". This followed "em có phải custom nhiều không? components đã đủ xài chưa", asked about the 10 s Remotion demo "Cozy FC – Combo Cup".
- Restated: everything the demo video had to hand-roll on top of `@0xtrou/cozy-ui` becomes part of the kit, in the right layer.
  - **Core** is done: PR Cozy-UI-Framework/cozy-ui#33, merged as `e0b00ca`. It added DisplayText, CozyFrame + useCozyTime, src/lib/timeline.ts, src/lib/palette.ts and Badge `reward`.
  - **Game Kit** (2D): game-moment components, namely speed lines, character portraits, manga cut-ins, combo counter, scoreboard, skill charge panel, victory banner and confetti.
  - **Spatial** (3D, R3F): toy characters with poses, props (tree, ball with trail, goal with bulging net) and a keyframed camera path.
- The proof: the demo video can be rebuilt from kit components instead of custom code.

## Why it matters
The owner is building "Cozy Studio": cozy-styled content generators (music, sound, art, games, video, publication) on one kit. A creator, human or agent, should be able to make a cozy video or game moment from kit parts. The demo showed that only about 5–10% of its code came from the kit. These building blocks close that gap. They are the first "building blocks" the owner asked to build before the apps.

## Taste and principles
- Cozy, toy-like, chunky: plastic face, solid wall, soft shadow, outline in the palette's outline colour, rounded Nunito at 900 for display text. Cute characters with big round heads, cheeks and simple eyes, like the demo's Pip, Momo, Biscuit and Boulder.
- Palette-aware everywhere: every colour comes from the `--cz-*` tokens or a palette role, so all five palettes work. Lantern (dark) must look right.
- Deterministic in video: inside a CozyFrame every piece is a pure function of time (`useCozyTime`), so the same frame always draws the same picture. Outside one, the same component animates live. The API convention is that `at` means the clock time a moment starts.
- Original characters, names and moves only. Nothing copied from a real comic or game.
- Small, consistent APIs, documented like the rest of the kit, with live demos plus a CozyFrame + Slider scrubbing demo for time-based pieces.

## Non-negotiables
- Repository rules (Cozy-UI-Framework/cozy-ui): CONTRIBUTING.md "Adding a component" and "Adding a Cozy Spatial component".
  - Spatial work also follows `src/spatial/PLAYBOOK.md`.
  - `tests/spatial-boundary.test.mjs`: a spatial component contains no colour literals, no three.js material, no canvas or gradient, and imports only react, three, fiber, `@/components/ui/*`, foundation modules and sibling components. Looks are decided in foundation modules.
  - No drei. No new dependencies.
- Tests run without node_modules (`tests/dependency-free.test.mjs`), so pure arithmetic lives in dependency-free `.ts` modules with unit tests.
- Generated files are never hand-edited. Regenerate them with `pnpm spatial:collect`, or with `WRITE_STATS_CATALOGUE=1 pnpm build` for `workers/site-stats/catalogue.json`.
- Gates, all of which must pass: `pnpm typecheck`, `pnpm test`, `pnpm contrast`, `WRITE_STATS_CATALOGUE=1 pnpm build`, `pnpm build:package`. Husky hooks stay on: never use `--no-verify`.
- Commits in cozy-ui: author and committer `trou <109982124+0xtrou@users.noreply.github.com>`, `-c commit.gpgsign=false`, no Claude co-author trailers. Conventional Commit subjects.
- PRs follow `.github/pull_request_template.md` and pass `pnpm check-pr`. New components need screenshots at 390 and 1280 px, in a light palette and in Lantern. Screenshots can be hosted from the public repo 0xtrou/nothing.
- Prefers-reduced-motion: when running live, show the end state with no movement.
- Merging, deploying docs or the stats Worker, and npm releases wait for the owner's yes.

## Done means
- [ ] Game Kit PR open on Cozy-UI-Framework/cozy-ui with the moments components, docs pages, examples, registry items and tests. All gates and CI green.
- [ ] Spatial PR open with SpatialToy, the props and the camera path, plus docs pages, demos and tests. Boundary test green, all gates and CI green.
- [ ] Every new docs page screenshotted at 390 and 1280 px in village and lantern. Opus has looked at each one: nothing cropped, illegible or ugly, and the toys are cute.
- [ ] The demo video in `0xtrou/nothing/videos/cozy-combo` is rebuilt on the kit components (from the PR branches or a local link). It renders in 16:9 and 9:16 and looks at least as good as the hand-rolled version.

## Out of scope
- An npm release (waits for the owner).
- Deploying the docs or the stats Worker (waits for the owner).
- A sound or music layer in the kit (`synth.mjs`). This is a candidate for a later "Cozy Sound" block.
- The longer full video.

## Open questions
- None blocking. Sound/music packaging comes later.

## Decisions
- 2026-12-11: Classification confirmed by the owner. Core is merged as #33.
- 2026-12-11: The owner set the standing workflow (Opus conviction, Sonnet architect, Haiku implementers) and said "làm đi em".
- 2026-12-11 (Opus): Game Kit and Spatial get separate PRs. Both branch from `main` (`e0b00ca`), so neither waits on the other. Generated files (README counts, `public/r`, `catalogue.json`) may conflict between the two PRs; whichever merges second regenerates them.
- 2026-12-11 (Opus): The workflow files stay out of the PR commits (`.git/info/exclude`) and are mirrored to 0xtrou/nothing so they survive the container.

## Outcome
_(to fill in)_
