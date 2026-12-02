# Preventive tools

What each tool does in plain words, the commands, and what it costs. Versions, licenses and
prices were true on the date in `sources.md`; tools get deprecated and replaced.

- **SHOULD** Before installing or recommending one, open its README and releases page: is it
  maintained, what's the current version, did the commands change? If it changed, follow the
  tool's docs and tell the user the kit is out of date on that point.
- Each section names the job first. If the named tool is gone, another tool that does the same
  job satisfies the rule.

## What GitHub gives for free (checked 2026-11)

| Feature | Public repo | Private repo |
|---|---|---|
| Dependabot alerts, security updates, version updates; dependency graph | free | free, every plan |
| Secret scanning and push protection | free | paid: GitHub Secret Protection, Team or Enterprise plan only |
| Code scanning with CodeQL | free | paid: GitHub Code Security, Team or Enterprise plan only |

The paid products are priced per active committer per month (`sources.md`). So on a private repo
the free route for secrets and code is a local or CI tool plus the built-in reviews, not
GitHub's scanning. On a public repo, turn on secret scanning and push protection: they're free.

## Secret scanning

**The job:** find keys, tokens and passwords in the files and in the git history before (or
after) they're pushed. The history matters: a secret deleted in a later commit is still in the
repo.

**Tool: gitleaks** (MIT). Its README says it's feature complete and will get security patches
only; its author now works on Betterleaks (below). Still a sound choice for this job.
- Working tree: `gitleaks dir -v .`
- History: `gitleaks git -v .` (add `--log-opts="--all"` for every branch)
- Exit code 1 means it found something (or failed): usable as a CI step that fails the build.
- Before commits: the `pre-commit` framework with the hook id `gitleaks` (the README's
  `.pre-commit-config.yaml`, then `pre-commit install`), or a call from the project's existing
  hook tool (husky in `web-project-standards`); check the README of the installed version for
  the flags that scan only staged changes.
- `detect` and `protect` are the old commands (deprecated since v8.19.0).

**Watch: Betterleaks** (MIT), by the same maintainers. Its v1 is stable, its v2 was a release
candidate when checked, and it doesn't claim to read gitleaks' config. Re-evaluate when v2 is
stable: if the README then recommends it over gitleaks, switch.

**Not by default: TruffleHog** is AGPL-3.0; check the license fits before using it on client work.

**When it finds a real secret:** rotate it first (`SKILL.md`, "When a secret leaks").

## Dependency scanning

**The job:** compare the project's dependencies (from the lockfile) with databases of known
vulnerabilities, and say which ones to update.

- The ecosystem's own audit, in CI:
  - npm: `npm audit --omit=dev` (production dependencies only); `npm audit signatures` checks
    that the downloaded packages carry valid registry signatures.
  - .NET: `dotnet list package --vulnerable --include-transitive`
  - Python: `pip-audit`
- **osv-scanner** (Apache-2.0, Google): one tool for many ecosystems, reading the lockfiles
  (npm, yarn, pnpm, bun, NuGet, pip/poetry/uv, Go, Maven, Cargo and others).
  - `osv-scanner scan source -r .`
  - It sends package names and versions to the osv.dev API (not the code); `--offline` with
    downloaded databases avoids the network.
  - In CI: Google's reusable workflows in `google/osv-scanner-action` (one for pull requests,
    one for scheduled scans).
- Report and fix high and critical issues that reach production code; a vulnerable dev-only
  tool is lower priority unless it runs in CI with secrets.

## Dependabot

**The job:** watch the dependencies and open pull requests that update them; free on every
GitHub plan.
- Alerts and security updates: switched on in the repository's settings (Security).
- Version updates: a `.github/dependabot.yml` file. GitHub's documented example for keeping
  CI actions updated:

  ```yaml
  version: 2
  updates:
    - package-ecosystem: "github-actions"
      directory: "/"
      schedule:
        interval: "weekly"
  ```

  Add one entry per ecosystem the project uses (`npm`, `nuget`...; names in GitHub's docs).

## CI hardening (GitHub Actions)

**The job:** limit what a workflow can do if a step or an action is compromised.
- Declare `permissions:` in every workflow (for example `contents: read`), so it doesn't depend
  on the repository's default: read-only by default only for repos and organizations created
  after 2023-02-02. Low severity unless a workflow with write access runs code from pull
  requests.
- Pin third-party actions to a full commit SHA. GitHub's hardening guide: "Pin references to
  actions to a commit SHA in your workflow files." Dependabot updates SHA pins too (it doesn't
  raise alerts for them).
- Secrets in CI only when the job needs them, and never in the logs.

## Code analysis

**The job:** look at the code for vulnerable patterns.
- Public repo: CodeQL code scanning, free.
- Private repo: CodeQL is paid (above). The free route is the built-in `/security-review` on a
  branch and `/code-review <path>` on the risky folders (both run with the Claude plan), plus
  the tests from the threat model.
- No tool replaces the threat model and the per-object authorization tests: scanners don't know
  which user may see which record.
