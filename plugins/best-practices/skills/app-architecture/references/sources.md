# Sources

The external sources this skill relies on, the version used and when each was last checked
against the original. How to refresh one: open it, compare it with what the skill says, fix the
skill if the source changed, then update the date. `Checked` is a date or `unchecked`; the kit's
tests warn when a check is missing or older than 12 months. A `watch:` note in Version names an
event that should trigger a re-check before the date runs out.

| Source | Version | Checked | Used in |
|---|---|---|---|
| [RFC 9110 HTTP Semantics](https://www.rfc-editor.org/rfc/rfc9110) (§9.2.2 idempotent methods and automatic repeats, §15.5 client errors, §15.6 server errors; quotes checked in the .txt) | June 2022, STD 97 | 2026-11-24 | `SKILL.md` |
| [RFC 9457 Problem Details for HTTP APIs](https://www.rfc-editor.org/rfc/rfc9457.html) (obsoletes RFC 7807; members; §5 no stack dumps) | July 2023 | 2026-11-23 | `SKILL.md` |
| [ASP.NET Core: handle errors in APIs](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/error-handling-api) (`AddProblemDetails`, `TypedResults.Problem`, ASP.NET Core 11 keeps `BadHttpRequestException`'s status) | ms.date 2026-11-19 | 2026-11-23 | `SKILL.md` |
| [ASP.NET Core 10 release notes](https://learn.microsoft.com/en-us/aspnet/core/release-notes/aspnetcore-10.0) (`AddValidation` returns 400; OpenAPI 3.1 by default, Microsoft.OpenApi 2.0) | .NET 10 | 2026-11-23 | `SKILL.md` |
| [ASP.NET Core 11 release notes](https://learn.microsoft.com/en-us/aspnet/core/release-notes/aspnetcore-11) (OpenAPI 3.2 by default, Microsoft.OpenApi 3.x) | ms.date 2026-11-18 | 2026-11-23 | `SKILL.md` |
| [ASP.NET Core OpenAPI overview](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/openapi/overview) (built-in package; the .NET 9+ template uses `AddOpenApi`/`MapOpenApi` and maps the document only in Development; no mention of Swashbuckle) | ms.date 2026-08-28 | 2026-11-24 | `SKILL.md` |
| [Azure REST API Guidelines](https://github.com/microsoft/api-guidelines/blob/vNext/azure/Guidelines.md) (adding paging later is breaking; own `error` object, not RFC 9457) | last change 2026-10-22 | 2026-11-23 | `SKILL.md` |
| [Google AIP-158 Pagination](https://google.aip.dev/158) (paginate from the start; opaque tokens) | changelog 2025-07-08 | 2026-11-23 | `SKILL.md` |
| [Google AIP-180 Backwards compatibility](https://google.aip.dev/180) (no new required fields; defaults; renames) | changelog 2025-10-21 | 2026-11-23 | `SKILL.md` |
| [EF Core: pagination](https://learn.microsoft.com/en-us/ef/core/querying/pagination) (ordering fully unique, no default order even on the primary key, keyset recommended over offset) | updated 2026-06-24 | 2026-11-24 | `SKILL.md` |
| [PostgreSQL: LIMIT and OFFSET](https://www.postgresql.org/docs/current/queries-limit.html) (`ORDER BY` into a unique order, else an unpredictable subset) | current (19) | 2026-11-24 | `SKILL.md` |
| [EF Core: applying migrations](https://learn.microsoft.com/en-us/ef/core/managing-schemas/migrations/applying) (`dotnet ef migrations bundle`, `dotnet ef migrations script --idempotent`, EF Core 9 lock and pending-model exception, `has-pending-model-changes`, separate identity, replicas, `EnsureCreated`, SQLite) | ms.date 2026-08-05 | 2026-11-24 | `SKILL.md` |
| [Fowler (Sato), ParallelChange](https://martinfowler.com/bliki/ParallelChange.html) (expand, migrate, contract) | 2014-05-13 | 2026-11-23 | `SKILL.md` |
| [EF Core: choosing a testing strategy](https://learn.microsoft.com/en-us/ef/core/testing/choosing-a-testing-strategy) (test against the real database; in-memory provider discouraged) | updated 2026-06-26 | 2026-11-23 | `SKILL.md` |
| [ASP.NET Core integration tests](https://learn.microsoft.com/en-us/aspnet/core/test/integration-tests) (`WebApplicationFactory`; SQLite "recommended" for in-memory testing; the mock authentication sample issues only a name claim; the SQL Server section's `UseInMemoryDatabase` typo) | ms.date 2026-10-23 | 2026-11-24 | `SKILL.md` |
| [Testcontainers](https://testcontainers.com/) (throwaway databases, .NET supported, needs Docker) | current | 2026-11-23 | `SKILL.md` |
| [GitHub: deployments and environments](https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments) (required reviewers public-only on Free, Pro and Team; environment secrets public-only on Free) | current | 2026-11-23 | `SKILL.md` |
| [GitHub: manually running a workflow](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/manually-run-a-workflow) (write access; workflow on the default branch) | current | 2026-11-24 | `SKILL.md` |
| [GitHub's plans](https://docs.github.com/en/get-started/learning-about-github/githubs-plans) (protected branches in private repos listed under Pro and Team, not Free; deployment protection rules for private repos under Enterprise; rulesets by plan not stated, nor on the [protected branches](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches) and [rulesets](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets) pages) | current | 2026-11-24 | `SKILL.md` |
| [OpenTelemetry status](https://opentelemetry.io/status/) (.NET traces, metrics and logs stable) and [profiles alpha](https://opentelemetry.io/blog/2026/profiles-alpha/) | no date shown (watch: profiles leaving alpha) | 2026-11-23 | `SKILL.md` |
| [.NET observability with OpenTelemetry](https://learn.microsoft.com/en-us/dotnet/core/diagnostics/observability-with-otel) (`ILogger`, `Meter`, `ActivitySource`; Aspire Service Defaults) | updated 2026-09-22 | 2026-11-23 | `SKILL.md` |
| [Google SRE book](https://sre.google/sre-book/monitoring-distributed-systems/): monitoring (golden signals, actionable pages, symptoms over causes; black-box vs white-box, verbatim 2026-11-24) and [SLOs](https://sre.google/sre-book/service-level-objectives/) | 2016 | 2026-11-23 | `SKILL.md` |
| [US-CERT Data Backup Options](https://www.cisa.gov/sites/default/files/publications/data_backup_options.pdf) (3-2-1) | 2012 | 2026-11-23 | `SKILL.md` |
| [NIST glossary: RPO](https://csrc.nist.gov/glossary/term/recovery_point_objective) and [RTO](https://csrc.nist.gov/glossary/term/recovery_time_objective) (SP 800-34 Rev. 1) | 2010 | 2026-11-23 | `SKILL.md` |
| [NIST CSF 2.0](https://nvlpubs.nist.gov/nistpubs/CSWP/NIST.CSWP.29.pdf) (PR.DS-11) | 2024-02 | 2026-11-23 | `SKILL.md` |
| [CISA #StopRansomware Guide](https://www.cisa.gov/stopransomware/ransomware-guide) (offline, encrypted backups; test them) | Sept 2023 | 2026-11-23 | `SKILL.md` |
| [Azure SQL automated backups](https://learn.microsoft.com/en-us/azure/azure-sql/database/automated-backups-overview) (vendor: backups can't be downloaded; deleting the server deletes its databases) | ms.date 2026-11-10 | 2026-11-23 | `SKILL.md` |
| [C4 model: diagrams](https://c4model.com/diagrams) (context and container usually enough) | current | 2026-11-23 | `SKILL.md` |
| [Azure Well-Architected: architecture decision record](https://learn.microsoft.com/en-us/azure/well-architected/architect-role/architecture-decision-record) (which choices; append-only) | ms.date 2026-04-10 | 2026-11-23 | `SKILL.md` |
| [Nygard, Documenting Architecture Decisions](https://www.cognitect.com/blog/2011/11/15/documenting-architecture-decisions) (one or two pages; superseded, not deleted) | 2011-11-15 | 2026-11-23 | `SKILL.md` |
| [MADR](https://adr.github.io/madr/) (considered options; optional sections) | 4.0.0, 2024-09-17 | 2026-11-23 | `SKILL.md` |
| [Fowler, MonolithFirst](https://martinfowler.com/bliki/MonolithFirst.html) and [MicroservicePremium](https://martinfowler.com/bliki/MicroservicePremium.html) | 2015 | 2026-11-23 | `SKILL.md` |
| [.NET support policy](https://dotnet.microsoft.com/en-us/platform/support/policy/dotnet-core) and [STS for 24 months](https://devblogs.microsoft.com/dotnet/dotnet-sts-releases-supported-for-24-months/) (.NET 10 LTS and .NET 11 STS until 2028-11-14; .NET 8 and 9 ended 2026-11-10) | 2026-11 (watch: the next patch or release) | 2026-11-23 | `SKILL.md` |
