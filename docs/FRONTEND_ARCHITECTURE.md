# SHARE INDIA — ADMIN PANEL · FRONTEND_ARCHITECTURE.md

> **React 19 + Vite SPA**, JS/JSX only. Pair with `PRODUCT.md` — which now contains the **full field-level form inventory (§7)**. This file = how to build. **No TypeScript. No new libraries without approval.**

---

## 0. Non-negotiables

1. **`PRODUCT.md` is the source of truth** — routes/endpoints (§6), **every form field (§7)**, RBAC (§3).
2. **RHF uses `Controller` for every field — never `register`.** (Dynamic-list rows too.)
3. **Custom Tailwind tables** (no TanStack). Pagination, rows-per-page, column sort — **URL-search-param driven + API-backed** (§6).
4. **Search & filter components are URL-synced** — the URL is the single source of truth for list state.
5. URL params **`:id`**; pagination **`skip`+`limit`**.
6. **react-hot-toast** only; `<Toaster/>` mounted once at root.
7. Gate on **`permissions[]`**, never role names (§9).
8. Axios only inside `services/` (§11).

---

## 1. Core Stack

| Concern   | Choice                                                             | Notes                                                           |
| --------- | ------------------------------------------------------------------ | --------------------------------------------------------------- |
| Framework | **React 19 + Vite**                                                | react/JS template                                               |
| Language  | **JS/JSX only**                                                    | no TS                                                           |
| Styling   | **Tailwind v4** (`@tailwindcss/vite`)                              | tokens via `@theme` (§3)                                        |
| State     | **Redux Toolkit** + react-redux + redux-persist (auth only)        |                                                                 |
| Routing   | **React Router DOM v6**                                            | `useSearchParams` powers list state                             |
| Forms     | **React Hook Form (Controller)** + **Yup** (`@hookform/resolvers`) | + `useFieldArray` for dynamic lists                             |
| HTTP      | **Axios** (single instance)                                        |                                                                 |
| Toasts    | **react-hot-toast**                                                | clean on React 19 (peer `react >=16`)                           |
| Tables    | **Custom Tailwind**                                                | URL-synced, API-driven (§6)                                     |
| Charts    | **Recharts**                                                       | dashboard + share price; add `react-is` override if peer-warned |
| Rich text | one lightweight editor (e.g. react-quill-new / tiptap)             | pick one, wrap as `<RichTextField>` — **get approval**          |

---

## 2. Philosophy

Data-, form-, table-, permission-heavy. Optimise for reusable CRUD, centralised RBAC, URL-as-state, predictable module shape. Pages thin; logic in hooks + thunks + services.

---

## 3. Design System (adopt verbatim from the prototype)

### 3.1 Tokens — Tailwind v4 `@theme` + raw `:root`

```css
@import "tailwindcss";
@theme {
  --color-navy: #0c1c39;
  --color-navy-2: #102347;
  --color-navy-3: #16305c;
  --color-blue: #2257e0;
  --color-blue-dk: #1a45bd;
  --color-blue-lt: #eaf0fe;
  --color-gold: #c8901c;
  --color-gold-lt: #fbf3e2;
  --color-bg: #f4f6f9;
  --color-surface: #ffffff;
  --color-surface-2: #fafbfc;
  --color-border: #e3e7ed;
  --color-border-2: #d2d8e0;
  --color-ink: #13203a;
  --color-ink-2: #3d4a60;
  --color-muted: #6b7686;
  --color-muted-2: #919aa8;
  --color-green: #067647;
  --color-green-bg: #e7f6ee;
  --color-amber: #9a5a00;
  --color-amber-bg: #fdf3e2;
  --color-red: #b42318;
  --color-red-bg: #fdecea;
  --color-purple: #5b3fb8;
  --color-purple-bg: #f0ecfb;
  --color-teal: #0f7490;
  --color-teal-bg: #e5f4f8;
  --radius: 9px;
  --radius-sm: 6px;
  --radius-lg: 14px;
  --font-display: "Sora", sans-serif;
  --font-sans: "DM Sans", sans-serif;
  --font-mono: "JetBrains Mono", monospace;
}
:root {
  --sidebar-w: 248px;
  --topbar-h: 60px;
  --sh-sm: 0 1px 2px rgba(16, 30, 60, 0.06);
  --sh: 0 2px 8px rgba(16, 30, 60, 0.08);
  --sh-lg: 0 12px 40px rgba(12, 28, 57, 0.18);
}
```

### 3.2 Type

Headings/brand → **Sora** · body/UI → **DM Sans** (base 14px) · numbers/IDs/money → **JetBrains Mono** (`.mono` tabular-nums).

### 3.3 Component vocabulary

`<KpiCard>/<KpiGrid>` · `<Badge variant>` (maps in `constants/badges.js`) · `<DataTable>`+`<Pagination>`+`<RowsPerPage>` · `<Button variant size>` · field components (§8) · `<Modal>` · `<Drawer>` · `<Tabs>` · `<AppShell>` (Sidebar+Topbar+breadcrumb) · `<EmptyState>` · `<AlertsPanel>`.

---

## 4. App Shell

Topbar 60px (breadcrumb · search · `<AlertsPanel>` · member) + Sidebar 248px (grouped nav, filtered by permission) + content (`<PageHead>` + `<Outlet/>`). Nav groups: Overview · Investors · Listings · Sales & Data · Platform · Administration. `/login` + `/forgot-password` render bare.

---

## 5. Folder Structure

```txt
src/
├── components/  buttons/ inputs/ tables/ modals/ drawers/ badges/ feedback/ charts/ forms/ layout/
├── pages/       auth/ dashboard/ users/ kyc/ shares/ corporateActions/ bonds/ leads/
│               faq/ broadcasts/ team/ roles/ sectors/ legal/ configurations/
├── redux/       store.js axiosClient.js slices/ actions/
├── services/    <module>Service.js          # only place axios is called
├── router/      index.jsx ProtectedRoute.jsx RoleRoute.jsx
├── hooks/       useAuth usePermission useTableQuery useDebounce useModal
├── validation/  <module>Schema.js           # Yup
├── constants/   badges.js nav.js permissions.js routes.js options.js
├── utils/       notify.js format.js query.js
├── styles/      App.jsx  main.jsx
```

---

## 6. List State = URL (custom tables, search, filters)

URL query string is the **single source of truth** for list screens; Redux holds only the server response.

**Param contract:** `?skip=0&limit=20&sortBy=createdAt&sortOrder=desc&search=&<filterKey>=` (defaults skip=0/limit=20; changing `limit`/`search`/a filter resets `skip=0`).

**`useTableQuery()`** (on `useSearchParams`, `{replace:true}`): returns `{ query, setPage, setLimit, setSort, setSearch, setFilter, resetAll }`.

**Flow:** URL → `useTableQuery` → `useEffect` dispatch `fetchX(query)` → service → axios (sends skip/limit/sort/search/filters) → slice `{list,totalCount,loading,error}` → render. Header click→`setSort`; pager→`setPage/setLimit`; `<SearchInput>`(debounced)→`setSearch`; `<Filters>`→`setFilter`. All write the URL → refetch.

**`<DataTable>`** (presentational): `{columns,rows,loading,sortBy,sortOrder,onSort,onRowClick}`; sortable headers ▲/▼; skeleton + empty states; `.mono` numerics. **`<ResourceList>`** wraps `useTableQuery`+redux+filters+table+pager so a listing is mostly config. Filter components (`<SearchInput>` debounced 300ms, `<FilterSelect>`, `<FilterMultiSelect>`, `<FilterDateRange>`) all read `query` / write via setters; `Reset` → `resetAll`.

**Abort on change (every listing).** When the query changes (or the page unmounts), the previous in-flight request is cancelled — no stale rows from a slower earlier response, no wasted bandwidth. Use RTK's built-in abort:

```js
useEffect(() => {
  const promise = dispatch(fetchUsers(query)); // thunk receives thunkAPI.signal
  return () => promise.abort(); // cancels on query change / unmount
}, [dispatch, queryKey]); // queryKey = JSON of the parsed query
```

The thunk forwards `signal` to the API method → Axios cancels the request. Cancellations are **not** treated as errors (see §11): the slice ignores them and no toast fires.

---

## 7. Redux

### 7.1 Slice shape & persistence

Standard slice: `{ list:[], current:null, loading:false, error:null, totalCount:0 }` (query state lives in URL, not slice). Singletons (config/legal): `{ data, loading, error }`. Persist **auth only** (`token, member, roles[], permissions[]`). Wiring per module: `slices/<m>Slice.js` (+extraReducers) · `actions/<m>Actions.js` · `services/<m>Service.js` (API methods only). Thunk manifest in `SCAFFOLD_PROMPT.md`.

### 7.2 `createAppThunk` — one try/catch, never repeated

**Do not write try/catch in individual thunks.** Wrap `createAsyncThunk` once (`redux/createAppThunk.js`) so every thunk gets identical error + cancellation handling:

```js
export const createAppThunk = (type, fn) =>
  createAsyncThunk(type, async (arg, thunkAPI) => {
    try {
      return await fn(arg, thunkAPI); // fn calls a service; may use thunkAPI.signal
    } catch (err) {
      if (err.code === "ERR_CANCELED")
        return thunkAPI.rejectWithValue({ canceled: true });
      return thunkAPI.rejectWithValue(err); // already normalised {code,message} by axios layer
    }
  });
// usage: export const fetchUsers = createAppThunk('users/fetch',
//          (query, { signal }) => userService.getUsers(query, signal));
```

The axios layer already normalises + toasts errors, so thunks just `rejectWithValue`. In `extraReducers`, **ignore canceled rejections** (`if (action.payload?.canceled) { state.loading = false; return; }`) so a cancelled request never sets `error` or clears `list`.

### 7.3 Form-reset hygiene (no stale data leaking between screens)

Create forms must open **empty**; edit forms hydrate from the fetched entity; switching edit → create must not carry data over. Standards:

- Create uses empty `defaultValues` (`EMPTY_SHARE`, etc.) and **never** reads slice `current`.
- Edit calls `reset(entity)` once the fetch resolves (effect on `current?.id`).
- **Remount on route change**: render the form with `key={`${mode}:${id ?? sid}`}` so navigating between add/edit fully remounts RHF — no residual values.
- Slice owns a `clearCurrent` reducer; edit/detail pages dispatch it on unmount, and create pages dispatch it on mount. So `current` is never stale.

### 7.4 Draft slice for previewable forms (non-persisted)

A `formDrafts` slice (NOT persisted) holds large-form working state keyed by session id: `{ bySid: { [sid]: { values, mode, entityId? } } }`, with `setDraft({sid,values})` / `clearDraft(sid)`. Used only by the Share/Bond preview flow (§8.7). Because each browser tab has its own in-memory store, drafts are tab-isolated by construction; the `sid` (§8.7) adds intra-tab correlation and a guaranteed-fresh draft per "Add".

---

## 8. Forms — RHF **Controller** + Yup (the detailed part)

**One `useForm` per screen. Every field via `<Controller>`. No `register`.** Field-level specs (which fields, M/O, validation) are in **`PRODUCT.md §7` — build forms to match exactly.**

### 8.1 Input-type → component map

Build one controlled component per type; each accepts `value/onChange/onBlur/error` so RHF `field` spreads straight in.

| `PRODUCT.md §7` Input Type      | Component                                | Notes                                                                                        |
| ------------------------------- | ---------------------------------------- | -------------------------------------------------------------------------------------------- |
| Text                            | `<TextField>`                            |                                                                                              |
| Number                          | `<NumberField>`                          | numeric, optional min/max                                                                    |
| Email                           | `<TextField type="email">`               |                                                                                              |
| Password                        | `<PasswordField>`                        | show/hide toggle                                                                             |
| OTP (6-digit)                   | `<OtpField>`                             | 6 boxes, auto-advance, resend timer                                                          |
| Currency (₹)                    | `<CurrencyField>`                        | ₹ prefix, number out                                                                         |
| Dropdown — react select package | `<SelectField options>`                  | options from `constants/options.js`                                                          |
| Dropdown — Dynamic (API)        | `<SelectField>` fed by a thunk           | sectors / roles / permission-groups / published-shares / user-search                         |
| Tab Toggle                      | `<TabToggle>`                            | (Buy/Sell — user app)                                                                        |
| Checkbox                        | `<CheckboxField>`                        | single boolean                                                                               |
| Checkbox Group                  | `<CheckboxGroupField>`                   | array (channels, permission groups)                                                          |
| Toggle / Switch                 | `<SwitchField>`                          | Active/Suspended, Published/Draft                                                            |
| Date Picker                     | `<DatePickerField>`                      | ISO date                                                                                     |
| Date-Time Picker                | `<DateTimeField>`                        | broadcast schedule                                                                           |
| Date Range                      | `<FilterDateRange>`                      | filter only (URL-synced)                                                                     |
| File Upload                     | `<FileUploadField>`                      | variants: image (logo), pdf (docs), csv/xls (bulk); ≤5MB; preview/thumbnail; own error state |
| Rich Text                       | `<RichTextField>`                        | About, Issuer info, FAQ answer, legal, templates                                             |
| Textarea                        | `<TextareaField>`                        | message, internal note                                                                       |
| Search                          | `<SearchInput>`                          | filter only (URL-synced)                                                                     |
| Dynamic List (add/remove)       | `useFieldArray` + row of `<Controller>`s | financials, highlights, strengths, weaknesses, repayment, historical price                   |
| Auto-fetch (read-only)          | `<ReadOnlyField>`                        | value derived from another field's API result                                                |

### 8.2 Multi-section forms (Share, Bond)

Split a large form into **section sub-components** (`<CompanyInfoSection/>`, `<FinancialsSection/>`, `<PriceSection/>`, …) but keep **one `useForm`** at the page; pass `control` down. Use nested names (`company.name`, `price.current`). Persist scroll/section state locally. The bond form (largest) and share form both follow this.

### 8.3 Dynamic lists (`useFieldArray`)

```jsx
const { fields, append, remove } = useFieldArray({
  control,
  name: "financials",
});
fields.map((f, i) => (
  <Controller
    name={`financials.${i}.revenue`}
    control={control}
    render={({ field, fieldState }) => (
      <CurrencyField {...field} error={fieldState.error?.message} />
    )}
  />
));
```

Applies to: share **Financials** (per-FY rows) + optional **Historical Price** rows; bond **Highlights/Strengths/Weaknesses** + **Repayment** rows.

### 8.4 File uploads

`<FileUploadField>` uploads via the module service (e.g. bond docs → `POST /uploads` → store returned ref in the form value). Logo upload has its own failure state. Bulk uploads use `<BulkUpload>` (download template → fill → upload → render `{created/updated, errors[]:{row,reason}}`).

### 8.5 Status-flow controls

Share/Bond content status is **buttons, not a dropdown**: Save Draft · Submit for Review · Publish (Publish visible only with `share.publish`/`bond.publish`). FAQ status + investor account status are `<SwitchField>` toggles.

### 8.6 Create/Edit reuse + validation

One `<EntityForm mode="create|edit">` per resource; **shared Yup schema** in `validation/<m>Schema.js` (edit may relax required-file rules). Show field errors from `fieldState`; toast on submit failure with input preserved.

### 8.7 Preview-before-submit for large forms (Share, Bond) — `sid`-scoped, tab-safe

Large create/edit forms get a **Preview step** before the write call: fill → **Preview** (read-only render of exactly what will be sent) → **Confirm & Submit**. The flow is isolated per browser tab via a session id (`sid`) carried in URL search params, so creating two things in two tabs never collide.

**Mechanics:**

1. On entering `/share/add`, if there's no `?sid`, generate one with **`crypto.randomUUID()`** (no new library) and `navigate(replace)` to `/share/add?sid=<id>`; initialise an empty draft for that `sid` in the `formDrafts` slice (§7.4).
2. The RHF form hydrates from `formDrafts.bySid[sid].values` (empty on first entry). **Preview** writes current `getValues()` to the draft (`setDraft`) and navigates to `/share/preview?sid=<same>`.
3. The **Preview page** reads the draft by `sid` and renders it read-only. **Edit** → back to the form (same `sid`; RHF `reset(draft.values)` re-hydrates). **Confirm & Submit** → dispatch the create/update thunk → on success `clearDraft(sid)` and navigate to the listing/detail.
4. **Tab isolation:** each tab has its own in-memory store _and_ its own `sid` → no cross-tab bleed. **Never store drafts in localStorage** (shared across tabs). Optional refresh-survival: mirror the draft to `sessionStorage` under `draft:<sid>` (sessionStorage is per-tab) — keep this optional and behind the same `useDraftSession` hook.
5. **Cleanup:** clear the draft on successful submit and on explicit Cancel; the `formDrafts` slice is non-persisted so anything left is dropped on tab close.

A single `useDraftSession()` hook encapsulates: ensure-`sid`-in-URL, read/write/clear draft, and (optional) sessionStorage mirror. Smaller forms (user, FAQ, sector, corporate action, team, role, broadcast, configurations) submit directly — **no preview needed.**

---

## 9. RBAC

Login → `{token, roles[], permissions[]}`. Gate: route `<RoleRoute requires="share.publish">`, component `usePermission().can(...)`, action `<Button requires>`, sidebar nav filtered by permission. Roles builder (`/roles/add|edit`) loads `GET …/permission-groups`, submits `{name, permissionGroups[]}`. Never a client-side role enum.

---

## 10. Routing

Mirror `PRODUCT.md §6`. `/login`+`/forgot-password` bare; rest = `ProtectedRoute → AppShell → RoleRoute(requires)`; all lazy.

---

## 11. API Layer

**Flow:** `Page → Hook → thunk (createAppThunk) → service → API method → axiosClient`.

### 11.1 Reusable request methods (`services/api.js`)

**Services never call `client.get/post/...` directly.** Wrap each verb once so config, envelope-unwrapping, multipart, and blob handling live in one place:

```
getAPI(url, { params, signal })          // returns unwrapped data
postAPI(url, data, { signal })
putAPI(url, data, config)
patchAPI(url, data, config)
deleteAPI(url, config)
uploadAPI(url, formData, { signal, onUploadProgress })   // multipart (bulk, docs, logo)
downloadAPI(url, { params })                              // responseType:'blob' (templates, CSV export)
```

Each delegates to the shared `client` instance. A service method is then one line, e.g. `getUsers: (query, signal) => getAPI('/admin/users', { params: query, signal })`.

### 11.2 axiosClient interceptors

Attach `Authorization: Bearer <token>`; serialise `skip/limit/sort/search/filters`; **unwrap the success envelope** → return `data` (`{array,totalCount}` or object). On error, normalise → reject `{code,message}`:

- **`axios.isCancel(err)` / `err.code==='ERR_CANCELED'`** → rethrow **without** toast (it's an intentional abort, see §6).
- **401** → dispatch `logout()` + redirect `/login`.
- **403** → `toast.error("You don't have permission")`, no logout.
- otherwise → `toast.error(message)`.

`utils/notify.js` standardises success toasts (`notify.saved('Share')`). Because errors + cancellations are handled centrally here and in `createAppThunk` (§7.2), **no thunk or component writes its own try/catch.**

---

## 12. Error/Empty/Loading

Every data screen: loading skeleton · `<EmptyState>` · API error+retry · permission-denied · 401→logout. Forms: Controller/Yup field errors + failed-submit toast (input preserved). Bulk: row-level error table.

---

## 13. Performance

Lazy routes · debounced search · server pagination · `React.memo` table rows · Recharts only where needed · lean store (server data only).

---

## 14. Naming

Components PascalCase (`UserTable.jsx`, `BondForm.jsx`, `RoleBuilder.jsx`) · hooks `useX` · `<module>Slice/Actions/Service.js` · permissions dot.case (`share.publish`) · routes via `ROUTES.SHARE_EDIT(id)`.

---

## 15. AI Agent Rules

1. **`PRODUCT.md` wins** — read §6 (routes), **§7 (every form field)**, §3 (RBAC) before coding.
2. RHF = **`Controller` only**; dynamic lists via `useFieldArray` (rows still `<Controller>`).
3. Build each form **field-for-field per `PRODUCT.md §7`** with its Yup schema.
4. Tables/search/filters = **custom Tailwind + URL-synced + API-driven**; no TanStack, no local-only list state.
5. Gate on **`permissions[]`**; use `:id` + `skip`/`limit`.
6. Reuse `<ResourceList>`, `<DataTable>`, `<EntityForm>`, `<BulkUpload>`, the §8.1 field components.
7. Axios only in `services/`; never mix UI + API.
8. §3 tokens/components verbatim. All toasts via react-hot-toast (`utils/notify.js`).
9. **No TypeScript. No new libraries without approval** (incl. the rich-text editor — confirm first).
10. Maintainable over clever.
11. **No raw try/catch in thunks/components** — use `createAppThunk` (§7.2); errors/cancellations are handled centrally.
12. **Services call the reusable API methods** (`getAPI/postAPI/...` §11.1), never `client.*` directly.
13. **Every listing aborts the previous request** on query change/unmount (§6); cancellations are not errors.
14. **Large forms (Share, Bond) use the `sid`-scoped Preview flow** (§8.7); drafts go in the non-persisted `formDrafts` slice, never localStorage.
15. **Reset/remount forms on route change** (§7.3) — create opens empty, edit hydrates; clear slice `current` so nothing leaks edit → create.
