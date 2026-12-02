---
name: implementation-discipline
description: How to change an existing codebase without bloating it - find what already exists before writing (functions, endpoints, services, components, utilities, the module's patterns), reuse or extend before creating, minimal diffs with no unrequested refactors, renames or new structure, a reuse map in every plan, phases that can each be merged on their own, a self-review of the diff, and a duplication check with jscpd. Any language or stack (TypeScript, Angular, React, C#/.NET...). Use it whenever implementing a feature or fix in a project that already has code, planning a change, refactoring, or reviewing a diff or pull request, and when someone says the code got repetitive, too long, over-engineered or restructured for no reason.
---

# Implementation discipline

AI assistants tend to write new code instead of finding and reusing what's there. Studies of
AI-assisted repositories (GitClear's code-quality reports, 2024–2026) measured more duplicated
blocks and less refactoring of existing code. The result is what a reviewer flags: repeated
logic, long code, new files and endpoints that already existed, and restructuring nobody asked
for. Every extra line also costs review time: small changes get better reviews (Google's
engineering practices, "Small CLs").

Levels (**MUST**, **SHOULD**, **MAY**) as defined in the method. Unlabeled lines are
explanations, process or known facts; a summary pointing to a reference takes its levels there.

## 1. Before writing: find what exists

- **SHOULD** Read the area first: the entry point of the change, its callers and its neighbors. Note how
  this module already solves similar things (naming, layers, error handling, validation, tests).
  Follow that pattern; don't import a new one.
- **SHOULD** Search before creating. Look for:
  - the domain nouns and verbs of the task (`booking`, `invoice`, `calculateTotal`, `notify`);
  - routes, DTOs, models and interfaces with similar names;
  - shared places: `utils`, `helpers`, `shared`, `common`, `core`, base classes, extension
    methods (.NET), services and pipes (Angular), hooks (React);
  - tests: they show how existing code is meant to be used.
- In a large codebase, delegate the wide search to the kit's `scout` agent (Haiku) and keep only
  its list of candidates. Haiku found the right code 3/3 times, even a helper that shares no
  words with the task (measured 2026-11-14). The built-in `Explore` also keeps the noise out, but
  it runs on the main model, so it isn't cheaper. The decision (reuse, extend or create) stays
  with you.
- If the task seems to need something that surely exists (a date formatter, an HTTP client, an
  auth guard, a money type), assume it does until the search proves otherwise.

## 2. Decide: reuse → extend → create

| Option | When |
|---|---|
| **Reuse as is** | Existing code already does it |
| **Extend** | It almost does: a parameter, an overload, a small generalization, without breaking current callers |
| **Create** | Nothing fits. Say why in the reuse map |

- **SHOULD** Rule of three: don't extract a shared abstraction until the same pattern appears a third
  time (Fowler, *Refactoring*, credited to Don Roberts).
- **SHOULD** DRY is about knowledge, not look-alike code (Hunt & Thomas, *The Pragmatic Programmer*).
  Two blocks that look the same but encode different business rules may stay separate. Merging
  them couples things that change for different reasons.
- **SHOULD** Chesterton's fence: before removing or reshaping existing structure, find out why it's
  there (git blame, the PR, the tests, ask).
- **SHOULD** YAGNI: no options, interfaces, layers or config for futures nobody asked for.

## 3. While writing: the minimal diff

- **SHOULD** The module's patterns come before the shortest diff. Do it the way the neighbors do: error
  handling, return types, naming, layering. "Minimal" means no unrequested changes, not the
  fewest characters. A short diff that breaks the module's conventions is worse than a slightly
  longer, consistent one. (Measured 2026-11-13: asked for the smallest change, a model returned a
  nullable where the module throws and catches `KeyNotFoundException`.)
- **SHOULD** Change only what the task needs. Match the surrounding style even where you'd do it otherwise.
- **MUST** No drive-by changes: renames, reformatting, reordering imports, moving files, "while I was
  here" cleanups. They bloat the diff and hide the real change. If one is worth it, propose it as
  a separate change.
- **MUST** Refactors are proposed, not slipped in: what, why (evidence such as the third duplicate, a
  bug it prevents), size, and in its own commit or pull request once approved.
- **SHOULD** Prefer deleting code to adding it when both solve the task.

## 4. The plan

Every plan for a non-trivial change includes:

```markdown
## Reuse map
| Need | Existing code | Decision | Why |
|---|---|---|---|
| Build the WhatsApp link | `src/lib/links.ts:3` whatsappLink() | Reuse | Already encodes the message |
| Booking total with deposit | `OrderService.CalculateTotal` | Extend (deposit parameter) | Same rules plus one |
| Booking calendar endpoint | none found (searched routes, controllers, services) | Create | No availability endpoint exists |

## Phases
Each phase can be merged and works on its own; no phase depends on a later one to work.
```

The phase rule is adapted from ECC's planner agent (github.com/affaan-m/ECC, MIT).

## 5. Before handing over: review your own diff

- Is the diff size proportional to the task? Does every new file, class, endpoint or function
  appear in the reuse map with a reason?
- **SHOULD** Run the duplication check when the project has JavaScript/TypeScript, C# or another supported
  language (jscpd, MIT):

  ```
  npx -y jscpd@5 <source folders> --min-lines 5 --min-tokens 40 --reporters console
  ```

  Look at clones that involve files you changed. jscpd only finds copied text (renamed
  identifiers included): logic rewritten in different words still needs step 1. **MAY** Projects can add
  it to CI with `--threshold <percent>`, which exits with an error above that level.
- Unused code, parameters or imports left behind? Unrequested changes? Tests for the new
  behavior?
- Optionally run the built-in `/simplify` (it applies its fixes, so review them) or
  `/code-review` (it only reports).
- In the summary, one line in the user's language: what was reused, what was created and why.
  For example: "Reused `whatsappLink()`; extended `CalculateTotal` with the deposit; created
  only the calendar endpoint, because none returned availability."

## Reviewing someone else's code

The same checks, as questions: does this already exist elsewhere? Is there an unrequested
refactor mixed in? Would a smaller diff do? Report findings with `file:line` and evidence, only
when you're confident; zero findings is a valid result (adapted from ECC's code-reviewer, MIT).

Sources, their versions and when each was last checked: `references/sources.md`.
