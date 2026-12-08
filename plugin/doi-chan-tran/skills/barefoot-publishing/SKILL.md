---
name: barefoot-publishing
description: The end-to-end publishing loop for "Đôi chân trần" (Barefoot) — which skill to load for what, writing in batches (VI then EN), building, verifying, the one-command commit → PR → merge → deploy → live check, the READMEs, and how to brief a fresh reviewer. Use whenever a change to the book or its site is ready to ship, or when planning a multi-chapter rewrite.
---

# Barefoot · Publishing

## 1. The skills

| Need | Skill |
|---|---|
| How a sentence should sound, chapter frame, poems, recitations | **barefoot-voice** (+ `references/learning-voices.md`) |
| Plot, cast, twists, route, dates, continuity, chapter map | **barefoot-story** (+ `references/chapters.md`) |
| Plates, washes, cover; regenerating images | **barefoot-illustration** |
| The reader site: layout, effects, navigation, PWA | **barefoot-reader** |
| Shipping it | this skill |

Load voice + story before touching any prose. The author writes in Vietnamese and talks in Vietnamese; report back in Vietnamese.

## 2. Working in batches

1. Agree the batch (which chapters, which canon changes). Canon changes go into barefoot-story in the same commit.
2. Read each chapter fully, then chapter II, then write. **Write the prose yourself**; never hand sentences to a sub-agent.
3. Vietnamese first. Then English, rewritten from the new Vietnamese in the same voice (not word-for-word).
4. If a chapter moves, rename files in both editions, update `ARCS`, rotate image ids, update both READMEs' scroll lists.
5. If a scene changes, fix its plate prompt and regenerate plate + both washes (barefoot-illustration).
6. Self-check (barefoot-voice §self-check), then grep the batch for banned words: bare "thương" (use "yêu thương"), "bạn" for the traveller, old jargon, explanations of letting go.
7. `node tools/build-reader.mjs`.

## 3. Ship in one command

Push only to the working branch; merge to `main` only through a PR via `gh api` (REST). Deploy from the merged `main`. Needs `VERCEL_API_KEY` (never print it).

```bash
cd /home/user/nothing && set -e && node tools/build-reader.mjs >/dev/null \
 && git add -A book deploy/public tools index.html plugin .claude/skills README.md README-vi.md \
 && git commit -qm "<what changed>" \
 && git push -q origin <branch> \
 && N=$(gh api repos/0xtrou/nothing/pulls -f title="<title>" -f head=<branch> -f base=main -f body="<summary>" --jq .number) \
 && gh api -X PUT repos/0xtrou/nothing/pulls/$N/merge -f merge_method=merge --jq .merged \
 && git fetch -q origin main && git checkout -q --detach origin/main \
 && node scripts/deploy.mjs > deploy.log 2>&1 \
 && node scripts/deploy.mjs check 2>&1 | tail -1 \
 && git checkout -q <branch> && git merge -q --ff-only origin/main && git push -q origin <branch>
```

Commit messages and PR bodies end with the attribution lines the session gives. The deploy is good when `check` ends with "live state matches". Then open https://publication.solo.engineer/book/barefoot/ (or fetch it) and confirm the new text is there.

`deploy/production.json` lists everything the deploy owns (Vercel project `the-voids-archive`, output `deploy/public`, DNS). Deploys are manual; the Git link is disconnected on purpose.

## 4. Fresh review

After a large rewrite, spawn one reviewer on a strong model that has **not** seen the work. Brief it to:

- read the whole book end to end in order, VI then spot-check EN, as a reader would;
- report: (A) reader impressions and continuity breaks, (B) a table of every named character — what they want, what changes, where their thread pays off or is dropped, (C) canon from barefoot-story: done / partial / missing, (D) voice rules from barefoot-voice broken, with quotes, (E) factual and cultural accuracy, (F) a ranked top-15 fix list;
- write the report to a scratch file and change nothing.

Relay the findings to the author in Vietnamese and propose fixes; ask before large changes.

## 5. Always

- Never print secrets. Keep the author's personal details out of anything external.
- Phong and all private characters stay fictional; no real martyr's name; do not write "Quốc giỗ".
- Learn from other writers' voices, never copy their text (barefoot-voice references).
- Everything committed and pushed before ending a session.
