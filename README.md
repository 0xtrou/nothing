<div align="center">

<img src="deploy/public/book/barefoot/icons/icon-512.png" width="128" alt="Đôi chân trần: an ink-brush circle, open at the top, with two bare footprints walking up inside it">

# Đôi chân trần · Barefoot

*Bốn giờ sáng trên đỉnh núi · Four in the morning, on the mountain*

<br>

> *Four a.m. —*
> *a sea of clouds below,*
> *not yet named.*

</div>

---

A bilingual (Vietnamese and English) book about a journey. Someone who builds things alone switches off their laptop one late-spring night and climbs Yên Tử at midnight. From the summit the road runs through the old forests of the northwest, down the streams to the river and the sea, up the rice terraces, and back to the summit at dawn, and down. A voice walks the whole way: Nothingness (Hư Không), who says "I" and calls the traveller "you".

The book is written in an ink-wash (thủy mặc) register: short scenes, three-line poems, lots of white space. Its spiritual layer is for people: the Trúc Lâm school of Zen founded on Yên Tử by Trần Nhân Tông, and the Mothers of Vietnamese folk faith beside the Fathers. Companions appear here and there: meditators in grey-blue robes, a CTO who reads the Pali Canon, a coffee maker, a highland doctor.

[Read it](https://publication.solo.engineer/book/barefoot/). It installs as an app (Add to Home Screen / Install) and can be read offline. News: [@_solo_engineer on X](https://x.com/_solo_engineer).

## Five scrolls

| Scroll | Chapters | |
|---|---|---|
| **The Night Climb** · Đêm lên núi | I–III | The night watch, the sea of clouds at four, light from ridge to ridge |
| **Wind Over the Mountains** · Gió qua núi | IV–VI | The monk in the fog, the wind carries seeds, the bell of Hoa Yên |
| **The Old Forest** · Rừng già | VII–XII | The fallen tree, light under the canopy, the flock, the split trunk, three hearth stones, the stream |
| **River and Sea** · Sông và biển | XIII–XIX | The first wave, boat lights, the wave that knew the sea, the Bạch Đằng stakes, the rowing call, the cliff before the storm, the boat with no rope |
| **Back to Life** · Về lại đời | XX–XXIII | Terraces holding water, a stranger at the gate, letting go of a mother's finger, down the mountain |

**Appendix** — *Field Note on the Numbers* (the stone stairway through the clouds) and *Field Note on the Galaxy* (the Milky Way over the summit).

## Sources

- `book/chapters-vi/`, `book/chapters/`: the chapters; `book/README-vi.md`, `book/README.md`: front matter; `book/field-note*`: appendices.
- `plugin/doi-chan-tran/skills/` (linked into `.claude/skills/`): the working rules, in five skills: `barefoot-voice` (prose voice), `barefoot-story` (story bible, cast, route, chapter map), `barefoot-illustration` (plates and washes), `barefoot-reader` (the web reader) and `barefoot-publishing` (build, merge, deploy, review). `book/review/rewrite-plan.md` and `book/samples/v3/` are the history they came from.
- `tools/build-reader.mjs`: builds the reader into `deploy/public/book/barefoot/`.
- `tools/plates.json` + `tools/gen-plates.py`: the 26 ink-wash plates; `tools/gen-washes.py`: the 23 chapter washes, the same scenes as faint monochrome ink fixed behind the text (`deploy/public/book/barefoot/washes/`); `tools/art.json` + `tools/gen-art.py` + `tools/build-logo.py`: cover art, logo and icons. Images are generated through the solo.engineer image API (`SOLO_ENGINEER_API_URL`, `SOLO_ENGINEER_API_KEY`).

Written by a human, with an AI.

## Deploying

Production is the Vercel project `the-voids-archive` (team `team_8uJP6ydO0XIry6lzBuHU1VDg`), served at https://publication.solo.engineer/book/barefoot/ through the
`solo-publication` library project's rewrites (github.com/0xtrou/solo.engineer, `packages/publication/vercel.json`). The base path is `/book/barefoot`.
The library on that host reads the reader's progress record (`publication:progress:barefoot` in localStorage, same origin) for its
progress ring.

The book was renamed from Nothingness to Đôi chân trần / Barefoot, so https://publication.solo.engineer/book/nothingness/ 301s to
`/book/barefoot/`, except `/book/nothingness/sw.js`, a retired worker (`deploy/public/book/nothingness/sw.js`) that clears that path's cache and moves installed readers. The reader carries the old progress record over once.

The old address, https://opensource.solo.engineer/nothing/, 301s to the new one. Only `/nothing/sw.js` is still rewritten here:
`deploy/public/nothing/sw.js` is a retired worker that clears the old app's cache and moves installed readers to the new address.

Everything is declared in `deploy/production.json` (project settings, domains, env var names and where each value comes from,
the Cloudflare DNS the URL depends on, and what was retired). Deploys are by hand with the Vercel CLI; there is no CI and no Git
auto-deploy (the Git link is disconnected).

```bash
export VERCEL_API_KEY=...        # token for the owner's Vercel team
node scripts/deploy.mjs        # idempotent: ensures the project, settings, domains and env, then `vercel deploy --prod`
node scripts/deploy.mjs check  # read-only diff of live state against deploy/production.json (exit 1 on drift); run it after every deploy
```

Env var names: none (values are never committed; the manifest names the shell variable each one is set from).
Set `CLOUDFLARE_API_TOKEN` as well to include the DNS check. Retired on 2026-12-07: the Cloudflare Worker(s) and route(s) listed under
`retired` in the manifest. Do not recreate them.

The reader beacon (`/nothing/api/hit`, its D1 database and Worker) is gone; PostHog is the only analytics.
