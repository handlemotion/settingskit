import { useEffect, useState, type ReactNode } from 'react';
import {
  Gemini,
  GitHubDark,
  GitHubLight,
  GoogleAntigravity,
  Linear,
  OnePasswordDark,
  OnePasswordLight,
  Slack,
} from '@ridemountainpig/svgl-react';
import {
  Code2,
  Copy,
  Gauge,
  Laptop,
  Layers,
  Pencil,
  Plug,
  RefreshCw,
  Settings,
  Trash2,
} from 'lucide-react';
import {
  ActionRow,
  AddRow,
  Button,
  ConfirmDialog,
  EmptyState,
  InputRow,
  LinkRow,
  Menu,
  MeterRow,
  PhotoEditorDialog,
  PhotoRow,
  ProfileRow,
  SectionAction,
  SelectRow,
  SettingsDialog,
  SettingsIsland,
  SettingsKitProvider,
  SettingsPage,
  SettingsPageHeader,
  SettingsRenderer,
  SettingsSkeleton,
  SettingsToaster,
  TextInput,
  ThemeRow,
  ToggleRow,
  UserAvatar,
  ValueRow,
  notify,
  usePendingChanges,
  useSettingsNotify,
  useTheme,
  type InlineSelectProps,
  type RowMenuProps,
  type SettingsSchema,
  type SettingsValueMap,
  type ThemeMode,
} from '@handlemotion/settingskit';

function readDemoParam(name: string): string | null {
  if (typeof window === 'undefined') return null;
  return new URLSearchParams(window.location.search).get(name);
}

function useIsDarkTheme(mode: ThemeMode): boolean {
  const [prefersDark, setPrefersDark] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : true,
  );

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (event: MediaQueryListEvent) => setPrefersDark(event.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  if (mode === 'dark') return true;
  if (mode === 'light') return false;
  return prefersDark;
}

interface Device {
  id: string;
  name: string;
  platform: string;
  output: string;
  online: boolean;
  lastSeen: string;
}

const INITIAL_DEVICES: Device[] = [
  {
    id: 'dev_mbp_01',
    name: 'Studio MacBook Pro',
    platform: 'macOS',
    output: 'AirPods Max',
    online: true,
    lastSeen: 'Active now',
  },
  {
    id: 'dev_mini_02',
    name: 'Living Room Mac mini',
    platform: 'macOS',
    output: 'HomePod Stereo',
    online: false,
    lastSeen: '2h ago',
  },
];

const SCHEMA_DEMO: SettingsSchema = {
  islands: [
    {
      id: 'assistant',
      title: 'Assistant',
      info: 'Rendered directly from a JSON schema object.',
      footer: 'Changes in this island use SettingsRenderer with zero manual layout code.',
      rows: [
        {
          kind: 'select',
          id: 'model',
          label: 'Model',
          options: [
            { value: 'flash', label: 'Gemini Flash' },
            { value: 'pro', label: 'Gemini Pro' },
          ],
        },
        {
          kind: 'toggle',
          id: 'autoSummarize',
          label: 'Auto-summarize tasks',
          description: 'Post a concise 2-line recap when workers finish',
        },
        {
          kind: 'meter',
          id: 'quota',
          label: 'Monthly tokens',
          value: 74,
          max: 100,
          amount: '7.4M of 10M',
        },
      ],
    },
    {
      id: 'workspace',
      title: 'Workspace',
      rows: [
        {
          kind: 'photo',
          id: 'photo',
          label: 'Logo',
          name: 'Handlemotion',
          actionId: 'edit-photo',
        },
        {
          kind: 'value',
          id: 'workspaceName',
          label: 'Workspace',
          actionId: 'edit-workspace',
        },
        { kind: 'theme', id: 'theme' },
        {
          kind: 'add',
          id: 'add-member',
          label: 'Invite a teammate',
          actionId: 'invite-member',
        },
        {
          kind: 'link',
          id: 'docs',
          label: 'Agent skill guide',
          value: 'SKILL.md',
          href: 'https://github.com/handlemotion/settingskit',
          external: true,
        },
      ],
    },
  ],
};

function HostSelect<T extends string>({
  value,
  options,
  onChange,
  ariaLabel,
  disabled,
}: InlineSelectProps<T>) {
  return (
    <select
      aria-label={ariaLabel}
      value={value}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value as T)}
      style={{
        height: 28,
        padding: '0 8px',
        borderRadius: 6,
        border: '1px solid var(--sk-card-border)',
        background: 'var(--sk-input-bg)',
        color: 'var(--sk-text)',
        fontSize: 12.5,
        fontFamily: 'inherit',
        cursor: 'pointer',
      }}
    >
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  );
}

function HostMenu({ ariaLabel, items, disabled }: RowMenuProps) {
  return (
    <Menu.Root>
      <Menu.Trigger
        aria-label={ariaLabel}
        disabled={disabled}
        className="sk-btn sk-btn--default"
        style={{ border: '1px solid var(--sk-accent-ring)' }}
      >
        Actions ▾
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner sideOffset={6} align="end" className="sk-positioner">
          <Menu.Popup
            className="sk-popup sk-popup--menu"
            style={{ border: '1px solid var(--sk-accent-ring)', borderRadius: 8 }}
          >
            <div className="sk-popup-list">
              {items.map((item, idx) =>
                item.type === 'separator' ? (
                  <div key={item.id ?? `sep-${idx}`} className="sk-popup-separator" />
                ) : (
                  <Menu.Item
                    key={item.id ?? item.label}
                    disabled={item.disabled}
                    onClick={item.onSelect}
                    className={`sk-popup-item ${
                      item.tone === 'danger' ? 'sk-popup-item--danger' : ''
                    }`.trim()}
                  >
                    <span className="sk-popup-item-lead">
                      {item.icon ? <span className="sk-popup-item-icon">{item.icon}</span> : null}
                      <span>{item.label}</span>
                    </span>
                  </Menu.Item>
                ),
              )}
            </div>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}

function HostWiredPreview({
  wired,
  lastHostToast,
  onClearToast,
}: {
  wired: boolean;
  lastHostToast: { tone: 'success' | 'error'; title: string; description?: string } | null;
  onClearToast: () => void;
}) {
  const toast = useSettingsNotify();
  const [region, setRegion] = useState('us-west');
  const [autoSync, setAutoSync] = useState(true);

  return (
    <>
      {wired && lastHostToast ? (
        <div
          role="status"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            padding: '10px 12px',
            borderRadius: 10,
            background: 'var(--sk-card-bg)',
            border: '1px solid var(--sk-accent-ring)',
            fontSize: 12.5,
          }}
        >
          <span>
            <strong>Host toast ({lastHostToast.tone}):</strong> {lastHostToast.title}
            {lastHostToast.description ? ` — ${lastHostToast.description}` : ''}
          </span>
          <Button onClick={onClearToast}>Dismiss</Button>
        </div>
      ) : null}

      <SettingsIsland
        title={wired ? 'Host app components active' : 'Built-in SettingsKit fallback'}
        footer={
          wired
            ? 'Select, RowMenu, and useSettingsNotify() are routed to the host app. Unwired controls like ToggleSwitch fall back to SettingsKit.'
            : 'Nothing is wired in SettingsKitProvider, so every control and toast uses SettingsKit defaults.'
        }
      >
        <SelectRow
          label="Region"
          value={region}
          options={[
            { value: 'us-west', label: 'US West' },
            { value: 'us-east', label: 'US East' },
            { value: 'eu-central', label: 'EU Central' },
          ]}
          onChange={(next) => {
            setRegion(next);
            toast.success('Region updated', { description: next });
          }}
        />
        <ToggleRow
          label="Background sync"
          description="Unwired control falls back to SettingsKit"
          checked={autoSync}
          onChange={setAutoSync}
        />
        <ActionRow
          label="Production cluster"
          icon={<Laptop size={16} strokeWidth={1.75} />}
          status="online"
          statusLabel="Online"
          description="us-west-2 · 4 nodes healthy"
          menuItems={[
            {
              label: 'Copy cluster ID',
              icon: <Copy size={14} strokeWidth={1.75} />,
              onSelect: () => toast.success('Copied cluster ID', { description: 'cls_prod_01' }),
            },
            {
              label: 'Refresh status',
              icon: <RefreshCw size={14} strokeWidth={1.75} />,
              onSelect: () => toast.success('Cluster status refreshed'),
            },
            { type: 'separator' },
            {
              label: 'Disconnect',
              icon: <Trash2 size={14} strokeWidth={1.75} />,
              tone: 'danger',
              onSelect: () => toast.error('Disconnect requires confirmation'),
            },
          ]}
        />
      </SettingsIsland>
    </>
  );
}

const SAMPLE_USAGE = {
  storageGb: 6.4,
  storageLimitGb: 10,
  runs: 870,
  runsLimit: 1000,
  seats: 10,
  seatsLimit: 10,
};

function UsageTab({ loading }: { loading: boolean }) {
  const data = loading ? undefined : SAMPLE_USAGE;
  return (
    <>
      <SettingsSkeleton
        id="demo-usage"
        data={data}
        sample={SAMPLE_USAGE}
        label="Loading usage"
      >
        {(usage) => (
          <SettingsIsland
            title="Usage"
            info="Quotas reset on the first day of each billing cycle."
            footer="Meters automatically switch to amber near limits and red when full."
          >
            <MeterRow
              label="Storage"
              value={usage.storageGb}
              max={usage.storageLimitGb}
              amount={`${usage.storageGb} of ${usage.storageLimitGb} GB`}
            />
            <MeterRow
              label="Monthly runs"
              hint="resets May 1"
              value={usage.runs}
              max={usage.runsLimit}
              amount={`${usage.runs} of ${usage.runsLimit}`}
              tone="warn"
            />
            <MeterRow
              label="Workspace seats"
              value={usage.seats}
              max={usage.seatsLimit}
              amount={`${usage.seats} of ${usage.seatsLimit}`}
              tone="danger"
            />
            <AddRow
              label="Add extra seats"
              onClick={() => notify.success('Seat request sent')}
            />
          </SettingsIsland>
        )}
      </SettingsSkeleton>

      <SettingsIsland title="Billing">
        <EmptyState
          variant="restricted"
          title="Only workspace admins can manage billing"
          description="Ask an admin to change your plan or payment method."
        />
      </SettingsIsland>

      <SettingsIsland title="Webhooks">
        <EmptyState
          variant="empty"
          title="No webhooks configured"
          action={
            <Button variant="primary" onClick={() => notify.success('Add webhook opened')}>
              Add webhook
            </Button>
          }
        />
      </SettingsIsland>
    </>
  );
}

export function App() {
  const initialThemeParam = readDemoParam('theme');
  const initialTheme: ThemeMode =
    initialThemeParam === 'light' || initialThemeParam === 'dark' ? initialThemeParam : 'system';
  const [theme, setTheme] = useTheme('settingskit-demo-theme', initialTheme);
  const isDark = useIsDarkTheme(theme);

  const initialTab = readDemoParam('tab') ?? 'general';

  // Simulated async loading toggle for skullet demonstration
  const [simulatedLoading, setSimulatedLoading] = useState(() => readDemoParam('loading') === '1');

  // General tab state
  const [name, setName] = useState('Mina Chen');
  const [email] = useState('mina@handlemotion.dev');
  const [photo, setPhoto] = useState<string | null>(null);
  const [agyConnected, setAgyConnected] = useState(true);
  const [boatConnected, setBoatConnected] = useState(true);
  const [devices, setDevices] = useState<Device[]>(INITIAL_DEVICES);

  const [savedHandle, setSavedHandle] = useState('mina');
  const [draftHandle, setDraftHandle] = useState(() =>
    readDemoParam('dirty') === '1' ? 'mina-chen' : 'mina',
  );
  const [savingHandle, setSavingHandle] = useState(false);

  const [model, setModel] = useState('pro');
  const [weeklyDigest, setWeeklyDigest] = useState(true);

  // Connections tab state
  const [onePasswordConnected, setOnePasswordConnected] = useState(true);
  const [mcpServers, setMcpServers] = useState([
    { id: 'linear', name: 'Linear', tools: 18, connected: true },
    { id: 'github', name: 'GitHub', tools: 24, connected: true },
    { id: 'slack', name: 'Slack', tools: 9, connected: false },
  ]);

  const mcpIcons: Record<string, ReactNode> = {
    linear: <Linear width={16} height={16} />,
    github: isDark ? <GitHubDark width={16} height={16} /> : <GitHubLight width={16} height={16} />,
    slack: <Slack width={16} height={16} />,
  };

  // Dialogs
  const [photoDialogOpen, setPhotoDialogOpen] = useState(() => readDemoParam('photo') === '1');
  const [editNameOpen, setEditNameOpen] = useState(false);
  const [draftName, setDraftName] = useState(name);
  const [editingDevice, setEditingDevice] = useState<Device | null>(null);
  const [draftDeviceName, setDraftDeviceName] = useState('');
  const [signOutOpen, setSignOutOpen] = useState(false);
  const [addDeviceOpen, setAddDeviceOpen] = useState(false);
  const [newDeviceName, setNewDeviceName] = useState('');

  // Schema tab state
  const [schemaValues, setSchemaValues] = useState<SettingsValueMap>({
    model: 'pro',
    autoSummarize: true,
    workspaceName: 'Handlemotion',
  });

  // Host UI wiring demo state
  const [wireHostUi, setWireHostUi] = useState(true);
  const [lastHostToast, setLastHostToast] = useState<{
    tone: 'success' | 'error';
    title: string;
    description?: string;
  } | null>(null);

  useEffect(() => {
    if (initialThemeParam === 'light' || initialThemeParam === 'dark') {
      setTheme(initialThemeParam);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  usePendingChanges({
    dirty: draftHandle.trim() !== savedHandle,
    message: 'You have unsaved changes',
    saving: savingHandle,
    onDiscard: () => setDraftHandle(savedHandle),
    onSave: () => {
      setSavingHandle(true);
      window.setTimeout(() => {
        setSavedHandle(draftHandle.trim() || savedHandle);
        setSavingHandle(false);
        notify.success('Handle updated');
      }, 250);
    },
  });

  const handleSimulateReload = () => {
    setSimulatedLoading(true);
    window.setTimeout(() => {
      setSimulatedLoading(false);
    }, 1400);
  };

  const handleRemoveDevice = (device: Device) => {
    setDevices((prev) => prev.filter((d) => d.id !== device.id));
    notify.success(`Removed ${device.name}`, {
      action: {
        label: 'Undo',
        onClick: () => setDevices((prev) => [...prev, device]),
      },
    });
  };

  const handleAddDevice = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newDeviceName.trim();
    if (!trimmed) return;
    setDevices((prev) => [
      ...prev,
      {
        id: `dev_${Date.now()}`,
        name: trimmed,
        platform: 'macOS',
        output: 'Default output',
        online: true,
        lastSeen: 'Just now',
      },
    ]);
    setNewDeviceName('');
    setAddDeviceOpen(false);
    notify.success('Device added', { description: trimmed });
  };

  return (
    <SettingsKitProvider>
      <SettingsPage
        defaultTab={initialTab}
        tabs={[
          { id: 'general', label: 'General', icon: <Settings size={14} strokeWidth={1.75} /> },
          { id: 'connections', label: 'Connections', icon: <Plug size={14} strokeWidth={1.75} /> },
          { id: 'usage', label: 'Usage', icon: <Gauge size={14} strokeWidth={1.75} /> },
          { id: 'schema', label: 'Schema', icon: <Code2 size={14} strokeWidth={1.75} /> },
          { id: 'host', label: 'Host UI', icon: <Layers size={14} strokeWidth={1.75} /> },
        ]}
      >
        {(activeTab) => {
          if (activeTab === 'connections') {
            return (
              <>
                <SettingsPageHeader title="Connections" />
                <SettingsIsland title="Password manager">
                  <ActionRow
                    label="1Password"
                    icon={
                      isDark ? (
                        <OnePasswordDark width={16} height={16} />
                      ) : (
                        <OnePasswordLight width={16} height={16} />
                      )
                    }
                    status={onePasswordConnected ? 'connected' : 'idle'}
                    statusLabel={onePasswordConnected ? 'Connected' : 'Not connected'}
                    description={
                      onePasswordConnected
                        ? '1Password for Agents · Sign in to accounts'
                        : 'Sign in to accounts in tasks'
                    }
                    actionLabel={onePasswordConnected ? 'Disconnect' : 'Connect'}
                    actionVariant={onePasswordConnected ? 'danger' : 'default'}
                    onAction={() => {
                      const next = !onePasswordConnected;
                      setOnePasswordConnected(next);
                      notify.success(next ? '1Password connected' : '1Password disconnected');
                    }}
                  />
                </SettingsIsland>

                <SettingsIsland
                  title="MCP servers"
                  info="Tools available inside background worker runs."
                  action={
                    <SectionAction
                      onClick={() =>
                        notify.success('Add MCP server', {
                          description: 'Opens an OAuth or token setup dialog.',
                        })
                      }
                    >
                      + Add server
                    </SectionAction>
                  }
                >
                  {mcpServers.map((srv) => (
                    <ActionRow
                      key={srv.id}
                      label={srv.name}
                      icon={mcpIcons[srv.id]}
                      status={srv.connected ? 'connected' : 'idle'}
                      statusLabel={srv.connected ? 'Connected' : 'Disconnected'}
                      description={
                        srv.connected
                          ? `${srv.tools} tools · Ready in background tasks`
                          : 'Disconnected · Click Connect to authorize'
                      }
                      actionLabel={srv.connected ? undefined : 'Connect'}
                      actionVariant="primary"
                      onAction={
                        srv.connected
                          ? undefined
                          : () => {
                              setMcpServers((prev) =>
                                prev.map((item) =>
                                  item.id === srv.id ? { ...item, connected: true } : item,
                                ),
                              );
                              notify.success(`${srv.name} connected`);
                            }
                      }
                      menuItems={[
                        {
                          label: 'Manage',
                          icon: <Pencil size={14} strokeWidth={1.75} />,
                          onSelect: () =>
                            notify.success(`Manage ${srv.name}`, {
                              description: 'Edit endpoint URL and scopes.',
                            }),
                        },
                        {
                          label: 'Refresh tools',
                          icon: <RefreshCw size={14} strokeWidth={1.75} />,
                          onSelect: () =>
                            notify.success(`Refreshed ${srv.name}`, {
                              description: `${srv.tools} tools synced`,
                            }),
                        },
                        { type: 'separator' },
                        {
                          label: srv.connected ? 'Disconnect' : 'Remove',
                          icon: <Trash2 size={14} strokeWidth={1.75} />,
                          tone: 'danger',
                          onSelect: () => {
                            if (srv.connected) {
                              setMcpServers((prev) =>
                                prev.map((item) =>
                                  item.id === srv.id ? { ...item, connected: false } : item,
                                ),
                              );
                              notify.success(`${srv.name} disconnected`);
                            } else {
                              setMcpServers((prev) => prev.filter((item) => item.id !== srv.id));
                              notify.success(`Removed ${srv.name}`);
                            }
                          },
                        },
                      ]}
                    />
                  ))}
                  <AddRow
                    label="Add an MCP server"
                    onClick={() => notify.success('Add MCP server flow opened')}
                  />
                </SettingsIsland>
              </>
            );
          }

          if (activeTab === 'usage') {
            return (
              <>
                <SettingsPageHeader
                  title="Usage"
                  actions={
                    <Button onClick={() => setSimulatedLoading((prev) => !prev)}>
                      {simulatedLoading ? 'Show data' : 'Preview skeleton'}
                    </Button>
                  }
                />
                <UsageTab loading={simulatedLoading} />
              </>
            );
          }

          if (activeTab === 'schema') {
            return (
              <>
                <SettingsPageHeader title="Schema" />
                <SettingsRenderer
                  schema={SCHEMA_DEMO}
                  values={{ ...schemaValues, theme }}
                  onChange={(id, next) => {
                    if (id === 'theme' && (next === 'system' || next === 'dark' || next === 'light')) {
                      setTheme(next);
                      return;
                    }
                    setSchemaValues((prev) => ({ ...prev, [id]: next }));
                  }}
                  onAction={(actionId) => {
                    if (actionId === 'edit-photo') {
                      setPhotoDialogOpen(true);
                      return;
                    }
                    notify.success(`Triggered action: ${actionId}`);
                  }}
                  className="sk-embedded-renderer"
                />
                <style>{`.sk-embedded-renderer { min-height: auto; padding: 0; }`}</style>
              </>
            );
          }

          if (activeTab === 'host') {
            const hostToastAdapter = {
              success: (title: string, options?: { description?: string }) =>
                setLastHostToast({ tone: 'success', title, description: options?.description }),
              error: (title: string, options?: { description?: string }) =>
                setLastHostToast({ tone: 'error', title, description: options?.description }),
              dismiss: () => setLastHostToast(null),
            };

            return (
              <>
                <SettingsPageHeader title="Host UI" />
                <SettingsIsland title="Provider wiring">
                  <ToggleRow
                    label="Use host app dropdowns & toasts"
                    description="Toggle off to verify SettingsKit built-in fallback"
                    checked={wireHostUi}
                    onChange={(next) => {
                      setWireHostUi(next);
                      setLastHostToast(null);
                    }}
                  />
                </SettingsIsland>

                {wireHostUi ? (
                  <SettingsKitProvider
                    components={{ Select: HostSelect, Menu: HostMenu }}
                    toast={hostToastAdapter}
                  >
                    <HostWiredPreview
                      wired
                      lastHostToast={lastHostToast}
                      onClearToast={() => setLastHostToast(null)}
                    />
                  </SettingsKitProvider>
                ) : (
                  <HostWiredPreview
                    wired={false}
                    lastHostToast={null}
                    onClearToast={() => setLastHostToast(null)}
                  />
                )}
              </>
            );
          }

          return (
            <>
              <SettingsPageHeader
                title="Settings"
                avatar={<UserAvatar src={photo} name={name} email={email} size="sm" />}
                actions={
                  <Button
                    onClick={() => setSimulatedLoading((prev) => !prev)}
                  >
                    {simulatedLoading ? 'Stop loading' : 'Loading state'}
                  </Button>
                }
              />

              <SettingsIsland
                skeletonId="demo-profile"
                loading={simulatedLoading}
                loadingLabel="Loading profile"
              >
                <ProfileRow
                  name={name}
                  subtitle={email}
                  src={photo}
                  badge="Admin"
                  status="online"
                  statusLabel="Active"
                  onEditPhoto={() => setPhotoDialogOpen(true)}
                  actionLabel="Sign out"
                  actionVariant="danger"
                  onAction={() => setSignOutOpen(true)}
                />
              </SettingsIsland>

              <SettingsIsland
                title="Setup"
                skeletonId="demo-setup"
                loading={simulatedLoading}
                loadingLabel="Loading setup"
              >
                <ActionRow
                  label="Google Antigravity"
                  icon={<GoogleAntigravity width={16} height={16} />}
                  status={agyConnected ? 'connected' : 'idle'}
                  statusLabel={agyConnected ? 'Connected' : 'Signed out'}
                  description={
                    agyConnected
                      ? '6 models · Runs background tasks'
                      : 'Run tasks with your Google AI subscription'
                  }
                  actionLabel={agyConnected ? 'Disconnect' : 'Sign in'}
                  actionVariant={agyConnected ? 'danger' : 'default'}
                  onAction={() => {
                    const next = !agyConnected;
                    setAgyConnected(next);
                    notify.success(next ? 'Signed in to Antigravity' : 'Disconnected Antigravity');
                  }}
                />
                <ActionRow
                  label="Boat.dev"
                  faviconUrl="https://boat.dev"
                  status={boatConnected ? 'connected' : 'idle'}
                  statusLabel={boatConnected ? 'Connected' : 'Not connected'}
                  description="Cloud machines for agent tasks"
                  actionLabel={boatConnected ? 'Disconnect' : 'Connect'}
                  actionVariant={boatConnected ? 'danger' : 'default'}
                  onAction={() => {
                    const next = !boatConnected;
                    setBoatConnected(next);
                    notify.success(next ? 'Connected Boat.dev' : 'Disconnected Boat.dev');
                  }}
                />
                <ActionRow
                  label="Gemini API key"
                  icon={<Gemini width={16} height={16} />}
                  status="connected"
                  statusLabel="Saved"
                  description="Powers voice and fallback tasks"
                  actionLabel="Manage"
                  onAction={() => notify.success('API key dialog opened')}
                />
              </SettingsIsland>

              <SettingsIsland
                title="Devices"
                info="Connected Macs and cloud sandboxes."
                skeletonId="demo-devices"
                loading={simulatedLoading}
                loadingLabel="Loading devices"
                action={
                  <SectionAction onClick={handleSimulateReload}>
                    Reload
                  </SectionAction>
                }
                sample={
                  <>
                    {INITIAL_DEVICES.map((device) => (
                      <ActionRow
                        key={device.id}
                        label={device.name}
                        icon={<Laptop size={16} strokeWidth={1.75} />}
                        description={[device.platform, device.output, device.lastSeen].join(' · ')}
                      />
                    ))}
                    <AddRow label="Add a device" onClick={() => {}} />
                  </>
                }
                empty={
                  <EmptyState
                    title="No devices signed in"
                    action={
                      <Button variant="primary" onClick={() => setAddDeviceOpen(true)}>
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
                    icon={<Laptop size={16} strokeWidth={1.75} />}
                    status={device.online ? 'online' : 'idle'}
                    statusLabel={device.online ? 'Online' : 'Offline'}
                    description={[device.platform, device.output, device.lastSeen].join(' · ')}
                    menuItems={[
                      {
                        label: 'Edit',
                        icon: <Pencil size={14} strokeWidth={1.75} />,
                        onSelect: () => {
                          setEditingDevice(device);
                          setDraftDeviceName(device.name);
                        },
                      },
                      {
                        label: 'Copy device ID',
                        icon: <Copy size={14} strokeWidth={1.75} />,
                        onSelect: () => {
                          navigator.clipboard?.writeText(device.id).catch(() => {});
                          notify.success('Copied device ID', { description: device.id });
                        },
                      },
                      { type: 'separator' },
                      {
                        label: 'Remove device',
                        icon: <Trash2 size={14} strokeWidth={1.75} />,
                        tone: 'danger',
                        onSelect: () => handleRemoveDevice(device),
                      },
                    ]}
                  />
                ))}
                {devices.length > 0 ? (
                  <AddRow
                    label="Add a device"
                    onClick={() => setAddDeviceOpen(true)}
                  />
                ) : null}
              </SettingsIsland>

              <SettingsIsland
                title="Account"
                footer="Edit handle to trigger the bottom-right pending-changes Save/Discard bar."
              >
                <PhotoRow
                  src={photo}
                  name={name}
                  email={email}
                  onSave={async (dataUrl) => {
                    setPhoto(dataUrl);
                    notify.success(dataUrl ? 'Photo updated' : 'Photo removed');
                  }}
                />
                <ValueRow
                  label="Name"
                  value={name}
                  onEdit={() => {
                    setDraftName(name);
                    setEditNameOpen(true);
                  }}
                />
                <ValueRow
                  label="Email"
                  value={email}
                  onEdit={() =>
                    notify.success('Email verification sent', {
                      description: `Check ${email} to change your address.`,
                    })
                  }
                />
                <InputRow
                  label="Handle"
                  value={draftHandle}
                  onChange={setDraftHandle}
                  placeholder="your-handle"
                />
                <SelectRow
                  label="Model"
                  value={model}
                  options={[
                    { value: 'flash', label: 'Gemini Flash' },
                    { value: 'pro', label: 'Gemini Pro' },
                  ]}
                  onChange={setModel}
                />
                <ToggleRow
                  label="Weekly digest"
                  description="Summary of agent runs every Monday"
                  checked={weeklyDigest}
                  onChange={setWeeklyDigest}
                />
                <ThemeRow value={theme} onChange={setTheme} />
                <LinkRow
                  label="SettingsKit on GitHub"
                  href="https://github.com/handlemotion/settingskit"
                  external
                />
              </SettingsIsland>
            </>
          );
        }}
      </SettingsPage>

      <PhotoEditorDialog
        open={photoDialogOpen}
        onOpenChange={setPhotoDialogOpen}
        src={photo}
        name={name}
        email={email}
        onSave={async (dataUrl) => {
          setPhoto(dataUrl);
          notify.success(dataUrl ? 'Photo updated' : 'Photo removed');
        }}
      />

      <SettingsDialog
        open={editNameOpen}
        onOpenChange={setEditNameOpen}
        title="Edit name"
        description="Shown on your profile and shared workspaces."
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const trimmed = draftName.trim();
            if (!trimmed) return;
            setName(trimmed);
            setEditNameOpen(false);
            notify.success('Name updated');
          }}
        >
          <TextInput
            value={draftName}
            onChange={(e) => setDraftName(e.target.value)}
            placeholder="Your name"
            autoFocus
          />
          <div className="sk-dialog-actions">
            <Button onClick={() => setEditNameOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary">
              Save
            </Button>
          </div>
        </form>
      </SettingsDialog>

      <SettingsDialog
        open={Boolean(editingDevice)}
        onOpenChange={(open) => {
          if (!open) setEditingDevice(null);
        }}
        title="Rename device"
        description="Updates how this machine appears in your devices list."
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const trimmed = draftDeviceName.trim();
            if (!trimmed || !editingDevice) return;
            setDevices((prev) =>
              prev.map((d) => (d.id === editingDevice.id ? { ...d, name: trimmed } : d)),
            );
            setEditingDevice(null);
            notify.success('Device renamed', { description: trimmed });
          }}
        >
          <TextInput
            value={draftDeviceName}
            onChange={(e) => setDraftDeviceName(e.target.value)}
            placeholder="Device name"
            autoFocus
          />
          <div className="sk-dialog-actions">
            <Button onClick={() => setEditingDevice(null)}>Cancel</Button>
            <Button type="submit" variant="primary">
              Save
            </Button>
          </div>
        </form>
      </SettingsDialog>

      <SettingsDialog
        open={addDeviceOpen}
        onOpenChange={setAddDeviceOpen}
        title="Add device"
        description="Give this machine a friendly label."
      >
        <form onSubmit={handleAddDevice}>
          <TextInput
            value={newDeviceName}
            onChange={(e) => setNewDeviceName(e.target.value)}
            placeholder="Office MacBook Air"
            autoFocus
          />
          <div className="sk-dialog-actions">
            <Button onClick={() => setAddDeviceOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary">
              Add
            </Button>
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
          notify.success('Signed out');
        }}
      />

      <SettingsToaster />
    </SettingsKitProvider>
  );
}
