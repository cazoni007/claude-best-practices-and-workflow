# E-commerce and marketplaces: checkout and trust

For online shops, booking with payment, marketplaces and any flow that ends in a payment. The
payment's security (signatures, server-side amounts, webhooks, idempotency) is in
`secure-development` → `references/checklists.md`; this file is what the buyer sees. Before
reviewing or designing a checkout form, also read `forms.md` (its "How to check" too): its rules
apply to every checkout field.

Baymard Institute is a commercial research firm; its figures are cited with their date.

## Why people abandon (Baymard, list updated 2026-10-28)

Average documented cart abandonment: 70.22% (unweighted average of 50 studies, 2006–2025, range
55–84%). Reasons given by shoppers who abandoned during checkout (Baymard's survey):

| Reason | Share | Design answer |
|---|---|---|
| Extra costs too high (shipping, taxes, fees) | 40% | show them early, see "Total cost" |
| Delivery too slow | 20% | show delivery dates before checkout |
| Didn't trust the site with card details | 19% | see "Payment form" |
| Site wanted an account | 18% | guest checkout |
| Checkout too long or complicated | 17% | fewer fields and steps |
| Website errors or crashes | 17% | the states in `app-patterns.md`, tests |
| Returns policy not satisfactory | 13% | link it from cart and checkout |
| Couldn't see the total cost up front | 12% | see "Total cost" |
| Card declined | 10% | clear decline message, keep the data, offer another method |
| Not enough payment methods | 9% | the methods the local market uses |

Use them to rank fixes, not as targets: the shares come from a survey and overlap.

## Checkout

- **SHOULD** Guest checkout as the most prominent option: a button labelled with the word
  "Guest", at the top of the choice (Baymard: 47% of sites fail this). Offer to create an account
  on the confirmation page, where the data is already filled.
- **SHOULD** Fewer fields: Baymard found an average checkout of 5.1 steps and 11.3 fields (2024)
  and that "most sites need only 8 form fields". How: one name field instead of first + last,
  Address Line 2 behind a link, coupon code and a different billing address behind toggles
  ("same as shipping" by default also meets WCAG 3.3.7).
- **MUST** The data entered survives a declined card, a validation error or going back a step
  (WCAG 3.3.7; Baymard lists card declines at 10%).
- **MUST** Every checkout field passes `forms.md`'s floor; check it field by field, also when
  reviewing from code: required fields marked on screen and with `required` (3.3.2; validation
  that only runs on submit is not a marking), an `autocomplete` token on address and contact
  fields (1.3.5), error text that says how to fix it and is tied to its field. Details and the
  marking style by context: `forms.md`.

## Total cost

- **SHOULD** Shipping, taxes and fees visible before checkout, on the product or cart page, not
  revealed at the last step (Baymard: 40% and 12% above; NN/g trustworthy design: up-front
  disclosure).
- **SHOULD** Prices in the buyer's currency and format; the final total and what it includes
  stated next to the pay button.

## Payment form

- **SHOULD** Visually encapsulate the card fields: a bordered box or a distinct background, with
  one or two card or lock icons inside (Baymard: perceived security, 19% abandon over card trust in
  2025). Perceived security is what the buyer judges by, not the encryption they can't see.
- **MAY** A trust seal near the card fields; Baymard's 2013 survey found 49% had no preference
  among seals (and discloses the best-known seal's parent as a past client): a weak lever, not a
  fix.
- **SHOULD** When a hosted payment page or iframe is used (often the right call for PCI DSS scope:
  `project-audit` → `references/classify.md`), say so before the redirect and keep the shop's
  name visible, so the jump doesn't look like phishing (the kit's advice, no study behind it).

## Trust (shops and marketplaces)

NN/g's trustworthy design factors: design quality, up-front disclosure (fees and shipping before
the buyer commits), comprehensive and current content, connection to the rest of the web.

- **SHOULD** Real contact details, returns and shipping policy, and who is behind the shop, one
  click away from every page.
- **SHOULD** Reviews and ratings from outside the site carry more weight than the shop's own
  testimonials (NN/g, same article). No verified source in this kit on how to display ratings or
  on marketplace seller trust: say so if asked, don't invent numbers.
- **MUST** No fake urgency, fake scarcity, fake reviews or pre-ticked extras: they deceive buyers
  and can be illegal where the users live (check the users' countries in `project-audit` →
  `references/classify.md`).

## How to check

Buy something as a guest on a phone, timing it and counting fields and steps; trigger a card
decline (the provider's test cards) and confirm nothing is lost; check the total shown first
against the total charged; tab through the payment step with the keyboard. In the code, follow
placing the order when it fails, including an error status returned without an exception: the
buyer must see the failure and keep the cart. An order lost in silence is worse than a visible
error.
