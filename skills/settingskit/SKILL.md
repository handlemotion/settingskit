---
name: settingskit
description: Build opinionated, Eevee-styled settings pages with @handlemotion/settingskit. Use when designing or implementing any settings UI, choosing how to group settings into pages/tabs and islands, picking the right row kind (toggle, select, value+dialog, integration/action, profile, link, input), or wiring save/toast/confirmation UX patterns.
---

# SettingsKit UX & Implementation Guide

Build calm, scannable, island-and-row settings pages using `@handlemotion/settingskit`.

## 1. Setup

Import the stylesheet once at your app entry point and mount `<SettingsToaster />` once at the root:

```tsx
import '@handlemotion/settingskit/styles.css';
import { SettingsToaster } from '@handlemotion/settingskit';
```

Theme support works automatically via `prefers-color-scheme` and `[data-theme="light" | "dark"]`. Use `useTheme()` with `<ThemeRow />` to let users pick `system | dark | light`.

## 2. Choose Your API: Components vs Schema

- **React Components (default)**: Use `<SettingsPage>`, `<SettingsIsland>`, and semantic row components (`ToggleRow`, `SelectRow`, `ValueRow`, `ActionRow`, `ProfileRow`, `LinkRow`, `InputRow`) whenever rows trigger async API calls, open dialogs, show live errors, or render custom icons/menus. `<SettingsIsland>` inserts hairline dividers between rows automatically—never add `<RowDivider />` by hand inside an island.
- **Declarative Schema (`<SettingsRenderer />`)**: Use when generating a settings page from JSON/config, prototyping rapidly, or driving simple preferences from a flat `values` record and `onChange(id, value)` / `onAction(actionId, rowId)` handlers.

## 3. Page & Tab Architecture

Keep settings inside a single centered column (`SettingsPage`, `450px` max width).

- **1–3 islands total (≤ 12 rows)**: Do **not** add tabs. Render islands directly inside `<SettingsPage>`.
- **4+ islands or distinct domains**: Split into **2–5 sticky pill tabs** via `<SettingsPage tabs={[...]}>`.
- **Never render 1 tab.** Never exceed 5–6 tabs—if you have more, merge related domains.
- **Name tabs with short nouns**: `General`, `Connections`, `Notifications`, `Security`, `Billing`. Never append "Settings" (`General`, not `General Settings`).
- **Default tab**: Put the user's most-visited surface first (usually `General` with profile + core setup + everyday preferences).

## 4. Grouping Settings into Islands

An island (`<SettingsIsland>`) is one rounded card representing a single mental model.

- **Target 2–6 rows per island.** A 1-row island is fine for a standalone entity (signed-in profile header, single primary integration like a password manager, or an isolated danger action). If an island exceeds ~7 rows, split it into two focused islands.
- **Top-to-bottom island order on a page**:
  1. **Identity / Profile header** (untitled `<SettingsIsland>` containing a single `<ProfileRow />`).
  2. **Core setup & integrations** (OAuth connections, API keys, devices).
  3. **Domain preferences** (grouped by feature: e.g. `Voice`, `Notifications`, `Appearance`).
  4. **Account details** (`Name`, `Email`, `Theme`).
  5. **Danger zone** (always last; never mix destructive account deletion with normal toggles).
- **Section titles**: Short, sentence-case noun phrases (`Password manager`, `Voice`, `Account`). Omit the title when the card is self-evident (such as the top `ProfileRow`).
- **Header actions (`action={<SectionAction>...</SectionAction>}`)**: Use only for collection islands that let users add items (e.g. `+ Add device`, `+ Add webhook`).
- **Footers (`footer="..."`)**: Use sparingly for a 1-sentence explanation that applies to the whole island (e.g. billing cadence or data retention scope).

## 5. Choosing the Right Row Kind

| Setting / Intent | Component | UX Pattern & Rules |
| --- | --- | --- |
| On/off preference with immediate effect | `ToggleRow` | Auto-save immediately on toggle. Never pair with a Save button. |
| 2–7 mutually exclusive options | `SelectRow` | Use `InlineSelect` on the right. Keep labels short (1–3 words). |
| App color scheme (`System`/`Dark`/`Light`) | `ThemeRow` | Pair with `useTheme()`. Place in `Account` or `Appearance` island. |
| Identity or editable scalar (`Name`, `Email`, `Workspace URL`) | `ValueRow` | Show current value muted + `Edit` button that opens `SettingsDialog`. Avoid raw inline inputs in main islands so users don't accidentally edit while scrolling. |
| External service, OAuth provider, API key, or device | `ActionRow` | `56px` rich row with `IconBadge` (or `faviconUrl`), `StatusDot`, 1-line subtitle, and a single primary `Button` (`Connect`, `Disconnect`, `Manage`) or `RowMenu` when 3+ actions exist. |
| Signed-in user summary | `ProfileRow` | `60px` row in an untitled top island with avatar/initials, name, email, and `Sign out` (`variant="danger"`). |
| Sub-view, docs, or legal page | `LinkRow` | Whole row is clickable; shows right chevron (internal) or external-link icon (`external`). |
| Compact inline input (mostly inside dialogs or forms) | `InputRow` | Use inside `SettingsDialog` or dedicated form cards; avoid in main preference islands. |
| Empty, loading, or failed collection island | `SettingsIsland` props | Pass `loading`, `error`, or `empty={<EmptyState ... />}` directly to `SettingsIsland`. |

## 6. Interaction, Save & Feedback Patterns

- **Auto-save preferences**: `ToggleRow`, `SelectRow`, and `ThemeRow` apply immediately. Stay silent on success (the control itself is the feedback); call `notify.error('Could not save setting')` only if persistence fails and roll back the UI state.
- **Explicit dialogs for edits & secrets**: Clicking `Edit` on a `ValueRow` or `Connect`/`Manage` on an `ActionRow` opens `<SettingsDialog>` with a single focused form, `Cancel` + `Save` (`variant="primary"`) buttons, inline validation error if needed, and `notify.success(...)` on completion.
- **Confirm destructive actions**: Removing a device, revoking a key, or deleting a workspace must either use `<ConfirmDialog variant="danger">` or an undoable toast (`notify.success('Device removed', { action: { label: 'Undo', onClick } })`).
- **3+ actions on a row**: Never stack multiple buttons in one row. Use `ActionRow` with `menuItems` (`RowMenu`) and place the destructive item last after a `{ type: 'separator' }` with `tone: 'danger'`.

## 7. Icons & Provider Logos

Never hand-roll or hand-draw `<svg>` icons for settings UI or providers.

- **UI & settings icons** (tabs, devices, controls, generic rows): Import from an established icon library. **Central Icons** (`@central-icons-react/*`) is ideal when your project holds an Iconists license; otherwise use **Lucide** (`lucide-react`, the open-source default bundled by SettingsKit).
- **Provider & brand icons** (OAuth providers, MCP servers, third-party integrations): Pull official marks from **`@ridemountainpig/svgl-react`** (`svgl.app` React components, picking light/dark variants when available) or pass `faviconUrl="https://..."` on `<ActionRow />` so `<ServiceFavicon />` loads the site's favicon automatically.
- **No inline `<svg>` paths**: If a provider has no `svgl` component, fall back to `faviconUrl` (never draw a stand-in logo by hand).

## 8. Copy & Micro-Typography Hygiene

- **Sentence case** everywhere (`Thinking depth`, `Silence timeout`, `Password manager`).
- **One-line subtitles**: Row descriptions truncate to one line—keep them under ~55 characters.
- **Metadata formatting**: Join compact facts with a middle dot (` · `), e.g. `macOS · Built-in Speakers · Active now`.
- **Action verbs**: Use specific verbs (`Connect`, `Disconnect`, `Manage`, `Edit`, `Sign out`) instead of generic `Click here` or `Submit`.

See [references/patterns.md](references/patterns.md) for copy-paste examples of both the React Component API and the Declarative Schema API.
