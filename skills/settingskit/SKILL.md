---
name: settingskit
description: Build canonical, drift-proof island-and-row settings pages with @handlemotion/settingskit. Use when designing or implementing any settings UI, wiring host controls/toasts/skullet into SettingsKit, adding profile photo editors, dynamic loading skeletons, empty states, quota meters, dirty-state save bars, or reviewing settings code for kit drift.
---

# SettingsKit UX & Implementation Guide

Build calm, scannable, drift-proof island-and-row settings pages using `@handlemotion/settingskit`. Do not build local wrapper kits, custom rows, hand-rolled skeletons, or raw `sk-*` markup.

## 1. Setup & Host Wiring

Import the stylesheet once at your app entry point:

```tsx
import '@handlemotion/settingskit/styles.css';
```

- **Host app UI & toast wiring**: Wrap your settings tree in `<SettingsKitProvider components={...} toast={...} skullet={...}>` so SettingsKit delegates controls (`Button`, `Switch`, `Input`, `Select`, `Menu`, `Dialog`, `ConfirmDialog`) and notifications (`toast.success`, `toast.error`, `toast.prompt`, `toast.dismiss`) to your host design system while keeping geometry, spacing, and visual hierarchy locked.
- **Standalone / partial fallback**: Anything omitted from `<SettingsKitProvider>` automatically falls back to SettingsKit's built-in components, `<SettingsToaster />`, and built-in `skullet` config (`{ reveal: { hold: 150 } }`).
- **Toast routing**: Always call `useSettingsNotify()` inside settings components so notifications route to the host adapter when wired. When `toast` is wired, `<SettingsToaster />` returns `null`.
- **Theming**: Light and dark mode follow `prefers-color-scheme` and `[data-theme="light" | "dark"]`. Pair `useTheme()` with `<ThemeRow />`. Both `--sk-*` and `--skullet-*` variables automatically follow the active theme.

## 2. Canonical Component Selection ("For X, always use Y")

Never invent local alternatives for any surface covered here:

| For... | Always use... | Rules |
| --- | --- | --- |
| Page shell & centered column | `SettingsPage` | `450px` max width. Pass `tabs={[...]}` only when you have **2–5 domains** (4+ islands). Never render 1 tab. |
| Optional page title bar | `SettingsPageHeader` | Optional left `avatar`, `18px` medium `title`, optional `description`, and optional `actions`. Do not put Save buttons here—use `usePendingChanges` / `SaveBar`. |
| Section chrome & anchor | `SettingsSection` | Locked `13px` muted title, auto-anchor via `settingsSectionId(title)`, optional `info` tooltip behind info icon, optional `description`, optional `footer`, optional `action` (`SectionAction`). |
| Island card of rows | `SettingsIsland` | `12px` rounded card with automatic hairline dividers between rows. Never insert `<RowDivider />` by hand inside `SettingsIsland`. |
| Async loading state | `SettingsIsland` (`loading` + `sample` / `children` + `skeletonId`) or `SettingsSkeleton` | Powered by `skullet` with 150ms flash-prevention hold. **Never** hand-roll pulse `<div>` skeletons or spinner-only cards. |
| Empty or restricted section | `EmptyState` | Fixed `240px` height so sections never jump height. Built-in hairline `tray` (`variant="empty"`) and `lock` (`variant="restricted"`) illustrations. Never pass `action` on `restricted`. |
| Profile / workspace identity card | `ProfileRow` | `size="default"` (`48px` `UserAvatar`) for the top untitled identity island; `size="compact"` (`40px`) for member lists. Pass `onEditPhoto` to make the avatar interactive with hover camera overlay. |
| Standalone photo editing row | `PhotoRow` (alias `AvatarRow`) | Clean `52px` row (`Photo` label + `28px` `UserAvatar` + `Edit` button). Automatically opens `PhotoEditorDialog` when `onSave` is passed. |
| Profile photo editor modal | `PhotoEditorDialog` | Drag-and-drop dashed zone, `72px` (`size="xl"`) circular `UserAvatar` with ring, `Choose photo` / `Change photo`, inline `role="alert"` error, `Remove` (danger), `Cancel`, `Save`. |
| Avatar / initials anywhere | `UserAvatar` | Canonical sizes: `xs` (`24px`), `sm` (`28px`), `md` (`34px`), `compact` (`40px`), `lg` (`48px`), `xl` (`72px`). Handles image error fallback automatically. |
| On/off preference | `ToggleRow` | Applies immediately on toggle. Never pair with a Save button. |
| 2–7 mutually exclusive options | `SelectRow` | Uses `InlineSelect`. Keep labels 1–3 words. Text-only options unless each represents a visual mode (like Theme). |
| Color scheme (`System`/`Dark`/`Light`) | `ThemeRow` | Pair with `useTheme()`. Place in `Account` or `Appearance`. |
| Editable scalar (`Name`, `Email`, `Slug`) | `ValueRow` | Muted current value + `Edit` button opening `SettingsDialog`. Avoid raw inline inputs in main preference islands. |
| External service, key, device, OAuth | `ActionRow` | `56px` rich row with `IconBadge` (or `faviconUrl`), `StatusDot`, 1-line subtitle, and one `Button` or `RowMenu` (when 3+ actions exist). |
| Add item at bottom of collection island | `AddRow` | Dashed `34×34` icon badge + muted label (`Add a device`, `Add an email`). Use inside collection islands instead of custom button rows. |
| Usage / quota bar | `MeterRow` | Label (+ optional `hint`), right-aligned `tabular-nums` `amount`, rounded progress track. Set `tone="warn"` or `tone="danger"` near/at limits. |
| Sub-view, docs, or legal page | `LinkRow` | Full-row interactive button/link with chevron or `external` icon. |
| Compact inline input (in dialogs/forms) | `InputRow` | Use inside `SettingsDialog` or dedicated form cards; avoid in main preference islands. |
| Dirty-state Save / Discard prompt | `usePendingChanges` or `SaveBar` | Bottom-right floating bar/toast. Routes to `toast.prompt` when wired by host, otherwise uses persistent `sonner` bottom-right toast. |
| Destructive confirmation | `ConfirmDialog` | `variant="danger"` for sign out, leave, remove, revoke, or delete—or use undoable toast (`action: { label: 'Undo', onClick }`). |
| 3+ actions on a row | `RowMenu` | Every menu item **must** include a leading `14px` outlined icon. Destructive items sit last after `{ type: 'separator' }` with `tone: 'danger'`. |

## 3. Loading-State Rules (`skullet`)

SettingsKit bundles `skullet` so async surfaces render shape-matched bones that smoothly resize and crossfade into real content—with a built-in **150ms flash-prevention hold**.

- **Island loading**: Pass `loading`, `skeletonId` (stable key across visits), `loadingLabel`, and either `sample` rows or real `children`:
  ```tsx
  <SettingsIsland
    title="Devices"
    skeletonId="settings-devices"
    loading={isLoading}
    loadingLabel="Loading devices"
    sample={<ActionRow label="Studio MacBook Pro" description="macOS · Active now" />}
  >
    {devices.map((d) => <ActionRow key={d.id} label={d.name} description={d.meta} />)}
  </SettingsIsland>
  ```
- **Data-driven loading**: Wrap an island or section in `<SettingsSkeleton id="..." data={data} sample={SAMPLE} label="Loading billing">{(resolved) => ...}</SettingsSkeleton>`.
- **Never** render blank cards, `animate-pulse` placeholder divs, or full-section spinners when `skullet` applies.
- **Never** drop `label` on async skeletons—screen readers announce it via `[skullet-status]`.

## 4. Standardized Page & Island Structure

- **Top-to-bottom island order**:
  1. Identity / Profile header (untitled `<SettingsIsland>` containing `<ProfileRow />`).
  2. Core setup & integrations (OAuth providers, API keys, devices).
  3. Domain preferences (grouped by feature: `Voice`, `Notifications`, `Appearance`).
  4. Account details (`PhotoRow`, `Name`, `Email`, `ThemeRow`).
  5. Usage / Billing (`MeterRow`, plan info).
  6. Danger zone (always last; never mix destructive account deletion with normal toggles).
- **Avoid 1-row titled sections** unless the row is a standalone entity (profile header, single primary integration, isolated danger zone). Fold lone actions like `Sign out` or `Leave workspace` into their related group.
- **Empty states**: Keep `title` short and clear (`No passkeys yet`, `No devices signed in`).
  - For `variant="empty"`: pair `title` with either a single `action` button (`Add passkey`) **or** a one-line `description`.
  - For `variant="restricted"`: omit `action` (suppressed automatically) and explain access in one line (`Ask a workspace admin for access.`).

## 5. Copy & Micro-Typography Rules

- **Sentence case everywhere**: `Thinking depth`, `Silence timeout`, `Password manager`, `Edit photo`, `Add a passkey`.
- **One-line descriptions**: Subtitles truncate to one line—keep them under ~55 characters.
- **Middle-dot metadata**: Join compact facts with ` · ` (e.g. `macOS · Built-in Speakers · Active now`, `PNG, JPEG, or WebP · Drop or browse`).
- **Standardized section titles**: `Account`, `Devices`, `Connections`, `Integrations`, `Preferences`, `Notifications`, `Security`, `Usage`, `Billing`, `Danger zone`.
- **Specific action verbs**: `Connect`, `Disconnect`, `Manage`, `Edit`, `Change photo`, `Remove`, `Sign out`. Never `Click here`, `OK`, or `Submit`.
- **No em dashes** in UI labels or helper copy.

## 6. Anti-Drift Rules (Review Checklist)

Before shipping any settings PR, verify none of the following exist in feature code:

- **No raw `sk-*` class markup** (`className="sk-row"`, `className="sk-avatar"`, etc.) outside `@handlemotion/settingskit`.
- **No local wrapper kits** re-implementing `PhotoRow`, `ProfileRow`, `AddRow`, `MeterRow`, `EmptyState`, `SettingsPageHeader`, `SaveBar`, or `SettingsSkeleton`.
- **No hand-rolled floating bars/toasts** (`fixed bottom-…`) — use `usePendingChanges`, `SaveBar`, or `useSettingsNotify`.
- **No text-only `ghost` or `link` buttons** in settings rows; `ghost` is only for icon-only triggers (`RowMenu`, info icon).
- **No raw inline `<input>` elements** inside main preference islands — use `ValueRow` + `Edit` → `SettingsDialog` (or `InputRow` inside dedicated form cards/dialogs).
- **No hand-drawn `<svg>` UI icons or provider logos** — use `lucide-react` (or Central Icons), `@ridemountainpig/svgl-react` for brand marks, or `faviconUrl` on `ActionRow`.
- **No unframed `EmptyState`** outside a `SettingsCard` / `SettingsIsland`.
- **No one-row titled sections** that belong inside an adjacent related island.
- **No custom skeleton loaders** — always use `SettingsSkeleton` or `SettingsIsland` `loading` props.

## 7. Declarative Schema API

When rendering settings from JSON/config, use `<SettingsRenderer schema={...} values={...} onChange={...} onAction={...} />`. Supported row kinds: `toggle`, `select`, `theme`, `value`, `input`, `action`, `profile`, `photo`, `add`, `meter`, and `link`. Islands also support `info`, `description`, `loading`, `loadingLabel`, `skeletonId`, and `emptyVariant`.

See [references/patterns.md](references/patterns.md) for copy-paste examples of every canonical pattern.
