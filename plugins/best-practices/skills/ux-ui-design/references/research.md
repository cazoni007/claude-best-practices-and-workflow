# Usability testing and product metrics

How to find out whether a design works, in proportion to the project. A family business's site
gets three people trying it on their phones; a SaaS gets small tests every few weeks and a few
metrics.

## What usability means

ISO 9241-11, as quoted by W3C: usability is the "extent to which a product can be used by
specified users to achieve specified goals effectively, efficiently and with satisfaction in a
specified context of use". W3C adds that this covers accessibility only when the specified users
include disabled people, and that usability practice "often does not consider" them: invite them
or test with assistive technology too. ISO 9241-210 describes human-centred design (understand
the context, specify requirements, design, evaluate, repeat); the kit names it, it doesn't
detail it (iso.org wasn't readable when checked).

## Small qualitative tests (find problems)

- **SHOULD** About five users per round and as many small rounds as you can afford (NN/g, 2000):
  most problems show up with the first few people; fix them and test again. It holds for users
  who are alike: with two distinct groups, 3–4 each; with three or more, about 3 each.
- **SHOULD** Realistic tasks ("book a haircut for Saturday morning"), not instructions ("click
  Booking"); realistic participants (the actual users, not the team); think-aloud (they say what
  they're thinking); the facilitator watches and doesn't help (NN/g usability testing 101).
- **SHOULD** Note where people hesitate, misread or fail; rank by how many tripped and how badly;
  fix, then test the fix.
- Cheap versions for small clients: three people from the business's real customers on their
  own phones, remote over a video call with screen sharing, or a hallway test. Something beats
  nothing.

## Quantitative studies (measure)

- **SHOULD** About 20 users when the goal is a number with a usable margin of error (NN/g, 2006):
  task success rate, time on task, a satisfaction score. Run qualitative rounds first; measuring a
  design with obvious problems wastes the budget.
- **MAY** SUS (System Usability Scale, Brooke 1986): 10 statements × 5 answers, scored 0–100.
  Across about 500 studies the average is 68 (MeasuringU, a commercial firm). It is **not** a
  percentage, and it doesn't say what is wrong ("not intended to diagnose usability problems"):
  pair it with observation.

## Product metrics: HEART (Google, CHI 2010)

For apps with real usage. Five categories; pick only those that match the product's goals:

| Category | Measures | Example signals |
|---|---|---|
| Happiness | attitude: satisfaction, perceived ease | a short in-app survey, SUS |
| Engagement | how often and how deeply each user uses it | sessions per user per week |
| Adoption | new users of the product or a feature in a period | first booking in the first week |
| Retention | users still active later | active again after 30 days |
| Task success | effectiveness, efficiency, errors | checkout completion, time to finish, error rate |

- **SHOULD** Goals → signals → metrics: state the goal first, then a signal that is "sensitive and
  specific to the goal" (failure is often easier to spot: abandonment, undo, repeated errors),
  then the metric to watch. A metric with no goal behind it is noise.
- **MUST** Analytics and surveys follow the project's privacy rules: consent where the users'
  countries require it, no personal or health data in event names or URLs (method, Privacy;
  `secure-development` → personal data).

## How to check a test plan

Each task maps to a goal; participants match the real users; the number per group fits the
table above; the report lists problems ranked with what people did, not what the team assumed.
