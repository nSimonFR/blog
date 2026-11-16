---
title: "Your repo is the onboarding doc for a new hire who starts every hour"
subtitle: "For a reader with no memory who never asks, a stale doc is a bug. So my docs get what my code gets."
description: "Agents believe every doc they read, so stale docs are bugs. How I write repos for them: Done-when checks, glossary, trigger index, ADRs, agent-written notes."
date: 2026-11-16
tags: [ai-agents, documentation, developer-experience]
---

Every hour or so, I onboard a new engineer. They've read more code than my whole team, they never ask a question, and when the session ends they forget everything. The next one starts just as sharp, with no idea what happened before lunch.

That's an agent session, and I run a lot of them, at my day job and on my personal infrastructure. So I judge a repo by one question: would that engineer get it right in their first hour, alone?

That question changes what a doc is. A human reads a doc as a hint, and asks someone when it smells wrong. An agent reads it as an instruction and acts on it. My docs have a runtime now, so they need what my code gets: a test, defined terms, deprecation records, bug reports from production, releases. Here is how I do that, from one README block up to a whole team.

## It started with a README block

In May I added a section called "AI Installation Prompt" to the READMEs of five of my public repos. An agent did the typing under my direction, so the commits are under my bot account. Seven repos carry it today, including gleaner (a quota-aware dispatcher for coding agents), tiny-llm-gate (a small OpenAI-compatible LLM gateway in Go) and amarre (a WebSocket harness for CLI coding agents).

It's one quote block you paste into an agent. Each one opens with a goal and a **Done when** check the agent can run, says what to read and how to build, and ends with one bold warning for the trap. gleaner's finish line, for instance, starts with `gleaner snapshot` printing non-empty utilization for `claude` or `codex`. Its warning says never to shell out to `claude` or `codex` to read quota, because that burns tokens against the very window you're measuring.

The "Done when" line does most of the work. Without it, "installed" means whatever the agent decides it means, and agents are optimists.

Three of the seven send the agent to a `SPEC.md` first. tiny-llm-gate's README says it plainly: where the two disagree, `SPEC.md` wins, because it was derived from the source.

Here's the generic version I start from:

```markdown
## AI Installation Prompt

> Install `mytool` on a Linux or macOS host. **Done when** `mytool doctor`
> exits 0 and every check prints `ok`.
>
> 1. Clone: `git clone https://github.com/you/mytool && cd mytool`
> 2. Read first, in this order: `SPEC.md` (it wins over this README where
>    they disagree), then `README.md`, then `cmd/mytool/main.go`.
> 3. Build, trying in order and stopping at the first that works:
>    `nix build`, then `go build -o ~/.local/bin/mytool ./cmd/mytool`.
>    Verify: `mytool --help` lists `doctor`.
> 4. Copy `examples/config.yaml` to `config.yaml`. Minimum: one `source:` entry.
> 5. Run `mytool doctor`.
>
> **Never commit `config.yaml`**: it holds tokens.
```

## The reader

Four traits, and each one sets a rule.

- Capable: it knows what a migration is and how Git works. Cut whatever the code already says.
- No memory: if it isn't in the repo or the context, it doesn't exist. If it matters, write it down.
- Literal: if a doc says a file lives somewhere, it goes there, even if the file left two months ago. A stale doc is a bug.
- Doesn't ask: a confused human pings a colleague on Slack; an agent picks the most likely meaning and keeps going. Write the answer before the question.

## AGENTS.md says what to do, CONTEXT.md says what things are

My personal infrastructure lives in a public repo, nic-os: NixOS and macOS configs, a home server, and the agents running on it. Its root has two files for agents. The glossary opens like this:

> The words this repo uses for its own concepts. `AGENTS.md` says what to *do*; this file says what things *are*. If a term here stops matching the code, fix one of the two.

`AGENTS.md` holds rules: how to author commits, where a new service goes, run the formatter before committing. `CONTEXT.md` is about a hundred lines of nouns. One term, one meaning.

When a word has a local meaning, an agent fills it with the global one. In my repo, a service is a registered unit that owns every fact about itself, from how its state gets backed up to its tile on the dashboard. An agent left to guess reads "a systemd service" and misses half of it. A capability is what a host can do (`isGraphical`, `has16KPages`) as opposed to what it's called, so modules branch on capabilities and never on host names.

My favourite entry is about notifications: three seams, picked by lifecycle. An `alert` fires and later clears, a `send` is a one-shot event, and `agent` chatter gets batched. It also says what happens if you mix them up: route a one-shot event through `alert` and the message stays stuck at "ongoing" forever. No agent infers that from a function signature.

## Index by symptom, not by title

At work I keep a private notes repo for my agents. One file loads into every session; about thirty deeper notes load only when needed. Near the top of the always-loaded file sits an index of those notes, with one rule written right above it: a row lists what you'd be looking at when you need the note, not the note's title.

A title is what the author had in mind. A trigger is what the reader is looking at when they need it: an error string, a command, a symptom. An agent staring at a stack trace matches on the stack trace. It won't guess that a note called "Release process" covers its problem.

Rows look like this (an invented example):

| Open | When you see |
| --- | --- |
| `notes/test-database.md` | `relation does not exist` in CI only · a test passes alone and fails in the suite · reset the test database |
| `notes/releases.md` | a merge that published nothing · `npm publish` returns 403 · how do I cut a hotfix? |

Rows grow, on purpose. Every time a session reaches a note through a different door, that door becomes a trigger; the busiest row in my work index now lists 62 of them. The index costs tokens in every session, while a note costs nothing until it's opened. So notes can be as long as they need to be, and the index must stay small. (It doesn't. More on that at the end.)

## A skill is a list of traps

The `AGENTS.md` in nic-os has a rule about code comments: a comment earns its place by recording what the code cannot say. I apply the same rule to skills and instruction files, only more strictly.

The agent can read your code, your `--help` output and your MCP tool schemas. Repeating them in a skill costs context every time the skill loads, and creates a second copy that will drift. What it can't read is what broke last Tuesday.

Two recent trims on the agent that runs on my home server, both done by agents under my direction:

- The train-price skill went from 44 lines to 17 ("shrink the trains skill to the traps"). The tool signatures, city naming and a message template went. What stayed: the agent must never claim to have booked anything, `price: null` means sold out and never free, and an `errors` field means one source is down, so quote the other one and name the missing one.
- The mail skill went from 53 lines to 23 ("cut to what the MCP doesn't say"). The line that justifies the whole file: one of my mail providers can't search message bodies, and instead of an error it returns an empty list. Without that line, an agent concludes, reasonably and wrongly, that the email doesn't exist.

I test every line by deleting it. Would a capable reader with the code and the tool schemas in front of them now get it wrong? If not, it stays deleted.

## Write ADRs for removals

Architecture Decision Records usually explain why we chose X. In nic-os they started as a record of why things are gone.

That repo has been through several agent runtimes, plus a proxy that my LLM gateway made redundant. Every time, residue survived the removal. The ADR README lists some of it: "a `.cursor/rules/` file describing a directory two agent generations gone", a lockfile read by nothing, an environment variable exported for a service deleted a month earlier. Every cleanup had to rebuild the reasoning from `git log` before daring to delete anything.

A human reading a stale doc gets suspicious. An agent follows it. The worst case was my home agent's persona documents. They're copied into the agent's own directory on every restart, and one of them still pointed every path at the previous runtime's layout. The ADR for that retirement ends with the lesson: those documents are deployed, not archived, and a stale path in them is a live defect, because the agent reads them as instructions.

Stale docs are live bugs.

So in August an agent, working under my direction, wrote the first six ADRs in one commit, mostly for things already gone. The README now tells readers to check `docs/adr/` before resurrecting something that looks missing or deleting something that looks dead. The rule for when to write one:

- something is removed: say what replaced it, or that nothing did;
- something was tried and abandoned, so nobody tries it again;
- a constraint drove a choice and the code can only show the choice.

A screen at most, and never rewritten. A later decision gets a new ADR that supersedes the old one.

## Let the agent write the note

A new hire who starts every hour falls into the same hole every hour, unless someone fills it. The cheapest person to fill it is the one standing in it.

My work notes have a "keep fresh" rule. The moment a session confirms a lesson the notes are missing, or catches one that has gone wrong, it fixes the note on its own branch and opens a draft PR without asking, the same way it would for a bug in the code. It never pushes to main. Merging is my job. The bar for a new note: it will still hold in half a year, and nobody could rebuild it from the code or the history.

The first version told the agent to propose the note at the end of the conversation and wait for my go-ahead. My agent threads never really end, though, and the only proposal in two weeks sank under a pile of monitoring messages. Since early November, a note gets the same treatment as a code fix.

In October, the first month of PRs on that repo, sessions opened 22 against the notes, and none at all after the 21st. In the two weeks after the change, 33. Two thirds of those touch both the index and a note, and the median one changes about 20 lines, so each review is short. Of the 33, 26 are merged, 5 were closed and 2 are still waiting, which is why the human step stays.

It's a PR and not a direct write because the session that just hit a trap is the most motivated author and the worst judge of how general the lesson is. One bad afternoon isn't a law of nature.

## Team scale: ship know-how as packages, not wiki pages

Until August, my know-how for work lived in one notes file of about 260 lines in my dotfiles, loaded into every session. Useful to me, invisible to the rest of the team.

A colleague set up a shared Claude Code plugin marketplace for our tech team. In August I contributed my setup to it as five plugins. The biggest piece was that notes file, which became five skills, one per workflow, each description pointing at the others so the agent picks the right one. The team got the skills. My own notes stayed, and they come back at the end.

For this reader, a package beats a wiki page:

- Versioned: a change is a reviewed PR, and everyone updates from the same history.
- Loaded on demand: only a skill's name and short description sit in context all the time; the rest loads when the task matches.
- Actually read: a wiki page gets read by people who remember it exists, and by agents only when someone points them at it.

The format helped. Claude Code doesn't load a `CLAUDE.md` (its name for an `AGENTS.md`) shipped at a plugin's root, and its docs say to put instructions in a skill. So the always-on pile had to become things that load when relevant: the trigger index again, enforced by the tool.

Two things changed on the way from "mine" to "ours". One agent in the port ran with permission prompts switched off. With me as its only user, fine. As a team default, it would quietly switch them off for everyone who installed it, so that setting went, and anyone who wants an unattended run can turn it on for themselves. My fingerprints went too: paths into my home directory, real names, a shell alias that only existed on my laptop.

A default that's fine for one person is a policy for a team.

## The layout I copy now

```text
.
├── README.md          # humans first; ends with an "AI Installation Prompt"
├── SPEC.md            # optional: the contract, wins over the README
├── AGENTS.md          # what to do: short rules, always loaded
├── CONTEXT.md         # what things are: one term, one meaning
├── docs/
│   └── adr/
│       ├── README.md  # when to write one, plus the index
│       └── 0001-old-proxy-removed.md
├── notes/             # deep notes, opened from an index of triggers
└── skills/
    └── deploy/
        └── SKILL.md   # the traps, plus any script it needs
```

And the checklist I run before letting agents loose on a repo. Paste it into an issue and tick the boxes:

```markdown
- [ ] The README has a "Done when" an agent can run, not just read.
- [ ] If there's a SPEC.md, the README says which one wins.
- [ ] AGENTS.md holds only rules the code can't tell.
- [ ] Every word with a local meaning is in CONTEXT.md, which says what to do when it drifts.
- [ ] Index rows list error strings, commands and symptoms. No titles.
- [ ] Every line of every skill passes the delete test.
- [ ] Every removal has an ADR: what replaced it, or that nothing did.
- [ ] No doc points at a path that no longer exists.
- [ ] A session that hits an uncovered trap opens a draft PR to the notes. A human merges.
- [ ] What the team needs ships as a versioned package, not a wiki page.
```

## What I still get wrong

The always-loaded file at work. The August split took it from 257 lines to 209. It's at 370 today. Every row looks cheap on its own, every trap feels essential on the day you hit it, and pruning is never the urgent task.

The obvious fix is to let an agent open the pruning PR too. I'll review it. Probably.

*Drafted with Claude from my notes and repos, then edited by me.*
