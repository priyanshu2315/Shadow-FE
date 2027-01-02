# Shadow API for the frontend

Base URL in development: `http://localhost:4000/api`

Photo avatars: [gallery upload/capture integration and schedule selection](PHOTO_AVATAR.md#api). A standalone test UI is available at `/photo-studio/` on the API origin.

Contents: [Basics](#1-basics) · [Flows](#2-flows) · [Auth](#3-auth) · [User](#4-user) · [Bridge](#5-bridge) · [Schedules](#6-schedules) · [Calls](#7-calls) · [Summaries](#8-summaries) · [Notifications](#9-notifications) · [Dashboard](#10-dashboard) · [Simulation](#11-simulation) · [Live updates](#12-live-updates) · [Values](#13-values) · [Error codes](#14-error-codes)

---

## 1. Basics

**Requests.** Send JSON. Every endpoint except those marked *public* needs `Authorization: Bearer <token>`. Unknown fields are refused with 400, so a misspelled field name is noticed at once.

**Success.** The result is always inside `data`. Status 204 has no body.

```json
{ "data": { } }
```

**Lists.** `skip` starts at 0. `limit` is 1–100, default 20.

```json
{ "data": { "array": [], "totalCount": 0 } }
```

**Errors.** `error` can be shown to the user. Use `code` for decisions in code ([all codes](#14-error-codes)).

```json
{ "error": "The end time must be later than the start time on the same day.", "code": "END_BEFORE_START" }
```

| Status | Meaning |
|---|---|
| 400 | Wrong shape. The message names the field: `"startTime: must be a 24-hour time like 09:45"`. Several problems are joined with `; ` |
| 401 | Not signed in, or the session ended. Clear the token and go to sign-in. Exception: `INVALID_LOGIN` on the sign-in form |
| 403 | Account disabled or email not confirmed (sign-in only) |
| 404 | Does not exist, or belongs to someone else |
| 409 | Does not fit the current state (overlap, already started, not connected) |
| 422 | A business rule refused the value |
| 429 | Too many attempts |
| 503 | Email, queue or Bridge is not available. Keep the entered values and offer to try again |

**Dates and times**

| Kind | Format | Example |
|---|---|---|
| Local date | `YYYY-MM-DD` | `2027-01-04` |
| Clock time | `HH:mm`, 24-hour | `09:45` |
| Instant | ISO 8601 in UTC | `2027-01-04T04:30:00.000Z` |
| Timezone | IANA name | `Asia/Kolkata` |
| Weekday | 1 = Monday … 7 = Sunday | `[1,2,3,4,5]` |

Show a call with its own `localDate`, `startTime`, `endTime` and `timezone`, not with the browser's timezone.

**The current time.** In simulation every user has a demo clock. Take "now" from `GET /simulation` or `GET /dashboard`, not from `new Date()`. In live mode `GET /simulation` does not exist and the real time applies: use `GET /dashboard` or `new Date()`.

---

## 2. Flows

### Sign up and sign in
1. `POST /auth/register`. If `token` is present, the user is signed in. If `verificationRequired` is `true`, `token` is `null`: ask the user to open the email.
2. The email links to `<FRONTEND_URL>/verify-email?token=…`. That page sends the token to `POST /auth/verify-email`.
3. `POST /auth/login` returns the token. On a page reload, check it with `GET /users/me`.
4. `POST /auth/logout`. Schedules keep running in the cloud.

### Forgot password
1. `POST /auth/forgot-password`. The answer is the same whether or not the account exists.
2. The email links to `<FRONTEND_URL>/reset-password?token=…`. Send token and new password to `POST /auth/reset-password`.
3. All sessions end. Go to sign-in.

### Connect Bridge
1. `GET /bridge/connection`. With status `NOT_CONNECTED`, show the connect step.
2. `POST /bridge/connection/test` checks the agent token and saves nothing.
3. `PUT /bridge/connection` checks again and saves. The same call reconnects and replaces.
4. `POST /bridge/connection/check` checks the token that is already saved. Offer it as "Test connection" beside a saved connection.
5. Keep the agent token out of storage and error reports. Clear it on success, cancellation or unmount.
6. Before replacing or disconnecting, show `GET /bridge/connection/impact`, then call `PUT` or `DELETE`.
7. After a disconnect all schedules are paused. Connecting again does **not** resume them: use `POST /schedules/:id/resume`.

### Create a schedule
1. Create a new UUID (`crypto.randomUUID()`) when the form opens. This is `requestId`.
2. While the user types, call `POST /schedules/preview` (debounced). Show `description`, `calls` and `conflict`.
3. `POST /schedules` with the `requestId`. Sending the same `requestId` again is safe: it returns the first schedule with status 200 instead of 201. **Use a new UUID for the next form**, otherwise you get the old schedule back.
4. If `warnings` contains `LINKS_NEEDED`, show "Upcoming links needed".

### Add a link for one date
1. The notification or dashboard entry contains a `callId`.
2. `PATCH /calls/:callId` with `{ "meetingUrl": "https://…" }`. The status changes from `NEEDS_LINK` to `SCHEDULED`. No other date changes.

### Edit
- **This call only:** `PATCH /calls/:id`.
- **This and future calls:** `POST /schedules/:id/changes/preview`, then `PATCH /schedules/:id` with the same body.
- If the preview returns `overriddenCalls`, ask the user: keep them (`"overridePolicy": "KEEP"`) or replace them (`"REPLACE"`). Without an answer the `PATCH` returns 409 `OVERRIDES_EXIST`.

### Pause or delete during a running call
The running call continues. `activeCallId` in the response tells you that one is running. End it with `POST /calls/:activeCallId/leave`.

### A call from start to finish

```
NEEDS_LINK ──link added──> SCHEDULED ──start time──> JOINING ──> IN_PROGRESS ──> COMPLETED
     │                         │                        │            ↑   ↓
     │                         │                        │        RECONNECTING ──> FAILED
     │                         │                        ├──> WAITING_FOR_HOST ──> IN_PROGRESS or FAILED
     │                         │                        └──> FAILED
     └── SKIPPED / CANCELLED ──┘
```

After somebody said the name of the user, the call is `RECONNECTING` with the reason `NAME_MENTIONED` while Shadow is away. `rejoinAt` says when it comes back, or is `null` when the call ends first. `LEAVE` is still allowed and keeps Shadow out.

A call can also be `FAILED` directly at its start time, for example when Bridge is not connected.

"Connected" describes the assistant's connection. Do not present it as proof that the user attended.

### Summary of a call
`PENDING → GENERATING → READY`, or `UNAVAILABLE`, or `FAILED`. After `FAILED`, `POST /summaries/:callId/retry`. A call that ended without a summary (`OFF` or `UNAVAILABLE`) can still get one from its saved text: `POST /summaries/:callId`. The call result never changes because of a summary.

---

## 3. Auth

All endpoints here are *public* except logout. Limits per IP address in 15 minutes: 20 failed attempts, and 5 email requests (`forgot-password` and `resend-verification` together).

### POST /auth/register

```json
{ "name": "Priya", "email": "priya@example.com", "password": "at least 8 characters", "timezone": "Asia/Kolkata" }
```

`name` 1–80 characters, `password` 8–128, `timezone` optional (default `Asia/Kolkata`).

**201**

```json
{
  "data": {
    "token": "eyJhbGciOi…",
    "expiresAt": "2027-01-11T04:30:00.000Z",
    "user": {
      "id": "2d05781e-18bb-4155-a14c-29b97be5f693",
      "name": "Priya",
      "email": "priya@example.com",
      "timezone": "Asia/Kolkata",
      "notifyOnCompletion": true,
      "notifyOnFailure": true,
      "isEmailVerified": false
    },
    "verificationRequired": false
  }
}
```

`token` and `expiresAt` are `null` when `verificationRequired` is `true`. Errors: `EMAIL_TAKEN`.

### POST /auth/login

```json
{ "email": "priya@example.com", "password": "…" }
```

**200** `{ "data": { "token", "expiresAt", "user" } }`, same fields as above. Errors: 401 `INVALID_LOGIN`, 403 `EMAIL_NOT_VERIFIED`, 403 `ACCOUNT_DISABLED`.

There is no refresh token. When the session expires, requests return 401.

### Other auth endpoints

| Endpoint | Body | Success | Errors |
|---|---|---|---|
| POST /auth/email-link | `{ "token" }`. Emails about a call link to `<FRONTEND_URL>/calls/:id#signin=<token>`. The token works several times, for 24 hours or until the password changes | 200, as after `login`. The session lasts 24 hours | 400 `INVALID_TOKEN` |
| POST /auth/verify-email | `{ "token" }` | 204 | 400 `INVALID_TOKEN` |
| POST /auth/resend-verification | `{ "email" }` | 202 `{ "data": { "message" } }` | 503 `SERVICE_DEGRADED` |
| POST /auth/forgot-password | `{ "email" }` | 202 `{ "data": { "message" } }` | 503 `SERVICE_DEGRADED` |
| POST /auth/reset-password | `{ "token", "password" }` | 204 | 400 `INVALID_TOKEN` |
| POST /auth/logout (needs token) | – | 204 | |

---

## 4. User

| Endpoint | Body | Success | Errors |
|---|---|---|---|
| GET /users/me | – | 200 user | |
| PATCH /users/me | any of `name`, `timezone`, `notifyOnCompletion`, `notifyOnFailure`, `mentionNames`, `mentionEmail` | 200 user | |
| POST /users/me/password | `{ "currentPassword", "newPassword" }` | 204, other sessions end | 422 `WRONG_PASSWORD` |

`timezone` and the two notification settings are defaults for **new** schedules. Existing schedules keep their own values. The email address cannot be changed.

`mentionNames`: up to 5 names or spellings, Latin letters, each with 3 letters or more. Live calls that start afterwards listen for them. Each time somebody says one, Shadow leaves without asking, sends a `NAME_MENTIONED` notification and joins again after the `rejoinAfterSeconds` of the schedule. An empty list switches this off. `mentionEmail` (default `true`): also send an email at once. Offer it only when `capabilities.nameMentions.available` is true in `GET /bridge/config`.

---

## 5. Bridge

### GET /bridge/config

```json
{
  "data": {
    "mode": "SIMULATION",
    "isSimulation": true,
    "bridgeOrigin": "https://bridge.example.test",
    "meetingLinkExamples": ["https://bridge-beta.vayuz.com/room?roomId=abcdabcd"],
    "capabilities": {
      "microphone": { "available": false, "reason": "A cloud assistant cannot use your computer's microphone." },
      "camera": { "available": false, "reason": "A cloud assistant cannot use your computer's camera." },
      "summary": { "available": true, "reason": null },
      "transcript": { "available": false, "reason": "Simulated calls have no sound." },
      "nameMentions": { "available": false, "reason": "Simulated calls have no sound." },
      "mobileAlerts": { "available": false, "reason": "No approved mobile notification channel is connected." }
    },
    "testAgentToken": "bridge-agent-demo",
    "testPasswords": { "valid": "bridge-demo", "verificationRequired": "bridge-mfa", "unavailable": "bridge-down" }
  }
}
```

- `isSimulation: true` → always show the Simulation label.
- `isSimulation: false` (`mode: "LIVE"`) enables real meetings. Hide demo tools. Explain that Shadow joins as a visible agent using the supplied Bridge agent token.
- `available: false` → disable the control and show `reason`. In live mode this is also true for `summary`.
- `meetingLinkExamples`: the accepted link shapes. Use the first one as the placeholder; do not hardcode a link format.
- Real Bridge links are accepted in simulation too, but **no meeting is joined**. Show every call result as simulated while `isSimulation` is `true`.
- `testAgentToken` is a public simulation fixture. Only use this value in the demo. Never ask for a real JWT in simulation.
- `testPasswords` keeps the previous demo form working with any identifier.

### GET /bridge/connection

```json
{
  "data": {
    "status": "CONNECTED",
    "maskedIdentifier": "AG***01",
    "lastVerifiedAt": "2027-01-01T02:30:00.289Z",
    "reason": null,
    "reasonLabel": null
  }
}
```

`status`: `NOT_CONNECTED`, `CONNECTED`, or `NEEDS_ATTENTION` (see `reasonLabel`, ask the user to reconnect).

### POST /bridge/connection/test and PUT /bridge/connection

Use a single masked input for the Bridge agent token. Keep the Shadow session token in the Authorization header. Send the Bridge token only in the JSON body. Clear it after save or cancel and keep it out of logs, browser storage and URLs.

```json
{ "agentToken": "bridge-agent-demo" }
```

The provider supplies the agent identifier. When a saved connection needs attention, ask the user to reconnect with a replacement token. There is no automatic refresh or guest fallback.

**Live mode accepts only `agentToken`.** The cloud browser places it in Bridge's temporary local storage under `authToken`. Never write it to the Shadow frontend's local storage. The live check requires Bridge to recognize the agent. An ordinary personal token is rejected.

The original simulation form also accepts the following request. Mixing both forms returns 400.

```json
{ "identifier": "EMP1001", "password": "bridge-demo" }
```

- Test: **200** `{ "data": { "verified": true } }`
- Save: **200** the connection object above

Errors for both: 422 `BRIDGE_INVALID_CREDENTIALS`, 422 `BRIDGE_VERIFICATION_REQUIRED`, 503 `BRIDGE_UNAVAILABLE`, 503 `BRIDGE_NOT_READY`. In live mode a real sign-in runs: it can take up to 20 seconds (show a loading state, allow at least 30 seconds), and after 10 checks in 15 minutes the answer is 429 `TOO_MANY_ATTEMPTS`. Save only: 409 `CALL_IN_PROGRESS` when replacing with another account during a call.

### POST /bridge/connection/check

Checks the saved token again. Send no body. **200** with the connection object:

- `CONNECTED`: the token works. `lastVerifiedAt` is new. A connection that needed attention is repaired.
- `NEEDS_ATTENTION`: Bridge no longer accepts the token. See `reasonLabel` and ask for a new token.

Errors: 404 `BRIDGE_NOT_CONNECTED` (nothing saved), 503 `BRIDGE_UNAVAILABLE` or `BRIDGE_NOT_READY` (temporary; the saved connection stays as it is), 429 `TOO_MANY_ATTEMPTS`. It takes as long as the test above and counts towards the same limit.

### GET /bridge/connection/impact

```json
{ "data": { "activeCall": null, "affectedSchedules": 2, "upcomingCalls": 37 } }
```

`activeCall` is a [call](#the-call-object) or `null`. `upcomingCalls` counts the calls planned so far (about six weeks).

### DELETE /bridge/connection

Ends the running call, deletes the stored Bridge secret and pauses all schedules.

```json
{
  "data": {
    "connection": { "status": "NOT_CONNECTED", "maskedIdentifier": null, "lastVerifiedAt": null, "reason": null, "reasonLabel": null },
    "endedCallId": null,
    "pausedSchedules": 2
  }
}
```

---

## 6. Schedules

A **schedule** is the plan. A **call** is one date of it. One weekday series is one schedule and five calls in a full week.

### The schedule object

```json
{
  "id": "51788971-3ec3-45a8-bbfb-63bfc6d96d75",
  "meetingName": "Daily standup",
  "type": "RECURRING",
  "description": "Every Monday to Friday, 10:00–10:30 AM IST, starting 4 January 2027",
  "startDate": "2027-01-04",
  "untilDate": null,
  "weekdays": [1, 2, 3, 4, 5],
  "startTime": "10:00",
  "endTime": "10:30",
  "timezone": "Asia/Kolkata",
  "linkMode": "SAME_LINK",
  "maskedLink": "bridge-beta.vayuz.com/•••bcd",
  "microphone": false,
  "camera": false,
  "summaryEnabled": true,
  "notifyOnCompletion": true,
  "notifyOnFailure": true,
  "rejoinAfterSeconds": 60,
  "status": "SCHEDULED",
  "pauseReason": null,
  "nextCall": { },
  "missingLinkCount": 0,
  "warnings": [],
  "allowedActions": ["EDIT", "PAUSE", "DUPLICATE", "DELETE", "DELETE_HISTORY"],
  "createdAt": "2027-01-01T02:30:00.384Z"
}
```

- `nextCall`: a [call](#the-call-object) or `null`.
- `maskedLink`: `null` when each call has its own link.
- `warnings`: `LINKS_NEEDED`, `RECONNECT_BRIDGE`.
- `pauseReason`: `PAUSED_BY_USER`, `BRIDGE_DISCONNECTED` or `null`.
- `allowedActions`: what the API accepts now. Use it to show or hide actions.
- Single-schedule responses (get, edit, pause, resume, delete) also have `activeCallId` (string or `null`).

### GET /schedules

Query: `skip`, `limit`, `search` (meeting name), `status` (one value), `sortBy` (`createdAt` default, `meetingName`, `status`), `sortOrder` (`desc` default, `asc`).

**200** list of schedule objects.

### POST /schedules/preview

Saves nothing. `meetingUrl` is optional here.

```json
{
  "type": "RECURRING",
  "startDate": "2027-01-04",
  "untilDate": "2027-01-05",
  "weekdays": [1, 2, 3, 4, 5],
  "startTime": "10:00",
  "endTime": "10:30",
  "timezone": "Asia/Kolkata",
  "linkMode": "SAME_LINK",
  "meetingUrl": "https://bridge-beta.vayuz.com/room?roomId=abcdabcd"
}
```

**200**

```json
{
  "data": {
    "description": "Every Monday to Friday, 10:00–10:30 AM IST, starting 4 January 2027, until 5 January 2027",
    "calls": [
      {
        "localDate": "2027-01-04",
        "startTime": "10:00",
        "endTime": "10:30",
        "timezone": "Asia/Kolkata",
        "startAt": "2027-01-04T04:30:00.000Z",
        "endAt": "2027-01-04T05:00:00.000Z",
        "timeIssue": null,
        "hasLink": true
      }
    ],
    "hasMoreDates": false,
    "upcomingLinksNeeded": false,
    "conflict": {
      "message": "This overlaps with “Daily standup” on 4 January 2027, 10:00–10:30 AM IST.",
      "scheduleId": "51788971-3ec3-45a8-bbfb-63bfc6d96d75",
      "meetingName": "Daily standup",
      "localDate": "2027-01-04"
    }
  }
}
```

`calls` has at most five dates. `conflict` is `null` when nothing overlaps. Errors: the same rule codes as below.

### POST /schedules

```json
{
  "requestId": "7f8b0f0e-6a53-4a35-9d5e-0f7d2f3f9a11",
  "meetingName": "Daily standup",
  "meetingUrl": "https://bridge-beta.vayuz.com/room?roomId=abcdabcd",
  "type": "RECURRING",
  "startDate": "2027-01-04",
  "untilDate": null,
  "weekdays": [1, 2, 3, 4, 5],
  "startTime": "10:00",
  "endTime": "10:30",
  "timezone": "Asia/Kolkata",
  "linkMode": "SAME_LINK",
  "microphone": false,
  "camera": false,
  "summaryEnabled": true,
  "notifyOnCompletion": true,
  "notifyOnFailure": true,
  "rejoinAfterSeconds": 60
}
```

| Field | Rule |
|---|---|
| `requestId` | Required. New UUID for every opened form |
| `meetingName` | Required, 1–120 characters |
| `meetingUrl` | Required. For a new link per call, it is used for the first date only |
| `type` | `ONE_TIME` (default) or `RECURRING` |
| `startDate`, `startTime`, `endTime`, `timezone` | Required. The end is later on the same day |
| `weekdays` | Recurring only, at least one |
| `untilDate` | Recurring only. Last date, included. `null` = no end |
| `linkMode` | `SAME_LINK` (default) or `NEW_LINK_EACH_CALL`. Ignored for one-time calls |
| `microphone`, `camera`, `summaryEnabled` | Optional, default `false` |
| `notifyOnCompletion`, `notifyOnFailure` | Optional, default from the user settings. In live mode each alert is also sent by email. Not after “Leave now” |
| `rejoinAfterSeconds` | Optional, 10 to 7200, default 60. How long Shadow stays away after it heard the name of the user |

**201** schedule object, or **200** with the existing schedule when the `requestId` was already used.

Errors: 422 `INVALID_MEETING_LINK`, `END_BEFORE_START`, `START_IN_PAST`, `WEEKDAYS_REQUIRED`, `UNTIL_BEFORE_START`, `NO_FUTURE_DATES`, `INVALID_LOCAL_TIME`, `MEDIA_UNAVAILABLE`; 409 `SCHEDULE_CONFLICT`, `BRIDGE_NOT_CONNECTED`.

### GET /schedules/:id

**200** schedule object with `activeCallId`. For its dates use `GET /calls?scheduleId=…`.

### GET /schedules/:id/duplicate

Values for a new, unsaved form. There is no date and no link on purpose: the user must enter both.

```json
{
  "data": {
    "meetingName": "Saturday town hall",
    "type": "RECURRING",
    "weekdays": [6],
    "startTime": "09:45",
    "endTime": "10:35",
    "timezone": "Asia/Kolkata",
    "linkMode": "NEW_LINK_EACH_CALL",
    "microphone": false,
    "camera": false,
    "summaryEnabled": false,
    "notifyOnCompletion": true,
    "notifyOnFailure": true,
    "rejoinAfterSeconds": 60
  }
}
```

### POST /schedules/:id/changes/preview and PATCH /schedules/:id

Same body for both. Send only what changes. Past and running calls never change.

```json
{
  "fromCallId": "1e9862d7-5291-4324-81ab-b3b643d104e0",
  "startTime": "11:00",
  "endTime": "11:30",
  "overridePolicy": "KEEP"
}
```

| Field | Rule |
|---|---|
| `fromCallId` | Optional. First call to change. Without it, all future calls change |
| `meetingName`, `startTime`, `endTime`, `timezone`, `weekdays`, `untilDate`, `linkMode`, `meetingUrl`, `summaryEnabled`, `notifyOnCompletion`, `notifyOnFailure`, `rejoinAfterSeconds` | Optional. The last three always apply to the whole schedule |
| `startDate` | One-time schedules only |
| `overridePolicy` | `KEEP` or `REPLACE`. Needed when the preview has `overriddenCalls` |

Preview **200**

```json
{
  "data": {
    "description": "Every Monday and Tuesday, 11:00–11:30 AM IST, starting 4 January 2027, until 11 January 2027",
    "calls": [
      {
        "change": "UPDATED",
        "callId": "1e9862d7-5291-4324-81ab-b3b643d104e0",
        "localDate": "2027-01-04",
        "startTime": "11:00",
        "endTime": "11:30",
        "timezone": "Asia/Kolkata",
        "hasLink": true,
        "summaryEnabled": true
      }
    ],
    "overriddenCalls": [],
    "conflict": null
  }
}
```

`change` is `UPDATED`, `ADDED` (then `callId` is `null`) or `REMOVED`; entries in `overriddenCalls` have `OVERRIDDEN`. `conflict` is `{ "message" }` or `null`.

`PATCH` **200** schedule object with `activeCallId`.

Errors: the rule codes of `POST /schedules`, plus 409 `OVERRIDES_EXIST`, `SCHEDULE_NOT_EDITABLE`, `CALL_NOT_EDITABLE`; 422 `START_DATE_LOCKED`, `LINK_PER_CALL`, `LINK_REQUIRED`.

### Pause, resume, delete

| Endpoint | Effect | Success | Errors |
|---|---|---|---|
| POST /schedules/:id/pause | No joins while paused | 200 schedule | 409 `SCHEDULE_NOT_EDITABLE` |
| POST /schedules/:id/resume | Continues with the next future date. Missed calls are not repeated | 200 schedule | 409 `BRIDGE_NOT_CONNECTED`, `SCHEDULE_CONFLICT`, `SCHEDULE_NOT_EDITABLE` |
| DELETE /schedules/:id | Cancels future calls, keeps past calls. Status becomes `CANCELLED` | 200 schedule | 409 `SCHEDULE_NOT_EDITABLE` |
| DELETE /schedules/:id/history | Deletes past calls and their summaries | 200 `{ "data": { "deletedCalls": 2, "scheduleRemoved": false } }` | |

`scheduleRemoved: true`: the schedule was finished or cancelled and is now gone completely.

---

## 7. Calls

### The call object

```json
{
  "id": "1e9862d7-5291-4324-81ab-b3b643d104e0",
  "scheduleId": "51788971-3ec3-45a8-bbfb-63bfc6d96d75",
  "meetingName": "Daily standup",
  "localDate": "2027-01-04",
  "startTime": "10:00",
  "endTime": "10:30",
  "timezone": "Asia/Kolkata",
  "startAt": "2027-01-04T04:30:00.000Z",
  "endAt": "2027-01-04T05:00:00.000Z",
  "timeIssue": null,
  "status": "COMPLETED",
  "reason": "SCHEDULED_END",
  "reasonLabel": "Reached the scheduled end",
  "hasLink": true,
  "maskedLink": "bridge-beta.vayuz.com/•••bcd",
  "overrides": { "link": false, "time": false, "summary": false },
  "microphone": false,
  "camera": false,
  "joinedAt": "2027-01-04T04:30:00.000Z",
  "rejoinAt": null,
  "leftAt": "2027-01-04T05:00:00.000Z",
  "connectedSeconds": 1800,
  "reconnectAttempts": 0,
  "summary": { "enabled": true, "status": "READY", "reason": null, "reasonLabel": null },
  "allowedActions": ["DELETE", "VIEW_SUMMARY"]
}
```

- `reasonLabel` is ready to display. `joinedAt`, `leftAt` and `connectedSeconds` are `null` when unknown: show a dash.
- `connectedSeconds` is filled when the call ends and excludes gaps.
- `overrides`: this date has its own link, time or summary setting.
- `timeIssue`: `NONEXISTENT` (the clock change skips this time; the call is `SKIPPED` until the user edits its time), `AMBIGUOUS` (the time happens twice; the first one is used) or `null`.
- `allowedActions`: `EDIT`, `SKIP`, `LEAVE`, `DELETE`, `VIEW_SUMMARY`, `RETRY_SUMMARY`, `CREATE_SUMMARY`.

### GET /calls

| Query | Values |
|---|---|
| `scope` | `upcoming`, `active`, `past` |
| `scheduleId` | Calls of one schedule |
| `status` | One or more, separated by commas: `FAILED,SKIPPED` |
| `summaryStatus` | One or more, separated by commas |
| `dateFrom`, `dateTo` | Local dates, included |
| `search` | Meeting name |
| `sortOrder` | By start time. `desc` (default) or `asc` |
| `skip`, `limit` | Paging |

Examples: history of all schedules `?scope=past` · next dates of one schedule `?scheduleId=…&scope=upcoming&sortOrder=asc`.

**200** list of call objects. `past` includes skipped and cancelled calls. Open series have calls for about six weeks ahead; more are added automatically.

### GET /calls/:id

**200** call object with three more fields:

```json
{
  "connections": [{ "connectedAt": "2027-01-04T04:30:00.000Z", "disconnectedAt": "2027-01-04T05:00:00.000Z" }],
  "mentions": [{ "id": "…", "heardAt": "2027-01-04T04:41:07.000Z", "name": "Priyanshu", "heardAs": "PRIAN CHEW" }],
  "activity": [{ "action": "CALL_EDITED", "actor": "USER", "createdAt": "2027-01-01T02:31:00.000Z" }]
}
```

`mentions`: every time Shadow left because of a name, oldest first. `name` is the name from the settings, `heardAs` the spelling of it that matched the sound.

More than one connection means there was a gap. `disconnectedAt` is `null` while connected. `action`: `CALL_EDITED`, `CALL_SKIPPED`, `CALL_LEFT`.

### PATCH /calls/:id

Changes this date only. Send at least one field.

```json
{ "meetingUrl": "https://bridge-beta.vayuz.com/room?roomId=efghefgh", "startTime": "10:00", "endTime": "10:45", "summaryEnabled": true }
```

`"meetingUrl": null` removes the link of this date. With `SAME_LINK` the series link applies again; with `NEW_LINK_EACH_CALL` the call becomes `NEEDS_LINK`.

**200** call object. Errors: 409 `CALL_NOT_EDITABLE`, `SCHEDULE_CONFLICT`; 422 `INVALID_MEETING_LINK`, `END_BEFORE_START`, `START_IN_PAST`, `INVALID_LOCAL_TIME`.

### Other call endpoints

| Endpoint | Effect | Success | Errors |
|---|---|---|---|
| GET /calls/:id/link | The full link, for "Open Bridge" or copy. Load it only when needed and do not store it | 200 `{ "data": { "meetingUrl": "https://…" } }` | 404 `NO_LINK` |
| GET /calls/:id/transcript | What was said while Shadow was in the call, about one sentence per part, oldest first. Empty when there is no text. Ask again every 10 seconds or so while the call is `IN_PROGRESS`; `transcript.updated` comes only when Shadow has left. `speaker` is the name shown in Bridge, or `null` when it is not known. The text can be English or Hindi (Devanagari) | 200 `{ "data": { "parts": [{ "id", "startedAt", "endedAt", "speaker", "text" }] } }` | 404 `NOT_FOUND` |
| POST /calls/:id/skip | Skips exactly this date. It cannot be undone | 200 call | 409 `CALL_NOT_EDITABLE` |
| POST /calls/:id/leave | Ends the running session now | 200 call | 409 `CALL_NOT_ACTIVE` |
| DELETE /calls/:id | Deletes one past call with its summary and text | 204 | 409 `CALL_NOT_PAST` |

---

## 8. Summaries

A summary is addressed by the ID of its **call**.

### GET /summaries

Only finished summaries. Query: `skip`, `limit`, `scheduleId`, `search` (meeting name), `dateFrom`, `dateTo`, `sortOrder` (`desc` default).

```json
{
  "data": {
    "array": [
      {
        "id": "c9edbbae-804a-4ded-9919-0c778612e6ff",
        "callId": "1e9862d7-5291-4324-81ab-b3b643d104e0",
        "overview": "Daily standup, 4 January 2027: Support requests from the week were discussed and grouped by cause.",
        "isPartial": false,
        "createdAt": "2027-01-04T05:00:02.011Z",
        "call": {
          "id": "1e9862d7-5291-4324-81ab-b3b643d104e0",
          "scheduleId": "51788971-3ec3-45a8-bbfb-63bfc6d96d75",
          "meetingName": "Daily standup",
          "localDate": "2027-01-04",
          "startTime": "10:00",
          "endTime": "10:30",
          "timezone": "Asia/Kolkata",
          "startAt": "2027-01-04T04:30:00.000Z",
          "endAt": "2027-01-04T05:00:00.000Z"
        }
      }
    ],
    "totalCount": 1
  }
}
```

### GET /summaries/:callId

Works in every state. `content` is `null` unless `status` is `READY`.

```json
{
  "data": {
    "callId": "1e9862d7-5291-4324-81ab-b3b643d104e0",
    "status": "READY",
    "reason": null,
    "reasonLabel": null,
    "canRetry": false,
    "call": {
      "id": "1e9862d7-5291-4324-81ab-b3b643d104e0",
      "scheduleId": "51788971-3ec3-45a8-bbfb-63bfc6d96d75",
      "meetingName": "Daily standup",
      "localDate": "2027-01-04",
      "startTime": "10:00",
      "endTime": "10:30",
      "timezone": "Asia/Kolkata"
    },
    "content": {
      "overview": "Daily standup, 4 January 2027: Support requests from the week were discussed and grouped by cause.",
      "topics": [],
      "speakers": [],
      "discussionPoints": ["Most requests are about password resets", "One report is about a wrong invoice date"],
      "decisions": [],
      "actionItems": [{ "text": "Check the invoice date report", "owner": "Kabir", "dueDate": "Friday" }],
      "mentions": ["Kabir was asked to look at invoices"],
      "isPartial": false,
      "isSimulated": true,
      "createdAt": "2027-01-04T05:00:02.011Z"
    }
  }
}
```

- `topics`: `[{ "title", "details": ["…"] }]`, what was discussed in detail. `speakers`: `[{ "name", "points": ["…"] }]`, what each person said. Both are empty in older and in simulated summaries; show `discussionPoints` then. Otherwise `discussionPoints` only repeats the titles of the topics.
- `owner` is `"Unassigned"` and `dueDate` is `"No deadline stated"` when unknown. `dueDate` is text, not a date.
- `isPartial: true`: the assistant was not connected for the whole call. Say so clearly.
- `isSimulated: true`: invented content. Label it.

| Endpoint | Success | Errors |
|---|---|---|
| POST /summaries/:callId | 202 `{ "data": { "callId", "status": "PENDING" } }` | 409 `NO_TEXT`, `SUMMARY_NOT_POSSIBLE`, 422 `SUMMARY_UNAVAILABLE` |
| POST /summaries/:callId/retry | 202 `{ "data": { "callId", "status": "PENDING" } }` | 409 `SUMMARY_NOT_FAILED` |
| DELETE /summaries/:callId | 204. The status becomes `UNAVAILABLE` | 404 `NOT_FOUND` |

---

## 9. Notifications

### GET /notifications

Query: `skip`, `limit`, `unreadOnly` (`true` or `false`). Newest first.

```json
{
  "data": {
    "array": [
      {
        "id": "30607279-f6a3-49de-8cff-2f9668ceda83",
        "type": "SUMMARY_READY",
        "title": "Summary ready",
        "body": "The summary of “Daily standup” on 4 January 2027 is ready.",
        "action": "VIEW_SUMMARY",
        "callId": "1e9862d7-5291-4324-81ab-b3b643d104e0",
        "scheduleId": "51788971-3ec3-45a8-bbfb-63bfc6d96d75",
        "readAt": null,
        "createdAt": "2027-01-04T05:00:02.022Z"
      }
    ],
    "totalCount": 2,
    "unreadCount": 2
  }
}
```

| `type` | `action` | Leads to |
|---|---|---|
| `LINK_NEEDED` | `ADD_LINK` | The call, ready for a new link |
| `BRIDGE_ATTENTION` | `RECONNECT_BRIDGE` | Bridge connection |
| `CALL_COMPLETED`, `CALL_FAILED`, `CALL_SKIPPED` | `VIEW_CALL` | The call |
| `NAME_MENTIONED` | `JOIN_CALL` | The call, which Shadow has just left. Show this one at once: somebody may be waiting. One for every mention |
| `SUMMARY_READY` | `VIEW_SUMMARY` | The summary |
| `SUMMARY_FAILED` | `RETRY_SUMMARY` | The summary |
| `TIME_REVIEW` | `EDIT_CALL` | The call, to choose another time |

The call may have been deleted since. A 404 is then normal.

| Endpoint | Success |
|---|---|
| POST /notifications/:id/read | 200 `{ "data": { "unreadCount": 1 } }` |
| POST /notifications/read-all | 200 `{ "data": { "unreadCount": 0 } }` |

---

## 10. Dashboard

### GET /dashboard

```json
{
  "data": {
    "now": "2027-01-04T06:30:00.075Z",
    "today": "2027-01-04",
    "service": { "status": "OK", "workerLastSeenAt": "2027-01-04T06:29:55.000Z" },
    "connection": { "status": "CONNECTED", "maskedIdentifier": "EM***01", "lastVerifiedAt": "2027-01-01T02:30:00.289Z", "reason": null, "reasonLabel": null },
    "counts": {
      "schedules": { "scheduled": 2, "paused": 0 },
      "callsToday": 1,
      "callsNeedingLink": 6,
      "unreadNotifications": 2
    },
    "nextCall": null,
    "activeCalls": [],
    "todaysCalls": [],
    "missingLinks": [],
    "recentFailures": [],
    "recentSummaries": []
  }
}
```

- `nextCall`, `activeCalls`, `todaysCalls`, `missingLinks`, `recentFailures` contain call objects. `recentSummaries` contains entries as in `GET /summaries`. The lists have at most five entries, except `todaysCalls`.
- `service.status` is `DEGRADED` when the background worker is not running: schedules are saved, but calls are not being joined.
- `workerLastSeenAt` is real time, not the demo clock.
- "Today" uses the timezone from the user settings.

---

## 11. Simulation

Demo tools for the signed-in user only. Nothing here contacts Bridge or an AI service.

In live mode every endpoint of this section returns 404 `SIMULATION_OFF`.

### GET /simulation

```json
{
  "data": {
    "now": "2027-01-04T06:30:00.072Z",
    "clockOffsetMinutes": 12413,
    "settings": {
      "admission": "AUTO",
      "loginState": "VALID",
      "linkState": "VALID",
      "mediaConfirmed": true,
      "captionsAvailable": true,
      "summaryOutcome": "SUCCESS"
    },
    "job": { "status": "IDLE", "kind": null, "targetAt": null }
  }
}
```

### PATCH /simulation

Any of the `settings`. They apply to what happens next. **200** same object.

| Setting | Values |
|---|---|
| `admission` | `AUTO` joins at once · `MANUAL` waits for `ADMIT` or `DENY` · `DENY` · `NETWORK_ERROR` |
| `loginState` | `VALID` · `EXPIRED` · `VERIFICATION_REQUIRED` |
| `linkState` | `VALID` · `EXPIRED` |
| `mediaConfirmed` | `false`: muted media cannot be confirmed, the call fails |
| `captionsAvailable` | `false`: summaries become `UNAVAILABLE` |
| `summaryOutcome` | `SUCCESS` · `FAIL` |

### POST /simulation/clock/advance

Send one of the two. Forward only, at most 31 days at a time.

```json
{ "minutes": 60 }
```

```json
{ "to": "2027-01-04T06:30:00.000Z" }
```

**202** same object as `GET /simulation`, with `job.status: "RUNNING"`. The worker now plays every call up to that time. It is done when `simulation.updated` arrives, or when `GET /simulation` shows `IDLE` or `FAILED`. Then reload the data.

Errors: 422 `CLOCK_BACKWARDS`, `CLOCK_TOO_FAR`; 409 `SIMULATION_BUSY`; 503 `SERVICE_DEGRADED`.

### POST /simulation/reset

```json
{ "withDemoData": true }
```

**Deletes all schedules, calls, summaries, notifications and the Bridge connection of this user** and sets the clock to real time. `true` then adds demo data: a weekday standup, a Saturday series, a paused schedule, two completed calls and one failed call. `false` leaves an empty account. **202**, works like advancing the clock.

### POST /simulation/calls/:id/events

```json
{ "event": "NETWORK_DROP", "recoverOnAttempt": 2 }
```

| `event` | Allowed when the call is |
|---|---|
| `ADMIT`, `DENY` | `WAITING_FOR_HOST` |
| `HOST_END`, `REMOVE`, `NETWORK_DROP` | `IN_PROGRESS` |

`recoverOnAttempt` is for `NETWORK_DROP`: `1` or `2` = that automatic retry works, `null` = none works. Retries happen after 30 and 60 seconds of demo time.

**200** call object. Errors: 409 `INVALID_CALL_STATE`.

---

## 12. Live updates

Socket.IO on the server address **without** `/api`:

```js
const socket = io("http://localhost:4000", { auth: { token } });
```

The server subscribes the connection to the signed-in user. There is nothing to subscribe to by ID. A wrong or expired token gives `connect_error` with the message `UNAUTHENTICATED`.

| Event | Payload | Reload |
|---|---|---|
| `call.updated` | `{ callId, scheduleId, status }` | The call, lists, dashboard |
| `schedule.updated` | `{ scheduleId, status }`, `status` can also be `DELETED` | The schedule and its calls |
| `summary.updated` | `{ callId, status }` | The summary |
| `transcript.updated` | `{ callId }` | The text of the call, complete until Shadow left |
| `notification.created` | A notification object | – |
| `simulation.updated` | `{ status, kind }`, `kind`: `ADVANCE`, `RESET_WITH_DEMO`, `RESET_EMPTY` | Everything |

Events only say that something changed; the API has the details. Events are not repeated, so **reload the visible data after every reconnect** (`socket.on("connect", …)`). Signing out closes the connection.

---

## 13. Values

**Schedule status:** `SCHEDULED`, `PAUSED`, `FINISHED`, `CANCELLED`

**Call status**

| Value | Label |
|---|---|
| `NEEDS_LINK` | Needs link |
| `SCHEDULED` | Scheduled |
| `JOINING` | Joining |
| `WAITING_FOR_HOST` | Waiting for host |
| `IN_PROGRESS` | Joined |
| `RECONNECTING` | Reconnecting, or “Left, name heard” when `reason` is `NAME_MENTIONED` |
| `COMPLETED` | Completed |
| `SKIPPED` | Skipped |
| `FAILED` | Failed |
| `CANCELLED` | Cancelled |

**Summary status:** `OFF`, `PENDING`, `GENERATING`, `READY`, `UNAVAILABLE`, `FAILED`

**New failure reasons in live mode** (always show `reasonLabel`): `ASSISTANT_NOT_SHOWN`, `ROOM_UNCONFIRMED`, `BRIDGE_NOT_READY`, `BRIDGE_UNAVAILABLE`, `WORKER_BUSY`

A recurring schedule stays `SCHEDULED` when single calls fail. Show problems from `warnings`.

---

## 14. Error codes

| Code | Status | Field or reason |
|---|---|---|
| `VALIDATION_ERROR` | 400 | The message names the field |
| `INVALID_JSON`, `BODY_TOO_LARGE` | 400, 413 | Request body |
| `INVALID_TOKEN` | 400 | Email link used or expired |
| `UNAUTHENTICATED` | 401 | Sign in again |
| `INVALID_LOGIN` | 401 | Sign-in form |
| `EMAIL_NOT_VERIFIED`, `ACCOUNT_DISABLED` | 403 | Sign-in form |
| `NOT_FOUND`, `ROUTE_NOT_FOUND`, `NO_LINK` | 404 | |
| `EMAIL_TAKEN` | 409 | `email` |
| `BRIDGE_NOT_CONNECTED` | 409 (404 on disconnect) | Connect Bridge first |
| `CALL_IN_PROGRESS` | 409 | Leave the running call first |
| `SCHEDULE_CONFLICT` | 409 | The message names the other meeting and date |
| `OVERRIDES_EXIST` | 409 | Ask for `overridePolicy` |
| `SCHEDULE_NOT_EDITABLE` | 409 | Finished or cancelled. Offer to duplicate |
| `CALL_NOT_EDITABLE`, `CALL_NOT_ACTIVE`, `CALL_NOT_PAST` | 409 | The call has moved on. Reload it |
| `SUMMARY_NOT_FAILED` | 409 | Reload the summary |
| `SIMULATION_BUSY`, `INVALID_CALL_STATE` | 409 | Simulation tools |
| `SIMULATION_OFF` | 404 | Live mode has no simulation tools |
| `INVALID_MEETING_LINK` | 422 | `meetingUrl` |
| `END_BEFORE_START` | 422 | `endTime` |
| `START_IN_PAST` | 422 | `startDate`, `startTime` |
| `INVALID_LOCAL_TIME` | 422 | `startTime`, `endTime` |
| `WEEKDAYS_REQUIRED` | 422 | `weekdays` |
| `UNTIL_BEFORE_START` | 422 | `untilDate` |
| `NO_FUTURE_DATES` | 422 | `startDate`, `untilDate`, `weekdays` |
| `START_DATE_LOCKED` | 422 | `startDate` of a series |
| `LINK_PER_CALL`, `LINK_REQUIRED` | 422 | `meetingUrl`, `linkMode` |
| `MEDIA_UNAVAILABLE` | 422 | `microphone`, `camera` |
| `BRIDGE_INVALID_CREDENTIALS`, `BRIDGE_VERIFICATION_REQUIRED` | 422 | Bridge form |
| `WRONG_PASSWORD` | 422 | `currentPassword` |
| `CLOCK_BACKWARDS`, `CLOCK_TOO_FAR` | 422 | Simulation clock |
| `TOO_MANY_ATTEMPTS` | 429 | Wait 15 minutes |
| `INTERNAL_ERROR` | 500 | Unexpected problem |
| `BRIDGE_UNAVAILABLE`, `SERVICE_DEGRADED` | 503 | Try again later |
| `BRIDGE_NOT_READY` | 503 | The browser could not confirm the agent identity. Check the Bridge page and configured controls. |
