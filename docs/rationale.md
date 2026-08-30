# Design rationale

Fast Delivery and Logistics — information management system prototype.
ATHE Level 7 Diploma in Computing Technologies, Unit 2, Task 4 / LO5.

This document records why the interface is the way it is: what the accessibility position is and
how it is enforced, which points of UK law shaped which decisions, why the driver's in-motion
lock has exactly one exception, where the three-click rule is met, and what the prototype does
not do.

---

## 1. Contrast, measured rather than asserted

Colour is defined once, in `src/tokens/tokens.ts`. `src/styles/tokens.css` is generated from it
by `npm run tokens` and is marked "do not edit by hand", so a colour cannot enter the stylesheets
without going through the token source.

`scripts/check-contrast.ts` reads that same source — not the compiled CSS, and not a
screenshot — and evaluates every pairing declared in `src/tokens/contrast-rules.ts` using the
WCAG relative-luminance formula. Each rule carries its own threshold: 4.5:1 where the pairing is
text, 3:1 where it is a border or a focus ring. The script counts failures and calls
`process.exit(1)` if there are any, so the check fails a build rather than printing a warning.
The same script then walks every `.css` file under `src/` and fails on any `px` font size.

The claim of WCAG 2.2 AA contrast is therefore enforced by a gate, not asserted in prose. Below
is the genuine output of `npm run test:contrast`.

```
WCAG 2.2 contrast — prototype token set

PASS  15.25:1 (min 4.5)  body on canvas  #14202B on #F4F6F8
PASS  16.52:1 (min 4.5)  body on surface  #14202B on #FFFFFF
PASS  14.55:1 (min 4.5)  body on surface-alt  #14202B on #EDF1F5
PASS   6.55:1 (min 4.5)  muted on canvas  #4A5A69 on #F4F6F8
PASS   7.10:1 (min 4.5)  muted on surface  #4A5A69 on #FFFFFF
PASS   6.26:1 (min 4.5)  muted on surface-alt  #4A5A69 on #EDF1F5
PASS   8.25:1 (min 4.5)  brand text on canvas  #0B4F6C on #F4F6F8
PASS   8.94:1 (min 4.5)  brand text on surface  #0B4F6C on #FFFFFF
PASS   8.94:1 (min 4.5)  label on brand fill  #FFFFFF on #0B4F6C
PASS  11.44:1 (min 4.5)  label on brand hover  #FFFFFF on #093E56
PASS   3.89:1 (min 3)  control border on surface  #75838F on #FFFFFF
PASS   3.59:1 (min 3)  control border on canvas  #75838F on #F4F6F8
PASS   6.03:1 (min 3)  strong border on surface  #586472 on #FFFFFF
PASS   5.05:1 (min 3)  focus ring on surface  #A85B00 on #FFFFFF
PASS   4.66:1 (min 3)  focus ring on canvas  #A85B00 on #F4F6F8
PASS   5.72:1 (min 4.5)  delivered pill  #1B6B3A on #E6F3EA
PASS   6.89:1 (min 4.5)  in-transit pill  #10557A on #E3EFF6
PASS   6.40:1 (min 4.5)  failed pill  #A32218 on #FBE9E7
PASS   5.62:1 (min 4.5)  exception pill  #8A5300 on #FCF0DC
PASS   7.15:1 (min 4.5)  pending pill  #414F5C on #E9EDF1
PASS   6.54:1 (min 4.5)  delivered text on surface  #1B6B3A on #FFFFFF
PASS   7.50:1 (min 4.5)  failed text on surface  #A32218 on #FFFFFF
PASS   6.33:1 (min 4.5)  exception text on surface  #8A5300 on #FFFFFF

WCAG 2.2 contrast — wireframe token set

PASS  17.40:1 (min 4.5)  body on canvas  #1A1A1A on #FFFFFF
PASS  17.40:1 (min 4.5)  body on surface  #1A1A1A on #FFFFFF
PASS  15.27:1 (min 4.5)  body on surface-alt  #1A1A1A on #F0F0F0
PASS   6.69:1 (min 4.5)  muted on canvas  #5C5C5C on #FFFFFF
PASS   6.69:1 (min 4.5)  muted on surface  #5C5C5C on #FFFFFF
PASS   5.87:1 (min 4.5)  muted on surface-alt  #5C5C5C on #F0F0F0
PASS  10.86:1 (min 4.5)  brand text on canvas  #3D3D3D on #FFFFFF
PASS  10.86:1 (min 4.5)  brand text on surface  #3D3D3D on #FFFFFF
PASS  10.86:1 (min 4.5)  label on brand fill  #FFFFFF on #3D3D3D
PASS  17.40:1 (min 4.5)  label on brand hover  #FFFFFF on #1A1A1A
PASS   5.33:1 (min 3)  control border on surface  #6B6B6B on #FFFFFF
PASS   5.33:1 (min 3)  control border on canvas  #6B6B6B on #FFFFFF
PASS  10.86:1 (min 3)  strong border on surface  #3D3D3D on #FFFFFF
PASS  17.40:1 (min 3)  focus ring on surface  #1A1A1A on #FFFFFF
PASS  17.40:1 (min 3)  focus ring on canvas  #1A1A1A on #FFFFFF
PASS   8.87:1 (min 4.5)  delivered pill  #3D3D3D on #E8E8E8
PASS   8.87:1 (min 4.5)  in-transit pill  #3D3D3D on #E8E8E8
PASS   8.87:1 (min 4.5)  failed pill  #3D3D3D on #E8E8E8
PASS   8.87:1 (min 4.5)  exception pill  #3D3D3D on #E8E8E8
PASS   8.87:1 (min 4.5)  pending pill  #3D3D3D on #E8E8E8
PASS  10.86:1 (min 4.5)  delivered text on surface  #3D3D3D on #FFFFFF
PASS  10.86:1 (min 4.5)  failed text on surface  #3D3D3D on #FFFFFF
PASS  10.86:1 (min 4.5)  exception text on surface  #3D3D3D on #FFFFFF
PASS  11.77:1 (min 4.5)  annotation label  #3D2E00 on #FFF3B0
PASS  13.21:1 (min 4.5)  annotation label on surface  #3D2E00 on #FFFFFF

Font scaling — no px font sizes

PASS  no px font sizes found (3 anti-pattern file(s) excluded)

Anti-patterns — must demonstrate the defect they name

PASS  uses a fixed px type scale  …/TrackDelivery.AntiPattern.module.css
PASS  uses a fixed px type scale  …/TodaysRun.AntiPattern.module.css
PASS  uses a fixed px type scale  …/Exceptions.AntiPattern.module.css

All checks pass
```

Forty-eight rules, all passing. In the prototype set the lowest text ratio is 5.62:1 against a
4.5:1 threshold and the lowest non-text ratio is 3.59:1 against a 3:1 threshold. Both keep
headroom, which matters because a token nudged darker or lighter later would trip the gate
rather than quietly slipping below AA.

**Both token sets are measured, not just the one the interface is judged in.** The wireframe
greyscale is a deliverable in its own right — it is what produces the Task 3b screenshots — so
holding it to a lower standard than the prototype would have left a graded artefact unverified.
The two sets share their token names, so the same rules run over each; the wireframe set clears
AA everywhere, at 5.33:1 in its tightest pair. Two further rules cover the annotation chrome,
the one place in that palette which deliberately carries hue so that a note *about* the design
reads as distinct from the design itself.

The anti-pattern stylesheets are the single exception to the `px` rule, and they are held to the
opposite standard: excluded from it, and asserted to break it. A fixed type scale is precisely
the failure they exist to demonstrate, so a teaching example that quietly became correct would
have stopped teaching anything.

---

## 2. WCAG 2.2 criteria addressed

Every entry below was checked against the file named.

| Criterion | How it is met | Where |
|---|---|---|
| **1.4.3 Contrast (Minimum)** — AA | Every text pairing in the token set measured at or above 4.5:1, gated in the build. | `src/tokens/contrast-rules.ts`, `scripts/check-contrast.ts` |
| **1.4.4 Resize Text** — AA | Every font size, spacing step and touch minimum is expressed in `rem`. `html` carries no `font-size` override, with a comment saying the user's browser setting must win. A build check fails on any `px` font size in any stylesheet. Tests then double the root font size on `/admin`, `/management` and `/driver` at 390px and assert both that the type actually grew — so a `px` layout cannot pass by ignoring the setting — and that the page still does not scroll sideways. | `src/styles/tokens.css`, `src/styles/global.css`, `scripts/check-contrast.ts`, `tests/e2e/verification-sweep.spec.ts` |
| **1.4.11 Non-text Contrast** — AA | Control borders, strong borders and the focus ring are measured against a 3:1 threshold in the same gate: 3.89:1, 3.59:1, 6.03:1, 5.05:1, 4.66:1. Status is never carried by fill alone — every pill pairs its colour with a word. | `src/tokens/contrast-rules.ts`, `src/components/atoms/StatusPill` |
| **2.1.1 Keyboard** — A | No custom pointer-only widgets. `Tabs` implements the WAI-ARIA pattern with roving `tabIndex` and arrow-key movement; `ConfirmDialog` traps Tab and Shift+Tab within the dialog, closes on Escape and returns focus to the opener. A Playwright test tabs from the top of the run sheet to a stop and opens it with Enter, without a pointer. | `src/components/molecules/Tabs/Tabs.tsx`, `src/components/molecules/ConfirmDialog/ConfirmDialog.tsx`, `tests/e2e/driver-constraints.spec.ts` |
| **2.4.1 Bypass Blocks** — A | Every one of the three templates renders a skip link ahead of its content, targeting `#main`, and every `<main>` carries `id="main"` and `tabIndex={-1}` so the jump actually moves focus. | `AppShell.tsx`, `AuthTemplate.tsx`, `DriverShell.tsx`, `src/styles/global.css` |
| **2.4.7 Focus Visible** — AA | A global `:focus-visible` rule paints a 2 px outline in the focus colour with a 2 px offset. The only three `outline: none` declarations in the codebase are on the three `main:focus` skip-link targets, which are reached programmatically and would otherwise draw a ring around the whole page. | `src/styles/global.css`, the three template CSS modules |
| **2.4.11 Focus Not Obscured (Minimum)** — AA | Both shells use a sticky header, so `scroll-padding-block-start: var(--s-8)` is set on the scroll container in each, reserving the header's band whenever the browser scrolls a focused element into view — by Tab, by the skip link or by an in-page anchor. | `AppShell.module.css`, `DriverShell.module.css` |
| **2.5.7 Dragging Movements** — AA | Two places could have depended on a drag, and neither does. Stop reordering is by "Move up" and "Move down" buttons with no drag interaction offered at all — met by construction, not by a fallback. The signature canvas is drawn by finger or stylus, but "Confirm without signature" records a valid proof of delivery with a single press, so signing is never the only path. | `src/components/organisms/RouteBuilder/RouteBuilder.tsx`, `src/components/molecules/SignaturePad/SignaturePad.tsx` |
| **2.5.8 Target Size (Minimum)** — AA | `--touch-min: 3rem` (48 px at the default root size) is the floor, applied by `Button size="touch"` and by `TouchTarget` for anything smaller. The 48 px minimum is asserted in both dimensions on every visible button and link on every driver route at 390 × 844, with no carve-out — the skip link was given `min-block-size` precisely so it would not need one. | `src/styles/tokens.css`, `Button.module.css`, `src/styles/global.css`, `tests/e2e/driver-constraints.spec.ts` |
| **3.3.2 Labels or Instructions** — A | `FormField` is the only way a control is labelled. It renders a visible `<label>` (or a `<fieldset>` / `<legend>` for grouped controls), joins the hint and the error to the control with `aria-describedby`, and sets `aria-invalid` when an error is present. A placeholder is never used as a label. | `src/components/molecules/FormField/FormField.tsx` |

Two supporting measures sit behind these. Icons are always `aria-hidden` and never carry meaning
alone (`src/components/atoms/Icon/Icon.tsx`), so anything an icon marks also has a visible word.
And every story runs through axe with `a11y: { test: 'error' }` in `.storybook/preview.tsx`, so
an accessibility violation fails `npm run test:stories` rather than appearing as an advisory
panel nobody opens.

---

## 3. How UK law shaped specific decisions

### Health and Safety (Display Screen Equipment) Regulations 1992

The regulations govern work with display screen equipment, and a driver at the wheel cannot be
asked to work a screen. That single fact produced three distinct decisions.

**The vehicle-in-motion state.** `src/motion/motionContext.tsx` holds one piece of state:
whether the vehicle is moving. `DriverShell` reads it and, while it is `in-motion`, renders
`MotionOverlay` *instead of* the page — the children are unmounted, not merely covered — and
withdraws the bottom action bar entirely. The overlay shows the next stop, the town and postcode,
the estimated arrival, the order reference and the drops remaining. It states the reason on
screen: "Every control except the call to the control room is switched off until you stop, under
the Health and Safety (Display Screen Equipment) Regulations 1992."

Two details matter. The controls that are suspended are still *drawn*, disabled and marked
`aria-disabled`, so a paused round reads as paused rather than broken, and assistive technology
reports the same restriction the screen shows. And the guarantee is behavioural rather than
visual — `MotionOverlay` has no `position: fixed`, so nothing in the CSS would stop a stray
control being painted beside it. That is why it is proven by test rather than by stylesheet
(§4 below).

**No driver screen requires typing.** Four routes — `/driver`, `/driver/stop/:id`,
`/driver/pod/:id`, `/driver/exception/:id` — are swept for `input` (other than radio, checkbox
and hidden), `textarea` and `contenteditable`, and the count must be zero. The sweep is run
twice: once against the routes with unresolvable ids, so the empty states are covered, and again
against a real open stop resolved from the run sheet, so the populated screens are covered too.
A driver standing at a locked gate with parcels in both hands cannot use a keyboard, and a
keyboard on a moving vehicle is worse than useless.

**Preset grids in place of a keyboard.** Because typing is out, the two things a driver must
capture are captured by tapping. `EXCEPTION_PRESETS` in `src/data/reference.ts` gives six
reasons — Nobody in, Cannot access, Parcel damaged, Address wrong, Refused, Vehicle problem —
each a 48 px target with a label and a hint. `RECIPIENT_PRESETS` gives four recipient kinds —
Resident, Neighbour, Reception, Left in safe place — so UR-16 is satisfied at the kerbside
without a keyboard.

There is a second benefit the design did not have to pay for. Because the same six presets are
used by the customer's Report an Issue screen and by the management exception queue, a problem
reported at the door and a problem reported by a customer are counted as the same thing, and the
management donut chart can break complaints down by reason at all. A free-text note would have
produced prose nobody can aggregate.

### Equality Act 2010

The duty to make reasonable adjustments is a design constraint from the first commit, not a
retrofit.

- **Contrast** is measured from the token source and gated in the build (§1), so a low-vision
  user is not dependent on anybody remembering to check.
- **Font scaling** works because every size is in `rem` and `html` has no `font-size` override.
  A user who sets their browser to 200 % gets 200 %. The `px`-font-size scan exists to keep it
  that way as the codebase grows.
- **Keyboard operability** extends to the in-cab screens, not just the desk ones: the run sheet
  is tabbed and a stop opened with Enter, with no pointer involved.
- **Icons are never used alone.** `Icon` is unconditionally `aria-hidden`, with a comment saying
  so, which forces every meaningful glyph to sit beside a visible word. Status pills, navigation
  entries, alerts and buttons all carry text.
- **Dragging is never the only path** (SC 2.5.7 above), which matters for tremor, limited
  dexterity and switch access.

### UK GDPR and the Data Protection Act 2018

Two principles drove concrete screen decisions: data minimisation, and purpose limitation
expressed as role-scoped access.

**Data minimisation on customer-facing screens.** A recipient tracking a parcel needs to
recognise the van at the kerb. They do not need to be able to contact the driver. So
`TrackDelivery` shows the driver's **first name only** and the **vehicle registration**, and
nothing else: `driver.name.split(' ')[0]` at `TrackDelivery.tsx:73`, with the field labelled
"Your driver (first name)". The surname, the mobile number and the driver's own position are
withheld. The screen says so in plain words rather than leaving it to be inferred.

This is asserted, not merely intended. `tests/e2e/customer-journey.spec.ts` names the driver on
that account's run and their mobile number as constants, reads the whole rendered body, and
requires both to be absent — then requires the forename and the registration to be present, so
the test cannot pass by rendering nothing.

**Role-scoped data access.** Each role's routes sit behind `RequireSession`, which admits that
role and nobody else: a signed-out visitor goes to `/login` with the address they wanted carried
in location state, and a signed-in user of the wrong role is put on their own landing screen
rather than thrown out. Within a role, the data itself is scoped by account. The supplier's
consignment list is gathered by the account's own supplier id — eight of sixty orders reach the
demo supplier's screen, out of forty-five orders that belong to a supplier at all, so the filter
is demonstrably real and not accidental. A customer sees the three orders on their account, out
of sixty. Deep-linking another account's order is refused outright: the Report an Issue screen
reports "That delivery is not on your account" and renders neither the reference nor the reason
controls, so a guessed address discloses nothing at all.

**Retention.** Demo data is held in `localStorage` in an envelope stamped with the time it was
saved, and `load()` discards and clears anything 24 hours old or older
(`src/store/persistence.ts`). Nothing is kept indefinitely, and nothing leaves the browser.

**Accounts are deactivated, never deleted.** `UserManagement` offers Deactivate rather than
Delete, behind a confirmation, because an audit trail needs the record of who did what to
survive the closing of an account.

### Copyright, Designs and Patents Act 1988

Map imagery is somebody else's work and is used under licence.

The maps in `public/maps/` are derived from the OpenStreetMap standard tile rendering, retrieved
from `tile.openstreetmap.org` and recoloured locally with `sharp` — desaturated and lightened —
so the basemap sits behind the interface rather than competing with it. OpenStreetMap data is
available under the Open Database Licence (ODbL), which requires attribution, and requires a
derived rendering to be identified as derived. Both obligations are met by a single line
displayed beneath every map:

> Map data © OpenStreetMap contributors (ODbL). Tiles recoloured.

The attribution is a constant, `MAP_ATTRIBUTION`, defined in `MapPanel.tsx` and rendered in the
`<figcaption>` on every instance. It survives the wireframe fidelity switch: when the image
itself is replaced by a grey placeholder, the attribution is still printed, because it is a
licence condition rather than a design flourish. `public/maps/ATTRIBUTION.txt` records the source
and the modification in full.

**The choice to avoid a source that required a key.** The original design named CARTO's Positron
basemap. During the build, CARTO's anonymous tile endpoints were found to be returning imagery
watermarked "API KEY REQUIRED" — usable-looking at a glance, but in fact a licensing refusal
rendered into the pixels. Shipping it would have meant distributing imagery the project has no
right to use, and papering over the watermark would have been worse. The source was changed to
OpenStreetMap standard tiles, which are freely licensed under the ODbL, and the Positron-like
appearance was recovered by local recolouring instead. Every reference to CARTO was removed from
the source, the scripts and the public assets.

---

## 4. Why the emergency call survives the in-motion lock

While the vehicle is moving, the driver interface withdraws everything. Everything except two
controls: the header toggle that says the vehicle has stopped, and "Call control room".

The reasoning is that a safety mechanism must not become a safety hazard. The point of the
in-motion lock is that a driver should not be operating a screen at the wheel — but the situation
in which a driver most needs to reach somebody is precisely the situation the lock is designed
for: a breakdown, a collision, a blocked road, a medical problem, a threatening incident at a
delivery point. If the lock also removed the means of summoning help, it would be safest exactly
when it is least safe. A driver who could not call the control room from the screen would either
be stranded or would defeat the lock, and a control people defeat is not a control.

So the exception is drawn as narrowly as it can be. There is one live call button, it goes to one
place — the control room, not a keypad, not a contact list — and the number is printed beneath
it in text so it remains legible if the call itself fails. The motion toggle stays live for the
same reason in reverse: a driver who has stopped must be able to say so and get the interface
back.

This is enforced rather than trusted. `tests/e2e/driver-constraints.spec.ts` carries two in-motion
tests. The first asserts that no enabled `button` on the page carries a label outside the
permitted set. The second is the stronger form: it enumerates every live control of any kind —
enabled buttons, links, inputs, selects, textareas, anything with `role="button"` or
`role="link"`, and anything with `tabindex="0"` — collects their text, and requires the remainder,
after removing the toggle and the call, to be an empty list. The one control that is neither of the two is the
shell's skip link, and it is not waved through: the test asserts its `href` is a same-page
fragment, proving it cannot leave the summary view.

That test exists because the guarantee is behavioural. `MotionOverlay` is not `position: fixed`,
and nothing in the CSS prevents a page control from being drawn beside it; the guarantee comes
from `DriverShell` unmounting its children and dropping the action bar while the vehicle moves.
A claim about behaviour has to be proven at runtime, so it is.

---

## 5. Where the three-click rule is met

Every primary task sits within three clicks of its role's landing screen. The full tables are in
the README; this section records the worst case for each role — the task that comes closest to
the limit — and how it stays inside it.

| Role | Landing screen | Worst-case primary task | Clicks |
|---|---|---|---|
| Administrator | `/admin` Active deliveries | Amend a booking: reference in the row → Amend → Save changes. Ordering a run and deactivating an account are also 3. | 3 |
| Management | `/management` Performance | Settle an exception: Exceptions → Resolve on the entry → Resolve in the confirmation. | 3 |
| Supplier | `/supplier` Consignments | Arrange a collection then print its labels: Arrange a collection → Submit pickup request → Print the labels for this collection. | 3 |
| Customer | `/customer` Track a delivery | Report a problem with a delivery other than the one being tracked: Previous deliveries → Report a problem in the row → the reason. | 3 |
| Driver | `/driver` Today's run | Complete a delivery: stop card → Delivered → Confirm delivery. | 3 |

One path exceeds three, and it is recorded rather than hidden: a driver reporting a problem takes
four taps — the stop, Problem, the reason, then "Save the problem".

It used to be three. The run sheet carried a "Report a problem" action in its bottom bar, which
opened the screen against whichever stop came next. That met the rule on a technicality and was
the wrong design: a problem belongs to a stop, and an action that has to guess which stop is
meant will eventually guess wrong, in a cab, against the wrong consignment. The slot now holds
the driver's Profile, which is also the only route to a sign out — the cab screens carry no
navigation of their own, so before it there was no way to leave the session at all.

The rule is a design discipline, not a score to protect. Where holding it would have meant a
worse interface, the count is reported honestly instead.

Four design decisions were made specifically to hold the line.

**Amend edits in place.** `BookingDetail` does not navigate to a separate edit screen; Amend
swaps the facts panel for the same form the booking was taken on. A separate screen would have
made amending a four-click task.

**On the customer's problem screen, choosing the reason sends the report.** The preset grid's
`onSelect` raises the exception directly; there is no separate Submit. The optional note comes
first, so choosing a reason is genuinely the last act, and reporting a problem against another
delivery lands on exactly three clicks. The driver's problem screen keeps a separate "Save the
problem" step, because the driver may also attach a photograph after choosing a reason — which is
why that task is three taps by the run sheet's own "Report a problem" action rather than by way
of the stop.

**Confirmations are counted, not excused.** Resolving an exception and deactivating an account
both require a confirmation dialog, and that confirmation is counted as a click. Both tasks land
on exactly three. The confirmation was kept because closing an exception or an account by a stray
tap would quietly destroy a record; the screens were arranged around it rather than the rule
being bent to accommodate it.

**Proof of delivery is pre-set, not gated.** The recipient defaults to "Resident" and the
signature is optional, so the third tap — Confirm delivery — is reachable immediately. A required
signature would have added a fourth. That the signature is optional is also what satisfies SC
2.5.7, so the accessibility requirement and the three-click requirement point the same way here.

The driver's three-tap delivery, the four-tap problem report, the way back out of a stop and the
route to a sign out are all asserted by Playwright rather than counted by hand.

---

## 6. Known limitations

This is a prototype for reviewing an interface. The following are real limits, recorded honestly.

**Scope**

1. **No backend, no API, no database.** Everything is in memory, seeded deterministically. There
   is no server-side validation, no concurrency, no error handling for a network that does not
   exist.
2. **No authentication and no authorisation.** The route guards demonstrate role scoping in the
   client only; a real system would enforce it on the server, and nothing here would stop someone
   editing the store in browser dev tools.
3. **Persistence is one browser, 24 hours.** `localStorage` under `fdl.demo.v1`, discarded when a
   day old. Nothing is shared between machines or users.
4. **Downloads produce nothing.** Every Download control on Reports, Labels and User Management
   is a mock, labelled as such visually and to screen readers.
5. **The doorstep photograph is mocked.** `PhotoCapture` never touches the camera; it renders the
   affordance and a placeholder image so the flow can be judged.
6. **Maps are three static images, not a map service.** There is no panning, zooming, routing or
   live vehicle position, and the prototype calls no external service.

**Data**

7. **The seed is a fixed week around a reference date of 28 August 2026.** New bookings are
   stamped with that reference date rather than the wall clock, deliberately, so the dataset stays
   deterministic and tests can assert exact figures.
8. **Some derived management figures are technically correct but not informative.** The
   repeat-booking rate computes as 100 % over the full week, because of the way the seed
   distributes orders across accounts. It is a cosmetic weakness in the demonstration data rather
   than a fault in the calculation.
9. **The demo customer account has no settled work.** `cus-01` holds three orders — two booked,
   one collected — so the customer's Delivery History shows no delivered or failed delivery, and
   the proof-of-delivery record is never seen from the customer's side. Delivered and failed work
   exists elsewhere in the seed and is visible on the administrator and management screens.

**Testing and tooling**

10. **The `px` font-size scan checks one thing narrowly.** It matches the `font-size:` longhand on
    a single line. A `font:` shorthand, or a value broken across lines, would slip past it. It
    catches the realistic mistake, not every possible one.
11. **The contrast gate covers both token sets.** It originally measured only the prototype
    palette, leaving the wireframe greyscale unverified even though it is what produces the
    Task 3b screenshots. Both sets now run the same rules — they share their token names — plus
    two rules for the annotation chrome, the one place that deliberately carries hue. The
    wireframe set clears AA everywhere, at 5.33:1 in its tightest pair. The anti-pattern
    stylesheets are excluded from the `px` rule and are instead asserted to *break* it, since a
    fixed type scale is the failure they exist to demonstrate.
12. **Storybook anti-pattern stories are built, for three screens.** The driver run sheet, the
    management exception queue and the customer tracking screen each have a deliberately-bad
    sibling under **Anti-patterns**. They are separate components rather than props on the real
    ones, because the violations are structural. Three screens is not every screen: the supplier
    and administrator journeys have no counter-example, and the comparison is qualitative rather
    than measured.
13. **Accessibility testing is automated plus manual inspection, not an audit.** axe runs over
    every story at error severity and the criteria in §2 were each checked against the code, but
    no screen-reader user has tested the prototype, and automated tooling cannot certify WCAG
    conformance on its own.

**Design decisions that read as limits**

14. **Route reordering is a planning aid, not a dispatch action.** Ordering the stops on a run
    changes the run record; it does not notify a driver, because there is nothing to notify.
15. **The wireframe fidelity is a demonstration of the design system, not a second product.** It
    swaps colour for greyscale, real copy for deterministic placeholder text and images for
    placeholders, so the structure can be reviewed without the styling arguing for it.
