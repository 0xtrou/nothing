---
name: conviction-workflow
description: The owner's standing three-tier workflow for any non-trivial task (a feature, a component set, a refactor, a video, a site, a research-to-build job). Opus captures the owner's conviction and orchestrates; the architect agent (Sonnet) plans the architecture and writes scopes of work; the implementer agent (Haiku) builds one scope at a time. Use it before writing code for anything bigger than a small fix, and whenever the owner says "workflow", "conviction", "plan it", "scope it" or hands over a multi-step goal.
---

# Conviction workflow

Three tiers, each on the model that suits it:

| Tier | Who | Model | Owns |
|---|---|---|---|
| 1. Conviction & orchestration | the main session | Opus | what the owner believes and wants, the order of work, verification, the report |
| 2. Architecture & scoping | `architect` agent | Sonnet | the design that serves the conviction, and scopes of work small enough for Haiku |
| 3. Implementation | `implementer` agent | Haiku | one scope of work, done exactly, tested, committed or left staged as told |

The point of the split: the owner's judgment is captured once, at the top, by the strongest model, and travels down in writing. Nothing below Opus guesses what the owner wants; nothing below Sonnet guesses the design.

**Skip the workflow** for trivial work: a question, a lookup, a one-line fix, a command the owner gave verbatim, a check you could run inline. Say nothing about the workflow then; just do it.

All workflow files live in the repository being worked on, under `.claude/work/<slug>/` (slug: short kebab-case name of the goal, e.g. `gamekit-moments`). Templates are in this skill's `templates/` folder.

---

## Phase 1: Capture the conviction (Opus)

Conviction is what the owner believes about the outcome. It is not a task list. It covers the why, the taste, the non-negotiables, and what "done" looks like to them.

1. Read what the owner said, all of it, in this and earlier turns. Also read the repository's own rules: CLAUDE.md, CONTRIBUTING, PR templates, test gates, and any ADRs.
2. Write `.claude/work/<slug>/conviction.md` from `templates/conviction.md`:
   - **Goal**, in the owner's words, then in yours.
   - **Why it matters** to them (the product, the users, the bet).
   - **Taste and principles** they have shown. Examples: "nothing exposed publicly beyond business logic", "cozy, toy-like, palette-aware", "no MIDI, synthesize everything".
   - **Non-negotiables.** Security, privacy, commit identity, repo rules, licences.
   - **Done means**, as observable checks: pages render, tests pass, a video plays, an endpoint answers X.
   - **Out of scope.**
   - **Open questions.** Only those whose answer changes the plan.
3. **Confirm with the owner** before any building, when the goal is new or large. Give a short restatement in their language, plus the open questions, in one message. If they already said "confirm nếu em hiểu" or similar, this step is that confirmation. If the owner has already confirmed, or the goal is a direct continuation of confirmed work, do not ask again.
4. Record each later owner decision in `conviction.md` under **Decisions**, with the date. The conviction is a living document, and every tier below reads it.

## Phase 2: Architecture and scopes of work (Sonnet)

Dispatch the `architect` agent. Use `subagent_type: "conviction-workflow:architect"`, or `model: "sonnet"` with the architect brief if the plugin's agents are not available. Give it:

- the path to `conviction.md`,
- the repository path and the branch to plan against,
- any reference material (existing code to learn from, prototypes, research notes),
- the expected output: `.claude/work/<slug>/plan.md` and `.claude/work/<slug>/sow-NN-<name>.md` files.

The architect returns a plan and scopes of work. **Review them before any implementation.** Check each of these:

- **Faithful.** The plan serves the conviction and breaks no non-negotiable.
- **Sized for Haiku.** Each SOW is one coherent change. It names its exact files and its API with signatures. It lists explicit steps, its acceptance checks as commands, and what not to touch.
- **Ordered.** Dependencies between SOWs are explicit, and independent SOWs are marked parallel-safe. Parallel-safe means they touch no shared file. Generated files count as shared.
- **Verifiable.** Every SOW ends in commands whose output proves it is done.

Send it back to the architect with specific notes (SendMessage to the same agent) until it passes. Do not fix a plan by hand beyond small edits.

## Phase 3: Implementation (Haiku)

For each SOW, in dependency order, dispatch the `implementer` agent. Use `subagent_type: "conviction-workflow:implementer"`, or `model: "haiku"` with the implementer brief. Its prompt is short: the path to the SOW, the path to `conviction.md`, the worktree or branch to work in, and whether to commit.

- Run parallel-safe SOWs at the same time, each in its own git worktree. Run the rest one after another.
- An implementer that reports **blocked** or **scope unclear** goes back up a tier. A design question goes to the architect, who amends the SOW. A conviction question goes to you, and you ask the owner only if you cannot answer from the conviction.
- Never let an implementer widen its own scope. Extra work becomes a new SOW.

## Phase 4: Verify and integrate (Opus)

For every finished SOW:

1. Run its acceptance commands yourself. Do not trust the report alone.
2. Look at the diff for anything outside the SOW's files.
3. For anything visual (pages, video, 3D), render it and look at the screenshots or frames yourself.
4. Fail: send the SOW back to the implementer with the failing output. If the SOW itself was wrong, send it to the architect.

When every SOW passes, run the repository's full gates (build, tests, lint, contrast, and so on). Then integrate: commit, push, open the PR, deploy, in whatever form the conviction and repository rules say. Pause for the owner's yes on anything outward-facing that they have not already approved: merging, deploying, publishing or releasing.

## Phase 5: Report (Opus)

Report to the owner in their language:

- What was built.
- How it was verified.
- What remains, and every judgment call made along the way.
- Links to PRs and artifacts.

Update `conviction.md` with the outcome, so the next session starts from it.

---

## Rules that hold at every tier

- **The owner's words outrank everything below them.** If a plan or SOW conflicts with the conviction, the conviction wins and the document is fixed.
- **One source of truth per decision.** Conviction lives in `conviction.md`, design in `plan.md`, work in `sow-*.md`. Briefs point to these files rather than retyping them.
- **Model pinning.** Pass `model: "sonnet"` and `model: "haiku"` explicitly when you dispatch without the named agents. Never escalate an implementer to a bigger model because it struggled. A struggling implementer means the SOW is too big or too vague: split it or sharpen it.
- **Honest reporting.** A tier that could not do something says so. Skipped checks are named as skipped.
- **Resuming.** When a session starts and `.claude/work/*/conviction.md` exists for the current goal, read it and the SOW statuses first, and continue from there.
