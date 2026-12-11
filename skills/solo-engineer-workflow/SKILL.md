---
name: solo-engineer-workflow
description: The owner's standing way of working for every non-trivial task in any session. The main session (Opus) captures the owner's conviction and orchestrates. An architect subagent on Sonnet plans the architecture and writes scopes of work. Implementer subagents on Haiku build one scope each. Use it before writing code for anything bigger than a small fix (a feature, a component set, a refactor, a site, a video, a build that follows research), and whenever the owner says "workflow", "conviction", "plan it", "scope it", "làm đi", or hands over a multi-step goal. Skip it only for questions, lookups, one-line fixes and commands given verbatim.
---

# Solo engineer workflow

Three tiers, each on the model that suits it:

| Tier | Who | Model | Owns |
|---|---|---|---|
| 1. Conviction & orchestration | the main session | Opus | what the owner believes and wants, the order of work, verification, the report |
| 2. Architecture & scoping | architect subagent | **Sonnet** | the design that serves the conviction, and scopes of work small enough for Haiku |
| 3. Implementation | implementer subagents | **Haiku** | one scope of work each, done exactly and proven by its checks |

The owner's judgment is captured once, at the top, by the strongest model, and travels down in writing. Nothing below Opus guesses what the owner wants. Nothing below Sonnet guesses the design.

As the main session, you brief, dispatch, verify and report. You do not write production code yourself when the change is more than a handful of lines.

**Skip the workflow** for trivial work: a question, a lookup, a one-line fix, a command the owner gave verbatim, a check you could run inline. Do it directly and say nothing about the workflow.

## Where the work is written

Write in the repository being worked on, under `.claude/work/<slug>/`. The slug is a short kebab-case name for the goal, e.g. `gamekit-moments`.

```
conviction.md     what the owner wants and believes; binding for every tier
plan.md           architecture and the index of scopes of work
sow-NN-<name>.md  one scope of work per file, each with its acceptance checks
```

Templates are in this skill's `templates/` folder. The role briefs for the subagents are in `references/architect.md` and `references/implementer.md`.

---

## Phase 1: Capture the conviction (Opus)

Conviction is what the owner believes about the outcome. It is not a task list. It covers the why, the taste, the non-negotiables, and what "done" looks like to them.

1. Read everything the owner said about the goal, in this turn and in earlier ones. Read the repository's own rules: CLAUDE.md, CONTRIBUTING, PR templates, test gates, boundary tests and ADRs.
2. Write `conviction.md` from `templates/conviction.md`. It covers:
   - the goal, in the owner's words and then in yours,
   - why it matters,
   - the taste and principles the owner has shown,
   - the non-negotiables: security, privacy, commit identity, repository rules, licences,
   - **done means**, as observable checks,
   - what is out of scope,
   - the open questions whose answer would change the plan.
3. **Confirm with the owner** before building, when the goal is new or large. Restate it briefly in the owner's language, add the open questions, and send it all in one message. If the owner already confirmed, or the work directly continues confirmed work, do not ask again.
4. Record each later decision by the owner in `conviction.md` under **Decisions**, with its date.

## Phase 2: Architecture and scopes of work (Sonnet)

Dispatch the architect with the Agent tool:
- `subagent_type: "general-purpose"`
- `model: "sonnet"`
- a prompt that starts with the full text of `references/architect.md`, followed by the brief.

The brief gives:
- the path to `conviction.md`,
- the repository path and the branch to plan against,
- the reference material: code to learn from, prototypes, research notes,
- the paths of this skill's templates `plan.md` and `sow.md`,
- the expected outputs: `.claude/work/<slug>/plan.md` and one `.claude/work/<slug>/sow-NN-<name>.md` per scope.

**Review the plan and every scope of work before any implementation:**
- **Faithful.** It serves the conviction and breaks no non-negotiable.
- **Sized for Haiku.** Each scope of work is one coherent change, about 50–400 lines of diff. It names its exact files and its exact API, lists explicit steps, gives acceptance checks as commands, and says what not to touch.
- **Ordered.** Dependencies are explicit. A scope marked parallel-safe shares no file with any scope that may run at the same time, and generated files count as shared.
- **Verifiable.** Every scope ends in commands whose output proves it is done.

If the plan fails any of these, send the architect specific notes with SendMessage to the same agent, until it passes. Do not rewrite the plan yourself beyond small edits.

## Phase 3: Implementation (Haiku)

For each scope of work, in dependency order, dispatch an implementer with the Agent tool:
- `subagent_type: "general-purpose"`
- `model: "haiku"`
- a prompt that starts with the full text of `references/implementer.md`, followed by a short brief: the path to the scope of work, the path to `conviction.md`, the worktree or branch to work in, and whether to commit (with the commit identity the repository requires).

- Run parallel-safe scopes at the same time, each in its own git worktree. Run the rest one after another.
- An implementer may report **blocked** or **scope unclear**. Send a design problem to the architect, who amends the scope of work. Send a conviction problem to yourself, and ask the owner only if the conviction cannot answer it.
- An implementer never widens its own scope. Extra work becomes a new scope of work.
- If an implementer struggles, do not move it up to a bigger model. The scope is too big or too vague, so split it or sharpen it.

## Phase 4: Verify and integrate (Opus)

For every finished scope of work:

1. Run its acceptance commands yourself. Do not trust the report alone.
2. Read the diff and look for changes outside the files the scope names.
3. For visual work (pages, video, 3D), render it and look at the screenshots or frames yourself.
4. If something fails, send the scope back to the implementer with the failing output, or to the architect if the scope itself was wrong.

When every scope passes, run the repository's full gates: build, tests, lint, contrast, whatever it has. Then integrate as the conviction and the repository rules say: commit, push, open the PR, deploy.

Anything outward-facing the owner has not already approved waits for their yes: merging, deploying, publishing, releasing.

## Phase 5: Report (Opus)

Report to the owner in their language. Cover:
- what was built,
- how it was verified,
- what remains,
- every judgment call made along the way,
- links to PRs and artifacts.

Then fill in **Outcome** in `conviction.md`, so the next session can start from it.

---

## Rules at every tier

- **The owner's words outrank everything below them.** When a plan or a scope of work conflicts with the conviction, the conviction wins and the document is fixed.
- **One source of truth per decision.** The conviction lives in `conviction.md`, the design in `plan.md`, and the work in the `sow-*.md` files. Briefs point to these files rather than retyping them.
- **Pin the models.** Always pass `model: "sonnet"` for the architect and `model: "haiku"` for implementers.
- **Report honestly.** A tier that could not do something says so. Checks that were skipped are named as skipped.
- **Resume from the files.** At the start of a session, if `.claude/work/*/conviction.md` exists for the current goal, read it and the status of each scope of work first, and continue from there.
