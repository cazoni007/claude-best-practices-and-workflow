# Sources

The external sources this skill relies on, the version used and when each was last checked
against the original. How to refresh one: open it, compare it with what the skill says, fix the
skill if the source changed, then update the date. `Checked` is a date or `unchecked`; the kit's
tests warn when a check is missing or older than 12 months. Most of this workflow comes from real
client projects: that experience isn't a source to re-check.

| Source | Version | Checked | Used in |
|---|---|---|---|
| Verisign RDAP for .com (`https://rdap.verisign.com/com/v1/domain/<domain>`) | IANA RDAP bootstrap, 2026-11-20 | 2026-11-23 | `SKILL.md` |
| IDN and punycode (`url.domainToASCII`, WHATWG URL) | Node 22 docs; run on 22.18.0 | 2026-11-23 | `SKILL.md` |
| Google Search Central launch items (redirects, canonical, hreflang, robots, sitemap) | | 2026-11-23 | `SKILL.md` |
