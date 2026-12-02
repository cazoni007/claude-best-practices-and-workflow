# Native and hybrid mobile apps

For apps installed from a store: native (Swift, Kotlin) or hybrid (Ionic/Capacitor, React
Native, Flutter). A website seen on a phone is `mobile-patterns.md`. App screens also use
`app-patterns.md` (states, tables, onboarding) and `forms.md` (forms, login). Levels as in the
method.

## Follow each platform

- **SHOULD** Follow the conventions of the platform the app runs on (Jakob's law: people spend
  most of their time in other apps). A hybrid app runs on two platforms: check its navigation,
  back behavior and controls on an iPhone and on an Android phone, not only in the browser.
- **SHOULD** Tab bar for navigation between sections, never for actions; don't hide or disable
  tabs; short labels; fewer tabs are easier (Apple HIG, tab bars). An action ("New", "Scan")
  goes in the screen's content or toolbar.

## Store rules that are design rules

They decide screens, so plan them with the first design, not when the store rejects the build.
Apple's wording below was read verbatim on the page ("Last Updated: October 16, 2026"). Quote a
guideline number only from this list or the page itself.

- **MUST** If the app lets people create an account, they can delete it **inside the app**
  (Apple 5.1.1(v); Google Play: an in-app path plus a web link that works without reinstalling,
  enforced since 2024-05-31). Design it as a findable screen (account or settings), with its
  consequences said in plain words.
- **SHOULD** No login wall when the app has no significant account-based features: let people
  use it first (Apple 5.1.1(v)); ask for an account when a feature needs one.
- **MUST NOT** Force consent to data the feature doesn't need, or require enabling push
  notifications, location or tracking to use the app (Apple 5.1.1(iv), 5.1.2(i)). Offer an
  alternative to people who say no.
- **SHOULD** Ask for a permission in context, when the feature that needs it is used, not all at
  launch; when the system says a rationale is due, explain first in the app's own screen; if
  denied, keep working with less (Android, "Request runtime permissions": "gracefully degrade";
  don't nag or push people to settings).
- **SHOULD** Permission texts (iOS purpose strings) say exactly what the data is used for (Apple
  5.1.1(ii): "clearly and completely"); prefer the system photo picker or share sheet over full
  access to photos or contacts (5.1.1(iii)).
- **SHOULD** If a third-party login (Google, Facebook...) is the app's primary account, also
  offer an equivalent login that collects only name and email, lets people keep their email
  private and doesn't track them for ads without consent (Apple 4.8; exceptions include the
  company's own account system and apps for an existing school, company or government account).
- **SHOULD** A hybrid app is more than the client's website in a frame. Apple 4.2: "Your app
  should include features, content, and UI that elevate it beyond a repackaged website." A
  client who only wants to be on people's phones needs a responsive site, not an app (4.2.2:
  "apps shouldn't primarily be marketing materials, advertisements, web clippings, content
  aggregators, or a collection of links").
- **MUST** Physical goods or services used outside the app (a shop's clothes, a booking) are
  paid with the shop's own methods, not Apple's in-app purchase. Apple 3.1.3(e): "you must use
  purchase methods other than in-app purchase to collect those payments, such as Apple Pay or
  traditional credit card entry." In-app purchase is for digital content used in the app.

## Touch, text and gestures

WCAG applies to apps through WCAG2ICT (W3C Group Note 2025-12-11, informative: most criteria
apply "with either no or minimal changes"), so `accessibility.md` is the floor here too.

- **SHOULD** Touch targets 44×44 pt on iOS (Apple HIG default; 28×28 pt minimum) and 48×48 dp on
  Android (Android accessibility guide). The WCAG floor (2.5.8, 24×24) still applies to small
  secondary controls.
- **MUST** Text follows the system text size up to 200% without cutting or overlapping (WCAG
  1.4.4 via WCAG2ICT; Apple HIG: Dynamic Type). Test with the largest setting.
- **MUST** An action done by a path or multi-finger gesture also works with a single tap (WCAG
  2.5.1); a swipe to dismiss also has a close button (Apple HIG, accessibility).
- **MUST** Screen readers can reach and name every control (VoiceOver on iOS, TalkBack on
  Android); icon-only buttons have a label (WCAG 4.1.2, 1.1.1).

## How to check

On a real iPhone and a real Android phone (or their simulators): go through the main task with
VoiceOver and with TalkBack; repeat with the largest text size; deny every permission and see
what still works; create an account and delete it from inside the app; measure targets in the
design file or with the platform's inspector (Xcode Accessibility Inspector, Android
Accessibility Scanner).
