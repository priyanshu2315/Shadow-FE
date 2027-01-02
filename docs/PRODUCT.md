# MeetPilot | Product requirements and build brief

**Working name** MeetPilot · **Target** First usable release · **Platform** Responsive web app with cloud execution

## 1. Start here

Build a standalone application for people who use Bridge, a browser-based office meeting platform. A user signs in to MeetPilot, connects Bridge, pastes a meeting link, and schedules one call or a repeating series. The cloud runs the schedule even when the user's laptop is off. Each call gets its own result, timestamps, and optional summary.

**Instructions for the implementing Codex chat**

1. Read this file, the target repository's instructions, and the user's separate React and Node.js architecture documents. Follow those documents for code organization, conventions, dependencies and tooling. This file owns product behavior and acceptance criteria. Keep this project independent of StoryLM, RAG and any unrelated repository.
2. Inspect what already exists. Start implementing the first vertical slice in section 12 immediately. Reuse existing patterns. Do not stop after making a plan or static screens.
3. If the external architecture files or live credentials are missing, proceed with the available project conventions, the stack below and the simulated Bridge experience in section 11. Report any unresolved differences. Keep simulation visibly separate from live meetings.
4. Work through the acceptance tests in section 13. Provide setup instructions, example configuration with placeholders, test commands and a clear record of simulated versus live verification. Never request real passwords or private meeting URLs in chat.

**The first demo succeeds when** a new user can connect a test Bridge account, create a weekday schedule, see its next five dates, simulate two calls, open two different summaries, and change one Saturday link from a phone without touching any other date.

## 2. Scope and decisions

### Confirmed requirements

- Two separate sign-ins. MeetPilot has its own accounts. Bridge uses an employee ID or email and a password. Users manage the connection from inside MeetPilot.
- Bridge is reachable over the public internet. The user normally opens a direct meeting URL, checks the microphone, and clicks Join. A new Saturday URL arrives roughly two days before the event. Users paste it manually.
- A single screen supports one-time calls, weekdays and arbitrary combinations of weekdays. Users specify the date, local start and end times, microphone and camera preferences.
- Saving a valid schedule shows **Scheduled** immediately. Users can inspect each call in a series and read its own summary.
- Everything after saving runs in the cloud. Closing the browser, logging out of MeetPilot, or switching off the user's computer must not cancel a schedule.

### Live participation and product boundaries

The client wants access through the user's own Bridge account. Treat account authorization, who appears in the room, and whether the person attended as separate questions. For live automation, use an organization-approved integration with visible disclosure of assistant participation. Confirm how Bridge supports this before enabling live joining. The client has requested a personal participant identity, and acceptance of a disclosed assistant is still open. Do not mark that requirement resolved by a successful login.

Report the assistant's connection history. Never label a connection as proof that the user was personally present. If the user is addressed, an optional alert can help them join directly. Do not simulate a connection failure, play prerecorded footage as live presence, or automatically respond in the user's voice.

### Proposed defaults for the first release

These choices let implementation proceed and can be adjusted after client review.

| Decision | Default |
|---|---|
| User role | Individual user. Each user sees only their own account, schedules, calls and summaries. |
| Bridge connections | One active connection per user. Support reconnect, replace and disconnect. |
| Display timezone | Asia/Kolkata initially. Every schedule stores its own editable timezone. |
| Meeting duration | Suggest 30 minutes. Require an explicit end time before saving. |
| Microphone and camera | Both off. Display unavailable controls when a source is missing. |
| Summary | On by default in the form for a new schedule, can be switched off per schedule. Available only for permitted meeting content. |
| Overlapping meetings | Prevent overlapping enabled calls on the same Bridge account. Adjacent calls are allowed. |
| Scheduled end | Leave at the selected time or when the host ends the meeting, whichever comes first. |
| Notifications | In-app by default. Offer opt-in mobile alerts through an approved channel. |

**Later additions** include calendar import, multiple Bridge accounts, summary export, advanced search, team administration and advanced mention classification. No calendar integration, custom model training, RAG or agent framework is needed for the first release.

## 3. Technology choices

Use the user's existing React and Node.js architecture documents for implementation structure. No folder layout, layering rules or frontend/backend architecture are prescribed here.

| Purpose | Preferred technology |
|---|---|
| Web application | React, Vite, TypeScript |
| UI and icons | Tailwind CSS, shadcn/ui, Lucide React |
| Navigation, server data and local state | React Router, TanStack Query, Axios, Zustand where useful |
| Application runtime | Node.js, Express, TypeScript |
| Application authentication | Supabase Auth with email and password |
| Persistent data | PostgreSQL with Prisma |
| Scheduling and retries | BullMQ with persistent Redis. Persist schedules and call results in PostgreSQL. |
| Live updates | Socket.IO with refresh and reconnect recovery |
| Bridge interaction | Approved Bridge integration when available, otherwise Playwright for Node.js where authorized |
| Credential protection | Managed secret storage such as Google Secret Manager |
| Summarization | Approved transcript source and OpenAI API where permitted, with a simulated provider for development |
| Packaging and hosting | Docker and a cloud environment that supports long-running Node.js workers and Chromium |

Use one scheduling mechanism. The initial choice is BullMQ with a continuously available cloud worker. Ensure it can stay connected for the full meeting. The browser dashboard is never the timer. A second scheduling service is unnecessary for the first release.

## 4. Navigation and onboarding

### First session

1. Open **Sign in**. Offer **Create account** and **Forgot password**. Support email verification when enabled, password reset, sign out and session expiry.
2. After sign-in, show **Connect Bridge** with an explanation of account use, scheduled participation and how to disconnect. Returning users with a valid connection land on **Dashboard**.
3. Show the configured Bridge domain, employee ID or email, password with a visibility toggle, **Test connection** and **Save connection**. Use a configured, trusted Bridge origin. Never send credentials to a domain supplied in a meeting link.
4. Verify credentials before marking the connection **Connected**. Show a masked identifier, last verification time and **Create Scheduler**. A saved connection must never return the password to the browser.
5. If the test fails, keep the identifier, clear the password, and explain the next step. Distinguish invalid credentials, additional verification required and unavailable service. Editing a tested field invalidates that test.
6. Allow browsing existing schedules and history while disconnected. Disable activation of new schedules and provide a link to reconnect.

### Signed-in navigation

Use a sidebar on desktop and a collapsible navigation drawer on mobile. Keep **Create Scheduler** prominent. Highlight the active page and support direct links to schedule and call details.

| Page | What the user can do |
|---|---|
| Dashboard | See connection health, next call, today's calls, active calls, missing links, recent failures and recent summaries. |
| Create Scheduler | Create a one-time or repeating schedule and preview its next dates. |
| My Schedulers | Search by meeting name, filter by status, open details, edit, duplicate, pause, resume, skip or delete. |
| Meeting History | Browse individual calls across all schedules with date, schedule, result and summary filters. |
| AI Summaries | Open available summaries by call, search by meeting name or date, follow the link back to the call. |
| Bridge Integration | Test, reconnect, replace or disconnect Bridge. Show the effect on upcoming calls before confirming. |
| Settings | Update profile, timezone default, notification preferences and account password. |
| Sign out | End the MeetPilot web session while leaving active cloud schedules intact. |

Dashboard counts must distinguish **schedules** from **calls**. One weekday series creates one schedule and five calls in a full working week. Show the next action beside each problem, such as **Add link**, **Reconnect Bridge** or **View failure**.

## 5. Create Scheduler

The page uses a single form grouped into meeting details, recurrence, media and summary options, followed by a readable preview. Use **Create Scheduler** for a new record and **Save changes** for edits.

| Field | Required behavior |
|---|---|
| Meeting name | Required, trim whitespace, 1–120 characters. Example “Daily standup”. |
| Bridge meeting URL | Required for a one-time call and the first date of a series. Accept HTTPS links on approved Bridge meeting origins and paths. Preserve valid meeting parameters. Reject invalid links with an inline error. |
| Schedule type | One time or Recurring. Default to One time. |
| Meeting date / Start date | Required local calendar date. For a series, begin on the first selected weekday on or after this date. |
| Repeat on | Recurring only. Seven independent weekday choices, plus Weekdays and Every day shortcuts. Require at least one day. |
| Repeat until | No end date by default, or an inclusive last date. Distinguish this from the end time of each call. |
| Start time / End time | Required. Start must be in the future for a new one-time call. End must be later on the same local day for this release. |
| Timezone | Prefill from Settings. Show local time and timezone in the preview and on the detail page. |
| Link reuse | Recurring only. Choose **Same link every time** or **New link for each call**. Explain what happens if a link is missing. |
| Microphone / Camera | Separate switches, off by default. Show the actual available sources and disable unsupported choices. |
| Generate AI summary | Independent switch. Explain what content will be processed, who can view it and whether the source is available. |
| Notifications | Completion and failure alerts. Show name-mention alerts only when an authorized live caption source is available. |

### Preview and save

- Preview the next five valid local dates, or all remaining dates if fewer. Label each with time, timezone and link availability. Recompute when inputs change.
- For a weekday series, show a sentence such as “Every Monday to Friday, 10:00–10:30 AM IST, starting 4 January 2027.”
- Reject a series with no future dates, an end date before its start date or a conflict with another scheduled call. Identify the conflicting meeting and date. Validate on the server as well as in the form.
- During submission, disable repeat clicks. Repeated submissions of the same request must produce one schedule. Preserve entered non-secret values on a recoverable error.
- After persistence succeeds, show **Scheduled**, the next call, and **View schedule**. If future links are missing, also show **Upcoming links needed**. Never claim a call has joined until Bridge confirms it.

## 6. Recurrence and editing rules

### Example A — Daily standup

Start Monday 4 January 2027, Monday through Friday, 10:00–10:30 AM Asia/Kolkata, same link, microphone and camera off, summary enabled for permitted meetings. The first five calls are 4, 5, 6, 7 and 8 January. The next call is Monday 11 January. No weekend calls appear.

### Example B — Saturday town hall

Every Saturday, 9:45–10:35 AM Asia/Kolkata. Choose **New link for each call**. Paste the first link on Thursday 7 January for Saturday 9 January. Saturday 16 January appears as **Needs link**. On Thursday 14 January, open that date, paste its new URL, save and see **Scheduled**. The 9 January record stays unchanged.

### Rules for individual dates and the whole series

| Action | Expected result |
|---|---|
| Same link every time | Future dates inherit the series link unless a specific date has an override. |
| New link for each call | The initial link belongs to the first date only. Each later date requires its own link. Never reuse a previous date's link automatically. |
| Edit this call | Change the link, time or summary preference for that occurrence only. Revalidate conflicts. |
| Edit this and future calls | Apply changes from the selected future date onward. Preview affected dates and warn before replacing explicit overrides. |
| Skip this call | Mark exactly one occurrence **Skipped**. Leave the next recurrence intact. |
| Pause / Resume | Prevent future joins while paused. Resume from the next future date, without replaying missed calls. |
| Duplicate | Open a new unsaved form with copied preferences. Require a new valid start and confirmation of the link. |
| Delete schedule | Confirm, cancel future calls and retain past call records under the retention policy. Provide a separate action for deleting history. |
| Leave now | End an active assistant session after confirmation. Record the actual end and reason. |

Changes to a schedule never rewrite past calls or interrupt a running call silently. When deleting or pausing during a call, explain that the current session continues unless **Leave now** is selected.

Compute recurrence in the schedule's local timezone and store exact execution instants in UTC. Changing the user's default timezone affects new schedules only. Preserve local clock time across daylight saving transitions. Flag nonexistent or ambiguous local times for review and never schedule two calls for a repeated local time.

For an open-ended series, maintain a rolling set of upcoming calls and replenish it automatically. Keep overrides and skipped dates stable when recomputing. Never create an infinite list or let the series silently stop after the previewed dates.

## 7. Schedule details and call history

Open a schedule to see its name, status, next date, recurrence, timezone, masked link, Bridge connection, media settings and summary preference. Provide **Overview**, **Call history** and **Settings** tabs. The overview includes upcoming dates with individual **Add link**, **Edit** and **Skip** actions.

Each occurrence has a stable identity and a detail page. Show planned and actual start and end, connected duration, result, reason, reconnect attempts, summary state and notifications. Unknown timestamps display a dash. Calculate connected duration from confirmed connection intervals, excluding gaps. Retried attempts belong to the same call.

Illustrative history for one schedule, displayed in IST

| Date | Scheduled | Joined | Left | Connected | Result | Summary |
|---|---|---|---|---|---|---|
| 6 Jan 2027 | 10:00–10:30 | 10:01 | 10:30 | 29 min | Completed | View summary |
| 5 Jan 2027 | 10:00–10:30 | — | — | — | Failed · Login expired | Unavailable |
| 4 Jan 2027 | 10:00–10:30 | 10:00 | 10:24 | 24 min | Completed · Host ended | View summary |

**Three independent status fields**

| Applies to | User-facing states |
|---|---|
| Schedule | Scheduled, Paused, Finished, Cancelled |
| Individual call | Needs link, Scheduled, Joining, Waiting for host, In progress, Reconnecting, Completed, Skipped, Failed, Cancelled |
| Summary | Off, Pending, Generating, Ready, Unavailable, Failed |

An active recurring schedule remains **Scheduled** while individual calls complete or fail. Show warnings such as **Reconnect Bridge** separately. A one-time schedule or finite series becomes **Finished** once all dates are terminal. Preserve the actual result of every call. Never turn a completed call into a failed call because summarization failed.

## 8. Cloud execution and failure behavior

1. Before the start, verify that the occurrence is still enabled, its effective link is available and the Bridge connection is valid. Check again at execution to catch last-minute edits. Never enter the room early.
2. At the scheduled start, use the authorized Bridge connection. Confirm the expected meeting and media settings before requesting entry. If the room or media state cannot be verified, stop and notify the user. Record **Waiting for host** separately from joining.
3. Set **In progress** only on confirmed admission. Record the actual join time. Keep the dashboard current and recover state after the browser reconnects.
4. On a genuine network interruption, retry only while the call is active and automation remains authorized. Record the gap. Avoid a second participant if the existing session is still connected.
5. At end time, host termination or **Leave now**, close the session, record the outcome, and release media and browser resources. Stop retries. Start summary processing only when eligible.
6. On worker startup or recovery, reconcile pending schedules with saved call records. An outdated job, duplicate delivery or second worker must never cause a duplicate join. Never replay expired calls.

### Failure handling

| Situation | Required behavior |
|---|---|
| Missing occurrence link | Show **Needs link** and remind the user 24 hours before start, or immediately if created inside that window. At start, mark **Skipped · Missing link**. |
| Invalid or expired link | Stop, show the affected date and prompt for a corrected future link. |
| Invalid credentials, MFA or challenge | Request user action and stop automated login attempts. Never bypass a verification step. |
| Unavailable media source | A normal cloud browser has no access to the user's laptop camera. Explain the unavailable setting. Never silently activate an input or fabricate a feed. |
| Admission denied or removed by host | Stop and record the reason. Do not attempt re-entry. |
| Transient network error | Proposed limit of two automatic retries with backoff. Stop at the end time, cancellation or loss of authorization. |
| Worker starts late | Proposed grace period of five minutes after start, bounded by the scheduled end. Beyond it record **Skipped · Start missed** and notify once. |
| Waiting room until end | Stop at end time. Show **Failed · Never admitted** with no connected duration. |
| Queue or worker outage | Keep saved schedules, show degraded service and reconcile on recovery. Never report a successful join without evidence. |
| Disconnect Bridge | Confirm impact, end active integration sessions, revoke stored access and pause affected schedules. Reconnecting requires explicit resume. |

Use the latest saved occurrence when dispatching. If an edit moves a call from 10:00 to 11:00, the original 10:00 trigger must do nothing. Enforce one active session per Bridge connection even if two schedules were submitted concurrently.

## 9. Summaries and alerts

### One summary per call

Generate a summary only when the effective preference is enabled, the organization permits processing and an approved transcript or caption source exists. Prefer Bridge-provided text. Keep audio recording and raw transcript retention off by default. Never send meeting content to an unapproved service.

Each summary shows the meeting name, date, time, timezone and link to the call. Include an overview, every topic in detail, what each person said, decisions, action items, owners and due dates when stated, and relevant mentions. Keep summaries grounded in that call. Use “Unassigned” or “No deadline stated” when needed. Mark partial coverage clearly. Do not invent decisions, speakers or attendance.

- **Off** means no summary processing was requested.
- **Unavailable** explains missing access, insufficient content or an unadmitted call.
- **Failed** allows a retry if authorized source content remains available. Retrying updates the same call without joining it again or duplicating the summary.
- **Ready** opens the summary from both schedule history and the global summaries page. Let the owner delete it with confirmation.

### Alerts

Provide an in-app notification list with unread state and direct links to the relevant call. Send actionable alerts for missing links, lost authorization, failed joining and summary availability. Honor preferences for routine completion messages. Avoid duplicate alerts across retries.

If approved live captions and a mobile delivery channel are available, let users enter name variants. On a likely match, send a discreet alert with an **Open Bridge** action. Deduplicate repeated caption fragments. A mention must never trigger a disconnect. Do not include private transcript text, passwords or raw meeting URLs in push previews.

## 10. Privacy, usability and record ownership

- Authorize every schedule, call, summary, notification and real-time subscription for the signed-in owner on the server. A copied URL or guessed identifier must never expose someone else's data.
- Keep MeetPilot authentication separate from the Bridge credential. Store only a reference to the managed secret in application records. Protect session material and sensitive meeting links. Mask links in lists and omit credentials, cookies, meeting tokens and transcript content from logs, analytics and error messages.
- Restrict meeting navigation and redirects to approved Bridge and authentication destinations. Reject lookalike hosts, embedded credentials, unsupported protocols and private network destinations. Do not use an arbitrary pasted URL as a login destination.
- Keep test and live accounts, links and histories distinct. Expose a clear **Simulation** banner in test mode. Provide a way to disable live execution and stop a running call.
- Record who created, edited, paused, skipped or cancelled a call and when. Keep only the metadata necessary for review. Support owner deletion of history and associated summaries. Confirm organizational retention rules before live rollout.
- Give every page loading, empty, error and success states. Use text labels alongside status colors. Provide keyboard navigation, associated form labels, visible focus, readable contrast and accessible weekday toggles.
- On a phone, let the user paste a link, select a date, preview and save without horizontal scrolling. Collapse history tables into call cards on narrow screens. Keep genuinely distinct dates and timezones visible.

## 11. Development and demonstration without Bridge

No verified Bridge domain, integration documentation, login behavior, media controls or test account was supplied with this brief. Never invent production selectors, API endpoints, successful logins or live call results.

Provide a clearly marked simulation using synthetic accounts and fictitious meeting content. A developer must be able to advance a test clock, confirm admission, simulate an early host end, trigger a network failure, deny admission and simulate unavailable captions. Simulated actions must make no requests to Bridge or paid AI services.

Seed one weekday standup, one Saturday series with changing links, one paused schedule, two completed calls with different summaries and one failed call. Use dates relative to the demo clock. Allow a clean empty account for onboarding tests.

Before live testing, verify these items with the client using a permitted test room.

- Confirm the exact Bridge origin, valid link patterns, allowed login redirects and whether opening a direct link returns to the same room after sign-in.
- Establish the organization's supported account and disclosure model. Verify the participant tile from a second test account. Record how Bridge indicates muted media and missing devices.
- Confirm the actual Join, waiting room, admitted, disconnected, host-ended and Leave states. Check whether a waiting room or a second sign-in requires user action.
- Confirm available transcription and mention sources, processing permission, approved AI provider, retention period and mobile notification channel. Keep unsupported features visibly unavailable.
- Run an end-to-end cloud test with the user's computer off. Verify scheduled entry, muted media, one participant, timely exit and an accurate call record.

## 12. Implementation order

| Milestone | Deliverable and exit condition |
|---|---|
| 1. Working vertical slice | Sign in, connect simulated Bridge, create a one-time meeting, persist it, reload, advance the test clock and inspect a completed call. Include navigation, ownership checks and tests. |
| 2. Recurring schedules | Add weekday selection, local time preview, link modes, occurrence overrides, overlap checks, pause, skip, resume and deletion. Demonstrate both examples in section 6. |
| 3. Call history and summaries | Deliver per-call detail, global history, independent summary states, simulated summaries and actionable notifications. Test on mobile. |
| 4. Reliable cloud execution | Run scheduled work independently of the web client. Verify restart recovery, idempotency, end-time enforcement, cancellation, logs and cloud deployment with simulation. |
| 5. Live validation | Connect the approved Bridge test environment, verify actual controls and identity, then enable supported summary and alert features. Document remaining gaps before production. |

Each milestone should run locally with documented commands. Include database setup, migrations, synthetic fixtures, required environment variable names, test instructions and deployment prerequisites. Keep credentials out of source control. Run the target project's type checks, lint, tests and production build before handoff.

## 13. Acceptance tests

Use a controlled clock and independent accounts for repeatable tests. Verify both what the user sees and what actually executes.

| ID | Scenario | Expected result |
|---|---|---|
| A01 | New user signs in, enters invalid Bridge credentials, then valid test credentials | Useful inline error first, then Connected. Password never appears again on reload. |
| A02 | User B opens User A's call or subscribes to its updates | Access denied. No call, summary or link data leaks. |
| A03 | Submit the same valid one-time meeting twice, close the browser and advance time | One schedule, one call, one join, one exit and a persistent result. |
| A04 | Create the weekday example in section 6 | Correct five-date preview, no weekend calls and a new Monday occurrence after Friday. |
| A05 | Pick only Tuesday and Thursday with an inclusive final Thursday | Only selected weekdays run, including that Thursday. The schedule then finishes. |
| A06 | Create the Saturday example, add the second week's link and omit the third | Two distinct links used once each. Third call is skipped with a missing-link reason. |
| A07 | Override one occurrence, skip another, then edit future times | Past records stay intact. The skipped date stays skipped. Old triggers do nothing. |
| A08 | Pause before a call and resume after its end | No join while paused, no catch-up join, next future date scheduled. |
| A09 | Enter an unapproved URL, empty day selection, reversed times or overlapping call | Specific validation error, no job created. An adjacent valid call is accepted. |
| A10 | View a schedule after changing the account timezone | Original meeting timezone and execution instants stay unchanged. |
| A11 | Bridge cannot confirm muted media, requests verification or denies entry | No unverified join. Accurate reason and one actionable alert. |
| A12 | Host ends early, connection drops, or a job is redelivered | Early end stops the session. Genuine gaps are excluded. No duplicate participant or call record. |
| A13 | Complete two calls with different content under the same schedule | Two independently accessible summaries. No content crosses dates. |
| A14 | Disable summary, omit permitted captions or fail the AI request | Respective states Off, Unavailable and Failed. Completed call results remain unchanged. |
| A15 | Restart a worker, cancel a pending meeting and advance past the end | No cancelled or expired join, no stranded browser, no duplicate notifications. |
| A16 | On a phone, update next Saturday's URL from the reminder | User lands on that date, saves once, sees Scheduled and leaves all other dates unchanged. |
| A17 | Run in simulation without live credentials | Full demonstration works with visible simulation labels and no external meeting or AI calls. |
| A18 | Disconnect Bridge while a meeting is running | After confirmation the connection closes, schedules pause and stored access is revoked. |

**Release criterion** A working simulated release passes A01–A18. Live readiness additionally requires the test-room checks in section 11, verified cloud execution, and client agreement on participation identity and content processing. Report simulated and live results separately.
