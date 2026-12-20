# SettingsKit

**SettingsKit** is an opinionated React library and agent skill for building calm, island-and-row settings pages. Wire it to your app's own dropdowns, dialogs, and toasts, or omit them to fall back to SettingsKit's built-in UI.

## Install

```bash
pnpm add @handlemotion/settingskit
```

## Usage

Import the stylesheet once at your app entry point, then compose pages from `<SettingsPage>`, `<SettingsIsland>`, and semantic row components:

```tsx
import { useState } from 'react';
import '@handlemotion/settingskit/styles.css';
import {
  ProfileRow,
  SelectRow,
  SettingsIsland,
  SettingsPage,
  SettingsToaster,
  ThemeRow,
  ToggleRow,
  ValueRow,
  useSettingsNotify,
  useTheme,
} from '@handlemotion/settingskit';

export function Settings() {
  const toast = useSettingsNotify();
  const [theme, setTheme] = useTheme();
  const [model, setModel] = useState('pro');
  const [alerts, setAlerts] = useState(true);

  return (
    <>
      <SettingsPage>
        <SettingsIsland>
          <ProfileRow
            name="Alex Rivera"
            subtitle="alex@example.com"
            actionLabel="Sign out"
            actionVariant="danger"
            onAction={() => toast.success('Signed out')}
          />
        </SettingsIsland>

        <SettingsIsland title="Preferences">
          <SelectRow
            label="Model"
            value={model}
            options={[
              { value: 'fast', label: 'Fast' },
              { value: 'pro', label: 'Pro' },
            ]}
            onChange={setModel}
          />
          <ToggleRow
            label="Task alerts"
            description="Notify when background runs finish"
            checked={alerts}
            onChange={setAlerts}
          />
          <ThemeRow value={theme} onChange={setTheme} />
        </SettingsIsland>

        <SettingsIsland title="Account">
          <ValueRow
            label="Name"
            value="Alex Rivera"
            onEdit={() => toast.success('Edit dialog opened')}
          />
        </SettingsIsland>
      </SettingsPage>
      <SettingsToaster />
    </>
  );
}
```

## Use your own components & toasts

Wrap your settings tree in `<SettingsKitProvider>` to wire your app's own `Menu`, `Select`, `Dialog`, `ConfirmDialog`, `Button`, `Switch`, `Input`, or `toast` adapter. Anything you don't override falls back to SettingsKit's built-in UI automatically, and `<SettingsToaster />` becomes a no-op when a custom `toast` adapter is wired.

```tsx
import { SettingsKitProvider } from '@handlemotion/settingskit';
import { MyMenu, MySelect, myToast } from './ui';

export function AppSettings() {
  return (
    <SettingsKitProvider
      components={{ Menu: MyMenu, Select: MySelect }}
      toast={{
        success: (title, opts) => myToast.success(title, opts),
        error: (title, opts) => myToast.error(title, opts),
      }}
    >
      <Settings />
    </SettingsKitProvider>
  );
}
```

## Declarative schema

Generate single-page or tabbed settings directly from a typed JSON/object schema with `<SettingsRenderer />`:

```tsx
import { SettingsRenderer, type SettingsSchema } from '@handlemotion/settingskit';

const schema: SettingsSchema = {
  islands: [
    {
      id: 'notifications',
      title: 'Notifications',
      rows: [
        { kind: 'toggle', id: 'push', label: 'Push notifications' },
        {
          kind: 'select',
          id: 'digest',
          label: 'Email digest',
          options: [
            { value: 'off', label: 'Off' },
            { value: 'daily', label: 'Daily' },
          ],
        },
        { kind: 'theme', id: 'theme' },
      ],
    },
  ],
};
```

## Agent skill

Install the bundled skill so coding agents follow SettingsKit's layout, row selection, icon, and menu rules automatically:

```bash
npx skills add handlemotion/settingskit
```

See [skills/settingskit/SKILL.md](skills/settingskit/SKILL.md) and [skills/settingskit/references/patterns.md](skills/settingskit/references/patterns.md).

## Features

- **Host-app component & toast wiring** – Override menus, selects, dialogs, controls, and toasts via `SettingsKitProvider` with automatic fallback
- **Semantic rows & automatic dividers** – `ToggleRow`, `SelectRow`, `ThemeRow`, `ValueRow`, `ActionRow`, `ProfileRow`, `LinkRow`, and `InputRow` inside `SettingsIsland`
- **Declarative schema renderer** – Render full tabbed or single-page settings from JSON with `SettingsRenderer`
- **Self-contained styles** – Ships `styles.css` with light/dark mode and system theme detection; no Tailwind config required
- **Accessible primitives** – Built on `@base-ui/react` and `sonner` with keyboard navigation and reduced-motion support
- **Bundled agent skill** – Includes UX rules for grouping islands, picking row kinds, and icon conventions

## Requirements

- React 18+ or 19+

## Development

```bash
pnpm install
pnpm demo       # Run interactive playground on http://localhost:5173
pnpm test       # Run Vitest unit tests
pnpm typecheck  # Type-check library, demo, and tests
pnpm build      # Build ESM bundle, types, and styles.css into dist/
```

## License

MIT
