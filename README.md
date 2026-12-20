# @handlemotion/settingskit

An opinionated, Eevee-styled React settings UI library + bundled agent skills so AI agents (and humans) can wire clean island-and-row settings pages in minutes.

## Why this API?

SettingsKit gives you **two complementary layers** on top of the exact same Eevee visual primitives:

1. **Semantic React Components (primary)** — `<SettingsPage>`, `<SettingsIsland>`, `<ToggleRow>`, `<SelectRow>`, `<ThemeRow>`, `<ValueRow>`, `<ActionRow>`, `<ProfileRow>`, `<LinkRow>`, `<InputRow>`, `<SettingsDialog>`, `<ConfirmDialog>`, `<RowMenu>`. `<SettingsIsland>` inserts hairline dividers automatically, and every row handles exact heights, truncation, dark/light themes, and accessibility out of the box.
2. **Declarative Schema / JSON Renderer** — `<SettingsRenderer schema={...} values={...} onChange={...} />` for generating full single-page or tabbed settings UIs directly from a typed JSON/object schema.

## Install

```bash
pnpm add @handlemotion/settingskit
```

Import the self-contained stylesheet once (no Tailwind config required):

```tsx
import '@handlemotion/settingskit/styles.css';
```

### Install the bundled agent skill

Give your coding agent opinionated UX guidance on grouping settings into tabs & islands and picking the right row kind:

```bash
npx skills add handlemotion/settingskit
```

The skill lives in [`skills/settingskit/SKILL.md`](skills/settingskit/SKILL.md) and is also bundled in the npm package.

## Quick Start (Components)

```tsx
import { useState } from 'react';
import '@handlemotion/settingskit/styles.css';
import {
  ActionRow,
  ProfileRow,
  SelectRow,
  SettingsIsland,
  SettingsPage,
  SettingsToaster,
  ThemeRow,
  ToggleRow,
  ValueRow,
  notify,
  useTheme,
} from '@handlemotion/settingskit';

export function Settings() {
  const [theme, setTheme] = useTheme();
  const [model, setModel] = useState('pro');
  const [alerts, setAlerts] = useState(true);

  return (
    <>
      <SettingsPage
        defaultTab="general"
        tabs={[
          { id: 'general', label: 'General' },
          { id: 'connections', label: 'Connections' },
        ]}
      >
        {(tab) =>
          tab === 'general' ? (
            <>
              <SettingsIsland>
                <ProfileRow
                  name="Alex Rivera"
                  subtitle="alex@example.com"
                  actionLabel="Sign out"
                  actionVariant="danger"
                  onAction={() => notify.success('Signed out')}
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
              </SettingsIsland>

              <SettingsIsland title="Account">
                <ValueRow
                  label="Name"
                  value="Alex Rivera"
                  onEdit={() => notify.success('Open edit dialog')}
                />
                <ThemeRow value={theme} onChange={setTheme} />
              </SettingsIsland>
            </>
          ) : (
            <SettingsIsland title="Integrations">
              <ActionRow
                label="GitHub"
                faviconUrl="https://github.com"
                status="connected"
                description="Connected · 4 repositories"
                actionLabel="Disconnect"
                actionVariant="danger"
                onAction={() => notify.success('Disconnected GitHub')}
              />
            </SettingsIsland>
          )
        }
      </SettingsPage>
      <SettingsToaster />
    </>
  );
}
```

## Quick Start (Declarative Schema / JSON)

```tsx
import { SettingsRenderer, type SettingsSchema } from '@handlemotion/settingskit';

const schema: SettingsSchema = {
  islands: [
    {
      id: 'voice',
      title: 'Voice',
      rows: [
        {
          kind: 'select',
          id: 'model',
          label: 'Model',
          options: [
            { value: 'flash', label: 'Flash' },
            { value: 'pro', label: 'Pro' },
          ],
        },
        { kind: 'toggle', id: 'autoplay', label: 'Auto-play replies' },
        { kind: 'theme', id: 'theme' },
      ],
    },
  ],
};
```

## Development

```bash
pnpm install
pnpm demo       # Run interactive playground on http://localhost:5173
pnpm test       # Run Vitest unit tests
pnpm typecheck  # Type-check library, demo, and tests
pnpm build      # Build ESM bundle + .d.ts + styles.css into dist/
```
