# conviction-workflow

A three-tier way of working for every Claude session:

| Tier | Model | Role |
|---|---|---|
| Main session | Opus | Captures the owner's **conviction** (goal, why, taste, non-negotiables, what "done" means), orchestrates, verifies, reports |
| `architect` agent | Sonnet | Turns the conviction into an architecture plan and numbered **scopes of work** |
| `implementer` agent | Haiku | Implements exactly one scope of work and proves it with that scope's acceptance checks |

## What is inside

- `skills/conviction-workflow/`: the orchestration procedure (5 phases) and templates for `conviction.md`, `plan.md` and `sow.md`.
- `agents/architect.md` (pinned to Sonnet) and `agents/implementer.md` (pinned to Haiku).
- `hooks/`: a SessionStart hook that reminds every session to use the workflow for non-trivial work.

## Where the work is written

`.claude/work/<slug>/` in the repository being worked on:

```
conviction.md   # what the owner wants and believes: binding for every tier
plan.md         # the architecture and the SOW index
sow-01-*.md     # one scope of work per file, each with its acceptance checks
```

A later session resumes by reading these files.

## Install

In Claude Code (CLI, desktop or web):

```
/plugin marketplace add 0xtrou/nothing
/plugin install conviction-workflow@trou-workflows
```

To turn it on for every session in a repository, cloud sessions included, commit this to the repository's `.claude/settings.json`:

```json
{
  "extraKnownMarketplaces": {
    "trou-workflows": { "source": { "source": "github", "repo": "0xtrou/nothing" } }
  },
  "enabledPlugins": { "conviction-workflow@trou-workflows": true }
}
```

## Use

The workflow starts by itself for any non-trivial task (the hook and the skill's description cover this). You can also start it explicitly with `/conviction-workflow`.
