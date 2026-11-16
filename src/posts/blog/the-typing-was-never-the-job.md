---
title: The typing was never the job
subtitle: What an engineering manager is for when agents write the code.
description: "Agents now write most of my pull requests. What's left of the manager's job: writing context down, setting limits, reading, and forcing the step back."
date: 2026-11-16
tags: [engineering-management, ai-agents, leadership]
---

In October I opened 194 pull requests at work. An agent working under my direction wrote 191 of them. I manage a small product engineering team and I'm the tech architect, so the obvious question is what I'm for now. I've been asking myself that for six months.

My answer: the typing was never the job. It just filled the calendar. What's left is what the job always was: write the context down, set the limits before the work starts, read what comes back, and every so often force the step back that agents never take on their own.

Two things are new. The same written documents now manage both the people and the agents. And I don't think you can lead that shift from a slide deck. You have to run the agents yourself.

## What actually changed

Some numbers, recounted from my own GitHub and time-tracking data.

Through 2025 and early 2026 I opened between 20 and about 60 pull requests a month at work, with one bulk month as the exception. Since June it has been between about 140 and 235, and over the summer two thirds of them carried a Claude Code footer. The agent opens PRs under my account, so the footer is the only way to tell who typed what.

On my homelab repo, [nic-os](https://github.com/nSimonFR/nic-os), which is public, the agent has its own GitHub account. Since April, 1,745 commits on `main` carry its name. Twenty-five carry mine.

My time tracker covers work and the homelab together, and it moved the same way. Cursor went from 269 tracked hours in 2025 to 95 this year. Claude Code, absent from last year's list, is at 1,603.

One number barely moved: in a typical month I still review 40 to 80 of my colleagues' PRs, in 2026 as in 2025. The agents' PRs came on top of that, not instead of it.

My name is on more change than ever, and I typed less of it than ever. What grew is the deciding and the reading.

## Context is the job

An agent has no corridor. It wasn't in the meeting where we agreed on the order of a migration, and it won't ask the person next to it why a column is nullable. Everything it knows about the project, it knows because someone wrote it down.

That was always true of new hires too. We got away with it because humans ask around. Agents don't. They guess.

### When code is cheap, the architect ships decisions

On a recent design at work, the most useful thing I produced was a numbered decision log: eighty entries at last count, each one a call and the reason for it. Next to it sits a glossary with one rule: one term, one meaning. Both are Markdown files I keep next to the code, mirrored into the ticket tracker, which is where the team reads them. A ticket cites the decisions it depends on by number instead of re-arguing them. A colleague did most of the implementation. My part was making sure there was nothing left to guess.

The tickets come in two kinds. Decision tickets, which a human closes. Execution batches, whose first line declares the design closed, followed by links to the decisions and the glossary. An execution batch can go to a colleague or to an agent, and it should read the same to both. I even had agents build a [small relay](https://github.com/nSimonFR/linear-t3-relay) so that handing a ticket to an agent looks like handing it to a colleague: its questions, progress and draft PR come back in the issue.

### Two kinds of readers

The decision log, the glossary and the execution tickets have no agent edition. Colleagues and agents read the same files. The rules files are converging too, and the comment rule is the clearest case. The one in my homelab's `AGENTS.md` is nearly word for word the one my agents follow at work, and it's the one I'd give a new hire:

> A comment earns its place by recording what the code cannot say: a constraint, a measured value, a thing that was tried and failed.

The reasoning behind a change goes in the commit message and the PR, where it stays searchable.

Process works the same way. The team sizes tickets in grooming, and an estimate is a human call. My agents' file says the same thing from the other side: it keeps them away from estimates entirely, comments about them included. A number nobody chose still reads as a promise.

For work I also keep a private notes repo that agents load. Each note is indexed by what you'd be staring at when you need it, error messages and commands, not by a title. When an agent hits a trap the notes don't cover, it adds a note as a draft PR, and I merge. Most of its commits are the agents'. The one rule I'm strict about: a note that's out of date does more damage than no note.

None of this is new advice. We always said it about onboarding and mostly didn't do it, because a new hire arrives a few times a year. An agent arrives every session.

## Delegation, with the limits written down

Delegating to a person has always meant saying what they can decide alone and what comes back to you. With agents you have to write it down, because they take you literally and they never get embarrassed.

My rules, paraphrased:

- **Separate identity.** At home, the agent commits, pushes and opens PRs as its own account. Every PR has auto-merge armed, and branch protection wants one approval from someone other than whoever pushed last. The agent pushes, so that approval can only be mine.
- **Drafts, not decisions.** The agent opens PRs as drafts without asking and watches CI to a verdict. They stay drafts until I say "review", and merging waits for my word. Production is a human decision: the agent shows me what would change and waits for a go or no-go.
- **Nothing leaves in my name unread.** A message, ticket comment or PR description that goes out under my name is drafted by the agent, and I approve the exact text. No dates, priorities or promises I haven't signed off, and a "go" covers only what I've already read. The rest is facts, decisions and open questions.
- **Safe by default.** A script that can delete things defaults to dry run. A configuration built without its environment cannot write.

Where I can, I turn a limit into a setting rather than a sentence. A setting doesn't depend on the agent remembering it.

It's a delegation agreement, the one you'd have with a senior hire in their first month, except this delegate rereads it at the start of every session. Some rules come from things that went wrong. In my work notes repo, an agent offered to show me a diff at the end of a long thread, and the offer got lost at the bottom. Now it doesn't ask. It opens a draft PR, and the draft is the question.

## Agents don't refactor, they annotate

In August I asked an agent for an architecture review of nic-os: 13,905 lines of Nix across 98 files, plus the Python and shell around them. It came back with eight refactor candidates and this headline:

> This repo documents its duplication impeccably, in exactly the places where a function should have been extracted instead.

The repo was written mostly by agents, and the evidence was in their own comments. One said "same fix as" another module. Another said "pattern shared with" a third. Every one of those comments was correct, and every one was a missing abstraction written down as prose.

The live defects followed. One service had run without backups since the day it landed. A nightly dump targeted a database that nothing in the repo created. Five live units were missing from the list that frees memory before a rebuild on a small ARM board. The review's own summary:

> None of these is a coding mistake. Each is the predictable output of a fact that lives in two places with nothing checking agreement.

That's my main lesson about agent-written code. Ask for a change and you get a correct, local, well-commented change. You don't get someone who notices, at the fourth copy, that the copies should be one thing. Nobody asked it to, and an agent working on one task has no reason to go and reopen four others.

So review moved. Reading every diff still matters, but it catches the wrong class of problem. The human's job is to call for the step back, then decide which seams are worth cutting. Here the fix was a module where each service declares its own facts once (its database, its backups, which of its units to stop before a rebuild), the central lists are derived from those declarations, and a missing answer becomes an evaluation error instead of a silent gap. The agent did most of it the next day: most of that day's 27 commits trace back to the review, one of them turning a pile of copy-pasted scripts into a package with 387 tests.

Agents step back when you ask them to. They just don't ask themselves.

The review also found a rule that existed only in the agent's own memory, not in the repo, so whether a file followed it depended on when it had last been touched. The next day the rule was in the repo's agent file. A standard that lives in someone's head, human or model, is a preference. The repo's decision records started the same day, for the same reason: every reversal used to live in "exactly two places: a commit message and the author's head. Neither is reachable by someone (or something) reading the tree."

If I were briefing the next step-back review, I'd ask it to look for:

- facts written in two places, with nothing checking that they agree;
- comments that name another file as the source of a copy;
- central lists maintained by hand ("don't forget to also add it to...");
- rules that live in someone's memory, human or agent, and not in the repo;
- docs and agent manuals that describe paths or systems that no longer exist.

## What it costs, and where it fails

### Review attention is the bottleneck

Writing a PR is cheap now; reading one isn't. In October that meant 194 of my own PRs to get through before merge, plus about 60 of my colleagues'. I can produce more change than I can responsibly read, and the only real limit is my discipline about not merging what I haven't read.

That line gets thin. My homelab's history is public, and it shows my approval often landing within minutes of a PR opening. A homelab where a bad merge costs me an evening can live with that. A team's codebase shouldn't.

### Guardrails leak quietly

At home, the agent had its own account for commits and PRs, but pushes still went out over my credentials. Nobody noticed until the "last pusher can't approve" rule landed, and the first PR it blocked was the one adding it. Another time, a broken account lookup silently fell back to the active account, which happened to be the right one, so it looked like it worked.

### Evidence that only looks like evidence

At work, an agent's shell loop came back with all zeros and no error, and those zeros were about to decide the order of a rollout. Now a loop doesn't count as evidence until one of its answers has been checked by hand.

### Docs rot faster, and agents believe them

One of my agents was still reading a manual that pointed at a directory from an agent setup I had replaced twice since. A human would have noticed the paths were gone. The agent had no reason to doubt them.

### Volume becomes a vanity metric

I opened this post with a PR count, so to be clear about what it measures: how much I had to read, not how much value shipped. A small scheduling tool I had agents build states the rule in its README: the metric is `useful_work_per_week`, the anti-goal is `maximize_tokens_burned`.

### What I still do by hand

- the calls in the decision log;
- the call to merge (my approval at home, my word at work), and the go or no-go for production;
- every sentence that commits me or the team to something;
- estimates, with the team;
- calling for the step-back review and choosing what to fix from it;
- retros, and the conversations around them. An agent can summarise what was said. It can't tell me what wasn't.

## Why I run them myself

Every one of those lessons came from my own agents, at home or at work. The homelab is where the mistakes are cheap: when my agent breaks something on a Sunday, the blast radius is my own services, not a colleague's afternoon.

That's the argument for doing it yourself. You can't ask a team to write tickets an agent can execute if you've never had to execute one that way. You can't set review rules for agent PRs if you've never been buried under them. And you can't tell a real limit from a sentence in a prompt until one of yours has leaked.

## A ticket for a colleague or an agent

Here are the rules above folded into one ticket. It's meant to read the same to both.

```text
TITLE: one line, starts with a verb

KIND: execution | decision
  execution: the scope is settled. If something turns out
             to need a decision, stop and ask.
  decision:  research and propose options. A human decides.

CONTEXT
  - Decisions this relies on: D12, D31 (link to the log)
  - Vocabulary: the glossary. Use its terms, not synonyms.
  - Prior art: [path, PR or ticket to imitate]

DONE WHEN
  - [observable result: "this check passes", "this call returns X"]
  - [tests to add or update, and where]

LIMITS
  - Draft PR only. Don't request reviews, don't merge.
  - No estimate. The team sizes work in grooming.
  - Nothing goes out in my name until I have read that exact text.
  - Production is read-only: show me the delta, wait for a go.
  - Anything destructive defaults to dry run.

OUT OF SCOPE
  - [what not to touch, even if it looks wrong.
     Note it in the PR description instead.]
```

That last section keeps each change small and reviewable. The price is that nobody consolidates on the way, so the step-back review has to.

## So, what am I for?

The same things as before, minus the alibi. My fingerprints are on fewer lines of code and on more of what decides them: the decision log, the limits, the reviews, the step back. If those are wrong, the agents will build the wrong thing quickly, and with excellent comments.

*Drafted with Claude from my notes and repos, then edited by me.*
