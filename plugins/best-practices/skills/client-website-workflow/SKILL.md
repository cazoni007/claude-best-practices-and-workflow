---
name: client-website-workflow
description: A workflow for building websites for clients, often small non-technical family businesses - phased plans with review and commit points, turning vague client messages into concrete site requirements, questions to ask the client, placeholder content, handling client photos (consent, minors, sensitive situations), domains and DNS checks (registrars, IDN/accented domains, keeping email records), hosting and launch checklist, account ownership and handoff. Use it whenever working on a website for a client, planning phases of a site rebuild, preparing questions for a client, reviewing material a client sent (texts, photos, messages), dealing with domains, DNS, hosting or launch, even if the user just pastes what the client wrote.
---

# Client website workflow

Levels (**MUST**, **SHOULD**, **MAY**) as defined in the method. Unlabeled lines are
explanations, process or known facts; a summary pointing to a reference takes its levels there.

## Phases

Work in phases the user can review in one sitting; each ends green (`npm run check`, tests,
build) with a summary and a commit message for the user, who commits after reviewing. A typical
rebuild:

1. **Audit** (current site/repo vs standards, measured) → plan for approval.
2. **Tooling** (formatter, linters, hooks, CI).
3. **i18n + English codebase** (if bilingual).
4. **Units/breakpoints** and other CSS hygiene.
5. **Tests** (unit + e2e/axe).
6. **Content and design** (sections, photos, mobile design), in small steps.
7. **Launch** (domain, hosting, env vars, analytics) and **handoff**.

Keep a short "pending with the client" list and update it as answers arrive.

## Reading what the client sends

Clients write briefly and sometimes ambiguously. Their messages usually hide a need; translate
each line into what the site must do, and say what you inferred so the user can confirm.
Example: "we're working with volunteers from abroad, one from Peru now, one from the Netherlands
next week" → (1) they need to **recruit volunteers**: a volunteer block + form type + WhatsApp,
and the English version matters; (2) it's **credibility**: international volunteers are social
proof.

Other patterns: a section name ("Community programs") that covers several programs means the section
becomes an umbrella with sub-pages/blocks, not a rename; "we don't work with a foundation
anymore" removes partner logos and makes "how to help" direct.

## Questions for the client

Group them, keep them short, non-technical, and ask only what blocks work. Typical:
- Section names and what each program includes (frequency, cost/free, who participates).
- Exact location (map link), contact channels, opening hours.
- Photo consent for minors and people in sensitive situations; which photos can be public.
- How people can help/join (volunteering requirements, donations), and through which channel.
- Domain and accounts: who has access to the registrar, email on the domain, current hosting.
- Brand assets: original vector logo, brand manual, mascot license.

**MUST** Never invent facts about the client (numbers, partners, testimonials). Write placeholder copy
when needed, mark it with `TODO` in the code, and list it as pending.

## Client photos

- Review every photo (numbered contact sheets via a script) and classify: usable / needs
  explicit authorization / discard (screenshots, blurry, duplicates). Look closely at group shots.
- **MUST** Minors: only photos sent or authorized by the parents. People in treatment or other sensitive
  situations: no visible signs (hair loss, masks, head scarves) without explicit authorization.
  **SHOULD** Show them as protagonists of the activity.
- **MUST** Never health data in file names or public IDs (URLs are public). **SHOULD** Neutral
  names in a consistent scheme.
- **SHOULD** Ask for photos for sections that have none instead of reusing unrelated ones; use a designed
  placeholder in the meantime.

## Domains and DNS (verify, don't assume)

Before planning a launch, check the real state with lookups:
- `NS`, `A`/`AAAA`, `CNAME` (www), `MX`, `TXT` records, and RDAP/whois for registrar and dates
  (`https://rdap.verisign.com/com/v1/domain/<domain>` for .com).
- What the domain serves today (`curl -sIL`).
- **Accented domains (IDN):** `café.example` is really `xn--caf-dma.example` (punycode, use
  `new URL()` or `url.domainToASCII`). The unaccented name may belong to someone else, which is
  what happened on a client project: visitors who type without the accent land on another company. **SHOULD** Recommend a
  no-accent domain as the primary one (easier to type, dictate and use in email), with the
  accented one redirecting.
- **MUST** Moving nameservers (e.g. to Cloudflare): copy existing MX/SPF/DKIM/verification records first,
  or the client's email stops; do it on launch day if a current site lives there.
- Use the punycode form in config that expects ASCII (`NEXT_PUBLIC_SITE_URL`).

## Launch checklist (SHOULD; secrets follow the method's MUST)

- Hosting (e.g. Cloudflare Pages) with only public env vars (cloud name, site URL); secrets stay
  local.
- Redirect rules (root → default locale, www ↔ apex), canonical + hreflang, 404, `robots`,
  sitemap.
- Media fully synced to the CDN (`media:check` clean), production build tested with CDN URLs.
- Forms tested end to end (and templates for each language).
- Lighthouse/Core Web Vitals and an axe run on production.

## Accounts and handoff

**MUST** The client owns (or is admin of) the domain, hosting, CDN and email. If the developer
created accounts, add the client as a user or transfer them at handoff. **SHOULD** README documents
decisions, commands and how to add/remove photos so anyone can maintain the site.

Sources, their versions and when each was last checked: `references/sources.md`.
