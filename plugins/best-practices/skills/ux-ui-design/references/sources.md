# Sources

The external sources this skill relies on, the version used and when each was last checked
against the original. How to refresh one: open it, compare it with what the skill says, fix the
skill if the source changed, then update the date. `Checked` is a date or `unchecked`; the kit's
tests warn when a check is missing or older than 12 months.

| Source | Version | Checked | Used in |
|---|---|---|---|
| [WCAG 2.2](https://www.w3.org/TR/WCAG22/) | W3C Recommendation | 2026-11-14 (2.4.11, 2.5.8 and 2.3.3 levels; other criteria not one by one); 2026-11-17 (Understanding 3.3.7, 3.3.8, 1.3.5) | `SKILL.md`, `references/accessibility.md`, `references/forms.md`, `references/app-patterns.md`, `references/commerce.md`, `references/design-system.md`, `references/writing.md`, `references/native-apps.md`, `references/games.md` |
| W3C Understanding 2.3.3 (vestibular disorders) and technique C39 (`prefers-reduced-motion`) | WCAG 2.2 | 2026-11-14 | `references/accessibility.md` |
| Deque, automated accessibility coverage report (axe finds ~57% of issues by volume) | 2021 | 2026-11-14 | `references/accessibility.md` |
| [NN/g, Scrolling and attention](https://www.nngroup.com/articles/scrolling-and-attention/) (57% of viewing time in the first screenful) | 2018 | 2026-11-14 | `references/principles.md` |
| NN/g on carousels (2013 auto-forwarding test) | 2013 (Nielsen 2013-01-19; Pernice 2013-09-14, reviewed 2026-08-07) | 2026-11-23 | `references/principles.md`, `references/mobile-patterns.md` |
| NN/g on hamburger menus, scrolling, F-pattern and layer-cake scanning, dark mode | 2016, 2018, 2019, 2020 | 2026-11-23 | `references/principles.md`, `references/mobile-patterns.md` |
| Baymard on carousels and thumbnail strips (no page on product or category carousels as such) | | 2026-11-23 | `references/principles.md` |
| [Bringhurst via webtypography.net 2.1.2](http://webtypography.net/2.1.2) (45–75 characters) | | 2026-11-14 | `SKILL.md`, `references/principles.md` |
| [Core Web Vitals, web.dev](https://web.dev/articles/vitals) (LCP 2.5 s, INP 200 ms, CLS 0.1) | page updated 2024-10-31 | 2026-11-23 | `references/principles.md` |
| Cowan, working memory ≈ 4 chunks | BBS 24(1):87–114, 2001 | 2026-11-23 | `references/principles.md` |
| Fitts 1954, Hick 1952, Von Restorff 1933, Kurosu & Kashimura 1995, Pirolli & Card | original papers (Pirolli & Card 1999) | 2026-11-23 (bibliographic records) | `references/principles.md` |
| Material Design (48dp targets), Apple Human Interface Guidelines (44pt default, 28pt minimum) | HIG 2025-06-09; 48dp from Android's accessibility guide | 2026-11-23 | `references/principles.md` |
| Nielsen's 10 usability heuristics | 1994, updated 2020 | 2026-11-23 | `references/principles.md` |
| [GOV.UK form structure](https://www.gov.uk/service-manual/design/form-structure), [question pages](https://design-system.service.gov.uk/patterns/question-pages/), [validation](https://design-system.service.gov.uk/patterns/validation/) | form structure updated 2018-08-07 | 2026-11-17 | `references/forms.md` |
| [GOV.UK error message](https://design-system.service.gov.uk/components/error-message/) and [error summary](https://design-system.service.gov.uk/components/error-summary/) | Design System v6.2.0 (Jun 2026) | 2026-11-17 | `references/forms.md`, `references/writing.md` |
| [NN/g, Marking required fields in forms](https://www.nngroup.com/articles/required-fields/) (Budiu) | 2019-06-16 | 2026-11-17 | `references/forms.md` |
| NN/g on form errors: [error-message guidelines](https://www.nngroup.com/articles/error-message-guidelines/), [errors in forms](https://www.nngroup.com/articles/errors-forms-design-guidelines/), [placeholders](https://www.nngroup.com/articles/form-design-placeholders/) | 2023-05-14; reviewed 2024-12-12; 2014 (reviewed 2018) | 2026-11-17 | `references/forms.md` |
| NN/g app patterns: [data tables](https://www.nngroup.com/articles/data-tables/), [empty states](https://www.nngroup.com/articles/empty-state-interface-design/), [skeleton screens](https://www.nngroup.com/articles/skeleton-screens/), [progress indicators](https://www.nngroup.com/articles/progress-indicators/), [response times](https://www.nngroup.com/articles/response-times-3-important-limits/), [indicators and notifications](https://www.nngroup.com/articles/indicators-validations-notifications/), [confirmation dialogs](https://www.nngroup.com/articles/confirmation-dialog/), [user control and freedom](https://www.nngroup.com/articles/user-control-and-freedom/) | 2014–2024, several reviewed 2026 | 2026-11-17 | `references/app-patterns.md`, `references/ai-features.md` |
| NN/g [dashboards](https://www.nngroup.com/articles/dashboards-preattentive/) and [mobile onboarding](https://www.nngroup.com/articles/mobile-app-onboarding/) | 2017; 2020 | 2026-11-17 | `references/app-patterns.md` |
| Baymard: [cart abandonment](https://baymard.com/lists/cart-abandonment-rate), [checkout fields](https://baymard.com/blog/checkout-flow-average-form-fields), [guest checkout](https://baymard.com/blog/make-guest-checkout-prominent), [payment form security](https://baymard.com/blog/perceived-security-of-payment-form), [site seals](https://baymard.com/blog/site-seal-trust) (commercial research firm) | list updated 2026-10-28; 2024-06-26; 2023-01-17; 2016 with 2025 data; 2013 | 2026-11-17 | `references/commerce.md` |
| [NN/g, Trustworthy design](https://www.nngroup.com/articles/trustworthy-design/) | 2016 | 2026-11-17 | `references/commerce.md` |
| [NN/g, Design Systems 101](https://www.nngroup.com/articles/design-systems-101/) | 2021, reviewed 2026-08-27 | 2026-11-17 | `references/design-system.md` |
| [DTCG format](https://www.designtokens.org/tr/2025.10/format/) | 2025.10, Final Community Group Report (watch: next stable report) | 2026-11-17 | `references/design-system.md` |
| [Brad Frost, Atomic design ch. 2](https://atomicdesign.bradfrost.com/chapter-2/) | 2016 | 2026-11-17 | `SKILL.md`, `references/design-system.md` |
| [Microsoft Writing Style Guide, top 10 tips](https://learn.microsoft.com/en-us/style-guide/top-10-tips-style-voice) | 2026-07-02 | 2026-11-17 | `references/writing.md` |
| [GOV.UK clear language](https://guidance.publishing.service.gov.uk/writing-to-gov-uk-standards/writing-guidelines/clear-language/) | | 2026-11-17 | `references/writing.md` |
| [NN/g, OK-Cancel or Cancel-OK](https://www.nngroup.com/articles/ok-cancel-or-cancel-ok/) | 2008 | 2026-11-17 | `references/writing.md` |
| ISO 9241-11 definition of usability, via [W3C](https://www.w3.org/WAI/fundamentals/accessibility-usability-inclusion/); ISO 9241-210 named only | W3C page 2016; ISO edition unconfirmed (iso.org 403) | 2026-11-17 | `references/research.md` |
| NN/g: [5 users](https://www.nngroup.com/articles/why-you-only-need-to-test-with-5-users/), [quantitative studies](https://www.nngroup.com/articles/quantitative-studies-how-many-users/), [usability testing 101](https://www.nngroup.com/articles/usability-testing-101/) | 2000; 2006; reviewed 2026-07-15 | 2026-11-17 | `references/research.md` |
| [SUS via MeasuringU](https://measuringu.com/sus/) (commercial) | 2011 | 2026-11-17 | `references/research.md` |
| HEART framework (Rodden, Hutchinson, Fu) | CHI 2010 paper | 2026-11-17 | `references/research.md` |
| [Apple App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/) 3.1.3(e), 4.2, 4.8, 5.1.1(ii)–(v), 5.1.2(i) | "Last Updated: October 16, 2026" | 2026-11-24 (the whole page downloaded: 4.2, 4.2.2, 4.8, 5.1.1(ii)–(v) and 5.1.2(i) verbatim); 2026-11-18 (3.1.3(e) verbatim; 3.1.5 is cryptocurrencies, no (a)) | `references/native-apps.md` |
| [Google Play, account deletion requirements](https://support.google.com/googleplay/android-developer/answer/13327111) | enforced from 2024-05-31 | 2026-11-17 | `references/native-apps.md` |
| Android: [Request runtime permissions](https://developer.android.com/training/permissions/requesting), [Make apps more accessible](https://developer.android.com/guide/topics/ui/accessibility/apps) (48dp) | | 2026-11-17 | `references/native-apps.md` |
| Apple Human Interface Guidelines: accessibility, tab bars (read through the JSON endpoints, e.g. [accessibility.json](https://developer.apple.com/tutorials/data/design/human-interface-guidelines/accessibility.json)) | change logs 2025-06-09; 2026-06-08 | 2026-11-17 | `references/native-apps.md` |
| [WCAG2ICT](https://www.w3.org/TR/wcag2ict-22/) | W3C Group Note 2025-12-11 (informative) | 2026-11-17 | `references/native-apps.md`, `references/accessibility.md`, `references/games.md` |
| Guidelines for Human-AI Interaction (HAX; [paper](https://www.microsoft.com/en-us/research/publication/guidelines-for-human-ai-interaction/), [HAX Toolkit library](https://www.microsoft.com/en-us/haxtoolkit/library/)) | Amershi et al., CHI 2019 | 2026-11-17 | `references/ai-features.md` |
| [Google PAIR Guidebook](https://pair.withgoogle.com/guidebook-v2/) | v2, updated 2021-05-18 (named only, no chapter cited) | 2026-11-17 | `references/ai-features.md` |
| NN/g: [AI: first new UI paradigm in 60 years](https://www.nngroup.com/articles/ai-paradigm/), [prompt suggestions](https://www.nngroup.com/articles/prompt-suggestions/) | 2023; 2025 | 2026-11-17 | `references/ai-features.md` |
| EU AI Act art. 50 and 111(4) (Regulation (EU) 2024/1689 as amended by 2026/1744; details in `project-audit`'s sources) | art. 50 applicable 2026-08-02 | 2026-11-17 | `references/ai-features.md` |
| [Game Accessibility Guidelines](https://gameaccessibilityguidelines.com/full-list/) (basic / intermediate / advanced) | | 2026-11-17; 2026-11-24 (full list downloaded: no pause item; the motor/advanced timing item quoted in `games.md`) | `references/games.md` |
| [WAI-ARIA 1.2](https://www.w3.org/TR/wai-aria-1.2/) `aria-busy` | W3C Recommendation | 2026-11-24 (definition verbatim) | `references/ai-features.md` |
| [GOV.UK Service Standard, point 5](https://www.gov.uk/service-manual/service-standard/point-5-make-sure-everyone-can-use-the-service) | | 2026-11-24 (verbatim) | `references/forms.md` |
| [Xbox Accessibility Guidelines](https://learn.microsoft.com/en-us/gaming/accessibility/guidelines) | v3.2 (2023-06-08) | 2026-11-17 | `references/games.md` |
| [AbleGamers, Accessible Player Experiences](https://accessible.games/accessible-player-experiences/) | © 2022 | 2026-11-17 | `references/games.md` |
