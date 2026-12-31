# SettingsKit Implementation Patterns

## Pattern 1: Complete Tabbed Settings Page (Profile, PhotoRow, AddRow, MeterRow, Skeleton, EmptyState)

```tsx
import { useState } from 'react';
import { Copy, Laptop, Pencil, Trash2 } from 'lucide-react';
import '@handlemotion/settingskit/styles.css';
import {
  ActionRow,
  AddRow,
  Button,
  ConfirmDialog,
  EmptyState,
  MeterRow,
  PhotoRow,
  ProfileRow,
  SettingsDialog,
  SettingsIsland,
  SettingsPage,
  SettingsPageHeader,
  SettingsSkeleton,
  SettingsToaster,
  TextInput,
  ThemeRow,
  ToggleRow,
  UserAvatar,
  ValueRow,
  usePendingChanges,
  useSettingsNotify,
  useTheme,
} from '@handlemotion/settingskit';

export function AppSettings() {
  const toast = useSettingsNotify();
  const [theme, setTheme] = useTheme();
  const [name, setName] = useState('Mina Chen');
  const [photo, setPhoto] = useState<string | null>(null);
  const [draftName, setDraftName] = useState(name);
  const [nameDialogOpen, setNameDialogOpen] = useState(false);
  const [loadingDevices, setLoadingDevices] = useState(false);
  const [devices, setDevices] = useState([
    { id: '1', name: 'Studio MacBook Pro', meta: 'macOS · Active now', online: true },
  ]);
  const [signOutOpen, setSignOutOpen] = useState(false);

  return (
    <>
      <SettingsPage
        defaultTab="general"
        tabs={[
          { id: 'general', label: 'General' },
          { id: 'billing', label: 'Billing' },
        ]}
      >
        {(tab) =>
          tab === 'general' ? (
            <>
              <SettingsPageHeader
                title="Account"
                avatar={<UserAvatar src={photo} name={name} size="sm" />}
              />

              <SettingsIsland>
                <ProfileRow
                  name={name}
                  subtitle="mina@handlemotion.dev"
                  src={photo}
                  actionLabel="Sign out"
                  actionVariant="danger"
                  onAction={() => setSignOutOpen(true)}
                />
              </SettingsIsland>

              <SettingsIsland
                title="Devices"
                info="Connected Macs and cloud sandboxes."
                skeletonId="settings-devices"
                loading={loadingDevices}
                loadingLabel="Loading devices"
                sample={
                  <ActionRow
                    label="Studio MacBook Pro"
                    icon={<Laptop size={16} />}
                    description="macOS · Active now"
                  />
                }
                empty={
                  <EmptyState
                    title="No devices signed in"
                    action={
                      <Button variant="primary" onClick={() => setLoadingDevices(false)}>
                        Add device
                      </Button>
                    }
                  />
                }
              >
                {devices.map((device) => (
                  <ActionRow
                    key={device.id}
                    label={device.name}
                    icon={<Laptop size={16} />}
                    status={device.online ? 'online' : 'idle'}
                    description={device.meta}
                    menuItems={[
                      { label: 'Rename', icon: <Pencil size={14} />, onSelect: () => {} },
                      { label: 'Copy ID', icon: <Copy size={14} />, onSelect: () => {} },
                      { type: 'separator' },
                      {
                        label: 'Remove device',
                        icon: <Trash2 size={14} />,
                        tone: 'danger',
                        onSelect: () => setDevices((prev) => prev.filter((d) => d.id !== device.id)),
                      },
                    ]}
                  />
                ))}
                {devices.length > 0 ? (
                  <AddRow
                    label="Add a device"
                    onClick={() => toast.success('Open add device flow')}
                  />
                ) : null}
              </SettingsIsland>

              <SettingsIsland title="Account">
                <PhotoRow
                  src={photo}
                  name={name}
                  email="mina@handlemotion.dev"
                  onSave={async (dataUrl) => {
                    setPhoto(dataUrl);
                    toast.success(dataUrl ? 'Photo updated' : 'Photo removed');
                  }}
                />
                <ValueRow
                  label="Name"
                  value={name}
                  onEdit={() => {
                    setDraftName(name);
                    setNameDialogOpen(true);
                  }}
                />
                <ThemeRow value={theme} onChange={setTheme} />
              </SettingsIsland>
            </>
          ) : (
            <SettingsIsland title="Usage">
              <MeterRow label="Storage" value={72} max={100} amount="7.2 of 10 GB" />
              <MeterRow
                label="Monthly runs"
                hint="resets May 1"
                value={890}
                max={1000}
                amount="890 of 1,000"
                tone="warn"
              />
            </SettingsIsland>
          )
        }
      </SettingsPage>

      <SettingsDialog
        open={nameDialogOpen}
        onOpenChange={setNameDialogOpen}
        title="Edit name"
        description="Shown on your profile and shared workspaces."
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setName(draftName.trim() || name);
            setNameDialogOpen(false);
            toast.success('Name updated');
          }}
        >
          <TextInput value={draftName} onChange={(e) => setDraftName(e.target.value)} autoFocus />
          <div className="sk-dialog-actions">
            <Button onClick={() => setNameDialogOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary">Save</Button>
          </div>
        </form>
      </SettingsDialog>

      <ConfirmDialog
        open={signOutOpen}
        onOpenChange={setSignOutOpen}
        title="Sign out?"
        description="You will need to sign in again on this browser."
        confirmLabel="Sign out"
        variant="danger"
        onConfirm={() => {
          setSignOutOpen(false);
          toast.success('Signed out');
        }}
      />

      <SettingsToaster />
    </>
  );
}
```

## Pattern 2: Data-Driven Dynamic Skeleton (`SettingsSkeleton` + `skullet`)

Use when an async query returns `undefined`/`null` while loading. `SettingsSkeleton` measures the `sample` DOM automatically and draws matching bones after the 150ms hold:

```tsx
interface BillingSummary {
  usedGb: number;
  limitGb: number;
}

const SAMPLE_BILLING: BillingSummary = { usedGb: 4.2, limitGb: 10 };

export function BillingUsage({ data }: { data: BillingSummary | undefined }) {
  return (
    <SettingsSkeleton
      id="settings-billing-usage"
      data={data}
      sample={SAMPLE_BILLING}
      label="Loading usage"
    >
      {(summary) => (
        <SettingsIsland title="Usage">
          <MeterRow
            label="Storage"
            value={summary.usedGb}
            max={summary.limitGb}
            amount={`${summary.usedGb} of ${summary.limitGb} GB`}
          />
        </SettingsIsland>
      )}
    </SettingsSkeleton>
  );
}
```

## Pattern 3: Dirty-State Save Bar (`usePendingChanges`)

Routes straight to `toast.prompt` when the host wires it in `<SettingsKitProvider>`, or opens a persistent bottom-right SettingsKit toast via `sonner`:

```tsx
export function WorkspaceForm({ initialName }: { initialName: string }) {
  const toast = useSettingsNotify();
  const [saved, setSaved] = useState(initialName);
  const [draft, setDraft] = useState(initialName);
  const [saving, setSaving] = useState(false);

  usePendingChanges({
    dirty: draft !== saved,
    message: 'You have unsaved changes',
    saving,
    onDiscard: () => setDraft(saved),
    onSave: async () => {
      setSaving(true);
      try {
        await saveWorkspaceName(draft);
        setSaved(draft);
        toast.success('Workspace updated');
      } finally {
        setSaving(false);
      }
    },
  });

  return <SettingsIsland title="Workspace">...</SettingsIsland>;
}
```

## Pattern 4: Restricted Empty State

```tsx
<SettingsIsland title="Billing">
  <EmptyState
    variant="restricted"
    title="Only workspace admins can manage billing"
    description="Ask an admin to update your plan or payment method."
  />
</SettingsIsland>
```

## Pattern 5: Host App Wiring (`<SettingsKitProvider>`)

```tsx
import {
  SettingsKitProvider,
  type InlineSelectProps,
  type RowMenuProps,
} from '@handlemotion/settingskit';
import { AppDropdownMenu, AppSelect, appToast } from '@/components/ui';

export function WiredSettings({ children }: { children: React.ReactNode }) {
  return (
    <SettingsKitProvider
      components={{
        Select: (props: InlineSelectProps<string>) => <AppSelect {...props} />,
        Menu: (props: RowMenuProps) => <AppDropdownMenu {...props} />,
      }}
      toast={{
        success: (title, opts) => appToast.success(title, opts),
        error: (title, opts) => appToast.error(title, opts),
        prompt: (title, opts) => appToast.prompt(title, opts),
        dismiss: (id) => appToast.dismiss(id),
      }}
      skullet={{ reveal: { hold: 150 } }}
    >
      {children}
    </SettingsKitProvider>
  );
}
```

## Pattern 6: Declarative Schema API (`<SettingsRenderer />`)

Supports `toggle`, `select`, `theme`, `value`, `input`, `action`, `profile`, `photo`, `add`, `meter`, and `link`:

```tsx
const schema: SettingsSchema = {
  islands: [
    {
      id: 'usage',
      title: 'Usage',
      info: 'Resets on the first of each month.',
      rows: [
        { kind: 'meter', id: 'storage', label: 'Storage', value: 64, max: 100, amount: '6.4 of 10 GB' },
        { kind: 'add', id: 'upgrade', label: 'Add extra storage', actionId: 'upgrade-storage' },
      ],
    },
  ],
};
```
