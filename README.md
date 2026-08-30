# Fast Delivery and Logistics: information management system prototype

A React user interface prototype for a fictional UK logistics SME, built for the ATHE Level 7
Diploma in Computing Technologies, Unit 2 (Systems Development and User Experience).

It covers five roles (Administrator, Management, Supplier, Customer and Driver) across
twenty-two role screens, plus a sign-in screen and a not-found screen.

**Live:** https://ederborella.github.io/level-7-diploma-computing-technologies/

## What this is not

This is a user interface prototype and nothing beyond one. There is no server, no database and
no API: every screen reads an in-memory store built by `src/data/seed.ts`, and even the maps are
static images. The sign-in screen offers a role, not an identity check, and the password field is
never read. State lives in `localStorage` under `fdl.demo.v1` and self-clears after 24 hours.
Every Download control is a mock, labelled as one on screen and to screen readers, and the
doorstep camera yields a placeholder rather than calling `getUserMedia`.

The purpose is to let the interface, the information architecture and the accessibility of the
design be judged. It is not a working system and is not presented as one.

## Running it

Node and npm are required. `npm install` once, then:

| Command | What it does |
|---|---|
| `npm run dev` | Vite dev server at http://localhost:5173 |
| `npm run storybook` | Storybook 10 at http://localhost:6006 |
| `npm run build` | Type-check and build into `dist/` |
| `npm run lint` | oxlint over the source |
| `npm run test:unit` | Vitest unit tests (store, reducer, seed, analytics) |
| `npm run test:stories` | Stories run headless in Chromium, with axe at error severity |
| `npm run test:e2e` | Playwright journeys, at desktop and at a 390 × 844 handset |
| `npm run test:contrast` | Contrast and font-scaling check over the token source |
| `npm run tokens` | Regenerate `src/styles/tokens.css` from `src/tokens/tokens.ts` |

At the time of writing: 90 unit tests, 229 story tests, 176 Playwright tests across the two
viewports, and 48 contrast rules across both token sets, all passing.

Storybook holds 80 story files and two toolbar globals: **Fidelity** (prototype / wireframe) and
**Motion state** (stationary / in motion). Three stories under **Anti-patterns** are deliberately
bad versions of the driver run sheet, the exception queue and the customer tracking screen, each
rendering the same records as the screen it shadows so that only the design differs.

## Demo sign-ins

Choosing a role signs you in as that role's demonstration user. No credentials are checked.

| Role | Name | Lands on |
|---|---|---|
| Administrator | Tomasz Brennan | `/admin`, Active deliveries |
| Management | Ffion Pemberton | `/management`, Performance |
| Supplier | Saoirse Rowntree | `/supplier`, Consignments |
| Customer | Kwame Tulloch | `/customer`, Track a delivery |
| Driver | Aisha Whitcombe | `/driver`, Today's run |

Once signed in, a demonstration tab at the edge of the screen offers the other identities, a
reset and a sign out. Each role's routes are guarded, so a signed-in user who asks for another
role's address is returned to their own landing screen.

Every primary task sits within three clicks of the role's landing screen. Reporting a problem
takes the driver four taps rather than three, because a problem belongs to a stop and the driver
opens the stop first. That, the three-tap delivery and the way back out of a stop are asserted by
`tests/e2e/driver-constraints.spec.ts`.

## User requirements

What each role needs, as capabilities. Priority is the client's: high means the system cannot
replace the spreadsheet process without it.

| ID | Role | Requirement | Priority |
|:--|:--|:--|:--|
| UR-01 | Supplier | Suppliers shall be able to schedule bulk parcel pickups. | Medium |
| UR-02 | Supplier | Suppliers shall be able to generate unique shipping labels for each parcel. | Medium |
| UR-03 | Supplier | Suppliers shall be able to track the real-time status of their deliveries. | High |
| UR-04 | Management | Management shall be able to view delivery performance metrics (on-time rate, failed delivery rate) by driver and route. | Medium |
| UR-05 | Management | Management shall be able to view customer service metrics (complaints, repeat bookings) over a chosen period. | Medium |
| UR-06 | Management | Management shall be able to export reporting data for use outside the system. | Low |
| UR-07 | Administrator | Administrators shall be able to create and update delivery bookings on behalf of customers. | High |
| UR-08 | Administrator | Administrators shall be able to assign drivers to deliveries. | High |
| UR-09 | Administrator | Administrators shall be able to generate delivery routes for drivers. | High |
| UR-10 | Administrator | Administrators shall be able to monitor the status, location and documents of all active deliveries and drivers. | High |
| UR-11 | Customer | Customers shall be able to book a delivery and specify pickup and drop-off details. | High |
| UR-12 | Customer | Customers shall be able to track the real-time status of their delivery once booked. | High |
| UR-13 | Customer | Customers shall be able to view their delivery history. | Medium |
| UR-14 | Driver | Drivers shall be able to view their assigned delivery route and stop sequence. | High |
| UR-15 | Driver | Drivers shall be able to update the status of a delivery (picked up, in transit, delivered, failed) in real time. | High |
| UR-16 | Driver | Drivers shall be able to record proof of delivery (signature, photograph, recipient name). | High |
| UR-17 | Driver | Drivers shall be able to report delivery exceptions (access issues, damaged parcel) to administrators. | Medium |

## System requirements

The user requirements as technical characteristics, with the screen that carries each one. Every
file below also names its requirement in a comment, so the trace runs in both directions.

| ID | Requirement | Traces to | Where it is implemented |
|:--|:--|:--|:--|
| SR-01 | The system shall allow authenticated suppliers to schedule bulk parcel pickups and specify the required pickup details. | UR-01 | `pages/Supplier/SchedulePickup` |
| SR-02 | The system shall generate a unique shipping label and identifier for each parcel included in a delivery booking. | UR-02 | `pages/Supplier/Labels` |
| SR-03 | The system shall provide authenticated suppliers and customers with the current status of their deliveries. | UR-03, UR-12 | `pages/Supplier/Consignments`, `pages/Customer/TrackDelivery` |
| SR-04 | The system shall calculate and display delivery performance metrics, including on-time delivery rate and failed delivery rate, by driver and route. | UR-04 | `pages/Management/Performance`, `pages/Management/analytics.ts` |
| SR-05 | The system shall calculate and display customer service metrics, including complaints and repeat bookings, for a user-specified date range. | UR-05 | `pages/Management/CustomerService` |
| SR-06 | The system shall allow authorised management users to export reporting data in a commonly supported data format. | UR-06 | `pages/Management/Reports` (mocked download) |
| SR-07 | The system shall allow authorised administrators to create and amend delivery bookings on behalf of customers. | UR-07 | `pages/Admin/NewBooking`, `pages/Admin/BookingDetail` |
| SR-08 | The system shall allow authorised administrators to assign an available driver to a delivery. | UR-08 | `pages/Admin/AssignDriver` |
| SR-09 | The system shall generate a delivery route containing the assigned driver's deliveries in a defined stop sequence. | UR-09, UR-14 | `pages/Admin/RouteBuilderPage`, `store/reducer.ts` |
| SR-10 | The system shall provide authorised administrators with a view of the current status, location and associated documents of active deliveries and drivers. | UR-10 | `pages/Admin/ActiveDeliveries` |
| SR-11 | The system shall allow authenticated customers to create a delivery booking and provide pickup and drop-off details. | UR-11 | `pages/Customer/BookDelivery` |
| SR-12 | The system shall allow authenticated customers to view their previous delivery bookings and associated delivery information. | UR-13 | `pages/Customer/History` |
| SR-13 | The system shall allow authenticated drivers to view their assigned deliveries, route and stop sequence on a mobile device. | UR-14 | `pages/Driver/TodaysRun` |
| SR-14 | The system shall allow authorised drivers to update the status of an assigned delivery to picked up, in transit, delivered or failed. | UR-15 | `pages/Driver/StopDetail` |
| SR-15 | The system shall allow drivers to record proof of delivery, including a recipient name, signature and/or photograph. | UR-16 | `pages/Driver/ProofOfDelivery` |
| SR-16 | The system shall allow drivers to record delivery exceptions and make them immediately visible to authorised administrators. | UR-17 | `pages/Driver/ReportException`, `pages/Admin/Problems`, `pages/Management/Exceptions` |
| SR-17 | The system shall provide an interface that is usable on mobile and desktop devices without loss of core functionality. | UR-10, UR-14, UR-15, UR-16 | The layout throughout; every journey runs at both viewports (`playwright.config.ts`) |
| SR-18 | The system shall enforce role-based access controls so that users can only access functions and information allowed for their role. | All | `routes/RequireSession.tsx`, `routes/router.tsx`, `tests/e2e/role-access.spec.ts` |

Two limits are worth stating plainly. "Real time" in UR-03, UR-12 and UR-15 is simulated: the
prototype has no server, so a status change is reflected in the local store rather than pushed
between sessions. And SR-06 renders the export controls and their prototype notice without
producing a file.

## Driver constraints

The driver screens carry constraints that come from law rather than taste, and they are the
unusual part of this prototype. `docs/rationale.md` sets out the reasoning behind each.

- **Nothing is typed.** No text input, textarea or contenteditable element exists on any driver
  screen. The recipient is chosen from four presets and a problem from six, both in
  `src/data/reference.ts`. A test enumerates every typeable field on every driver route and
  asserts the count is zero.
- **Every target is at least 48 px in both dimensions**, including the skip link, asserted per
  control at 390 × 844.
- **While the vehicle is in motion the interface withdraws.** `MotionOverlay` replaces the
  content region, leaving exactly two live controls: the vehicle toggle and "Call control room".
  Everything else is drawn but disabled, so a paused round reads as paused rather than broken.
- **Nothing essential depends on dragging.** The signature canvas has an equal non-drag path, and
  stop reordering is by Move up / Move down buttons.
- **The run is workable by keyboard alone**, asserted from the top of the run sheet to an opened
  stop without a pointer.

## Map imagery

The three static maps in `public/maps/` derive from the OpenStreetMap standard tile rendering,
retrieved from `tile.openstreetmap.org` and recoloured locally with `sharp` so they sit behind
the interface rather than competing with it. They are therefore no longer the unmodified
OpenStreetMap rendering.

Map data is available under the Open Database Licence (ODbL). The attribution below appears
beneath every map in the interface, in both fidelities, without exception:

> Map data © OpenStreetMap contributors (ODbL). Tiles recoloured.

See `public/maps/ATTRIBUTION.txt` and `MAP_ATTRIBUTION` in
`src/components/molecules/MapPanel/MapPanel.tsx`.

## The data

All figures come from `buildSeed()` in `src/data/seed.ts`, which is deterministic against a
reference date of 28 August 2026.

| Records | Count |
|---|---|
| Orders | 60 (18 delivered, 15 in transit, 12 booked, 9 collected, 6 failed) |
| Customer accounts | 15 |
| Supplier accounts | 8 |
| Drivers | 12 |
| Vehicles | 6 |
| Runs, and stops across them | 12 and 57 |
| Exceptions | 20 (9 still open) |
| User accounts | 15 (5 flagged as demo sign-ins) |

## Layout

```
src/
  components/    atoms → molecules → organisms → templates → pages
  data/          seed.ts (the dataset), reference.ts (presets and place names)
  fidelity/      prototype vs wireframe fidelity switch
  motion/        the driver's vehicle-in-motion state
  routes/        the route table, role navigation and the session guard
  store/         reducer, context and the 24-hour localStorage envelope
  styles/        global.css and the generated tokens.css
  tokens/        the token source of truth, and the contrast rules
scripts/         token build, contrast check, map fetch and recolour
tests/e2e/       Playwright journeys, one file per role plus navigation and access
docs/            rationale.md
public/maps/     the three static maps and their attribution
```
