# Report template

Write it in the user's language. Technical terms stay where the reader is technical; for a
non-technical owner, add a short plain-words summary at the top (what's at risk, what it costs
to fix, what to do first).

**Labels.** The template's headings, status words (ok, gaps, at risk, not checked, n/a),
depth names (light, standard, deep) and severities are this file's vocabulary, not text for the
reader: translate them all into the report's language and keep one word per label throughout.
Only rule IDs, file paths, commands and tool names stay as they are.

```markdown
# Audit: <project> (<date>, kit <version>)

## Profile and scope
Profile: <type, data, users, stage, team>. → Depth: <light|standard|deep>, ASVS <levels>.
Read: <folders, flows>. Ran: <commands and their result>.
Not read or not run: <what and why>.
Confidence: each finding is > 80% with evidence; <n> suspicions are in "To verify".

## Scorecard
| Area | Status | Main point |
|---|---|---|
| Security | at risk | 2 high: secrets in history, no object-level authorization |
| Reliability | gaps | data in memory, lost on restart |
| Maintainability | ok | lint, types and 41 tests pass |
| Safety | n/a | no money or physical risk |

## Findings
| ID | Sev. | Area | Finding | Rule | Evidence | Fix | Effort |
|---|---|---|---|---|---|---|---|
| S1 | high | Security | Stripe secret key committed in 3f2a1c0, still valid | method MUST; ASVS V13 | `git show 3f2a1c0 -- .env` | rotate the key, then purge history | S |

## To verify (below the confidence gate)
- <suspicion> — what would confirm it: <check>.

## Inventory
| Rule | The project has | The kit suggests (level) | Recommendation |

## Requirements fit
| Requirement | Source | Implemented | Where | Tested |

## Plan
Phase 1 (<goal>): S1, S2 — effort <..>, verified by <..>.
Phase 2 ...
```

## Status words (scorecard)

- **ok**: checked at the chosen depth, no findings.
- **gaps**: medium or low findings.
- **at risk**: at least one high finding or a broken MUST.
- **not checked**: in scope but not done (say why).
- **n/a**: doesn't apply to this project (say why).

List every area, the skipped ones too: a row like "Authentication | n/a | no accounts" shows the
depth was chosen, not forgotten.

No numeric scores: a "7/10" hides what was checked and invites arguing about the number
instead of the findings.

## Severity

Rate by impact and likelihood **in this project**:

- **high**: exploitable or likely to fail now with real harm: data exposed, money lost, accounts
  taken over, data lost, a WCAG AA failure that blocks a core flow, a broken MUST.
- **medium**: needs specific conditions, or real harm but limited; or a SHOULD whose absence is
  already causing problems.
- **low**: defense in depth, hygiene, maintainability debt with no failure today.

The same issue can be high in one project and low in another (no rate limiting on a public
login with payments vs on a staff-only tool). Personal data collected with no privacy notice is
at least medium when a free-text field or the site's topic can bring sensitive data (health,
minors).

## Effort

**S** under an hour or two, **M** about a day, **L** several days. Say what the estimate
assumes.

If the project's rules forbid time estimates, replace effort with **scope** (how much code the
fix touches) and **blocks** (which goal it stands in the way of: demo, launch, real data...),
and say so in the scope note.

## Confidence gate

Include a finding only when you'd bet on it (> 80%) and can show the evidence. Everything else
goes to "To verify" with the check that would settle it. A short list of real findings beats a
long list the user has to re-check. Saying something already works or is protected is a claim
too: same gate, with the code path that proves it.
