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
  Button,
  ConfirmDialog,
  EmptyState,
  LinkRow,
  Menu,
  ProfileRow,
  SectionAction,
  SelectRow,
  SettingsDialog,
  SettingsIsland,
  SettingsKitProvider,
  SettingsPage,
  SettingsRenderer,
  SettingsToaster,
  TextInput,
  ThemeRow,
  ToggleRow,
  ValueRow,
  notify,
  useSettingsNotify,
  useTheme,
  type InlineSelectProps,
  type RowMenuProps,
  type SettingsSchema,
  type SettingsValueMap,
  type ThemeMode,
} from '@handlemotion/settingskit';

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
      footer: 'Changes in this island are rendered from a single JSON schema object.',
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
          kind: 'toggle',
          id: 'soundEffects',
          label: 'Completion chime',
          description: 'Play a subtle chime when a run needs attention',
        },
      ],
    },
    {
      id: 'workspace',
      title: 'Workspace',
      rows: [
        {
          kind: 'value',
          id: 'workspaceName',
          label: 'Workspace',
          actionId: 'edit-workspace',
        },
        {
          kind: 'theme',
          id: 'theme',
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
          description="Unwired control — always falls back to SettingsKit"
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

export function App() {
  const [theme, setTheme] = useTheme('settingskit-demo-theme', 'system');
  const isDark = useIsDarkTheme(theme);

  // General tab state
  const [name, setName] = useState('Mina Chen');
  const [email] = useState('mina@handlemotion.dev');
  const [agyConnected, setAgyConnected] = useState(true);
  const [boatConnected, setBoatConnected] = useState(true);
  const [hasApiKey, setHasApiKey] = useState(true);
  const [devices, setDevices] = useState<Device[]>(INITIAL_DEVICES);

  const [model, setModel] = useState('pro');
  const [voice, setVoice] = useState('aoede');
  const [thinking, setThinking] = useState('medium');
  const [silenceTimeout, setSilenceTimeout] = useState('45000');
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
  const [editNameOpen, setEditNameOpen] = useState(false);
  const [draftName, setDraftName] = useState(name);
  const [editingDevice, setEditingDevice] = useState<Device | null>(null);
  const [draftDeviceName, setDraftDeviceName] = useState('');
  const [apiKeyOpen, setApiKeyOpen] = useState(false);
  const [draftApiKey, setDraftApiKey] = useState('');
  const [signOutOpen, setSignOutOpen] = useState(false);
  const [addDeviceOpen, setAddDeviceOpen] = useState(false);
  const [newDeviceName, setNewDeviceName] = useState('');

  // Schema tab state
  const [schemaValues, setSchemaValues] = useState<SettingsValueMap>({
    model: 'pro',
    autoSummarize: true,
    soundEffects: false,
    workspaceName: 'Handlemotion',
  });

  // Host UI wiring demo state
  const [wireHostUi, setWireHostUi] = useState(true);
  const [lastHostToast, setLastHostToast] = useState<{
    tone: 'success' | 'error';
    title: string;
    description?: string;
  } | null>(null);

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
    <>
      <SettingsPage
        defaultTab="general"
        tabs={[
          { id: 'general', label: 'General', icon: <Settings size={14} strokeWidth={1.75} /> },
          { id: 'connections', label: 'Connections', icon: <Plug size={14} strokeWidth={1.75} /> },
          { id: 'schema', label: 'Schema', icon: <Code2 size={14} strokeWidth={1.75} /> },
          { id: 'host', label: 'Host UI', icon: <Layers size={14} strokeWidth={1.75} /> },
        ]}
      >
        {(activeTab) => {
          if (activeTab === 'connections') {
            return (
              <>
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
                        ? '1Password for Agents · Sign in to accounts in tasks'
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
                </SettingsIsland>
              </>
            );
          }

          if (activeTab === 'schema') {
            return (
              <>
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
              <SettingsIsland>
                <ProfileRow
                  name={name}
                  subtitle={email}
                  actionLabel="Sign out"
                  actionVariant="danger"
                  onAction={() => setSignOutOpen(true)}
                />
              </SettingsIsland>

              <SettingsIsland title="Setup">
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
                  label="Gemini API Key"
                  icon={<Gemini width={16} height={16} />}
                  status={hasApiKey ? 'connected' : 'idle'}
                  statusLabel={hasApiKey ? 'Saved' : 'Not set'}
                  description="Powers voice and fallback tasks"
                  actionLabel="Manage"
                  onAction={() => {
                    setDraftApiKey('');
                    setApiKeyOpen(true);
                  }}
                />
              </SettingsIsland>

              <SettingsIsland
                title="Devices"
                action={
                  <SectionAction onClick={() => setAddDeviceOpen(true)}>
                    + Add device
                  </SectionAction>
                }
                empty={
                  <EmptyState
                    title="No devices signed in"
                    description="Add a Mac or cloud machine to run local tasks."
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
              </SettingsIsland>

              <SettingsIsland title="Voice">
                <SelectRow
                  label="Model"
                  value={model}
                  options={[
                    { value: 'flash', label: 'Gemini Flash' },
                    { value: 'pro', label: 'Gemini Pro' },
                  ]}
                  onChange={setModel}
                />
                <SelectRow
                  label="Voice"
                  value={voice}
                  options={[
                    { value: 'aoede', label: 'Aoede' },
                    { value: 'kore', label: 'Kore' },
                    { value: 'puck', label: 'Puck' },
                  ]}
                  onChange={setVoice}
                />
                <SelectRow
                  label="Thinking depth"
                  value={thinking}
                  options={[
                    { value: 'low', label: 'Low' },
                    { value: 'medium', label: 'Medium' },
                    { value: 'high', label: 'High' },
                  ]}
                  onChange={setThinking}
                />
                <SelectRow
                  label="Silence timeout"
                  value={silenceTimeout}
                  options={[
                    { value: '15000', label: '15 seconds' },
                    { value: '45000', label: '45 seconds' },
                    { value: '120000', label: '2 minutes' },
                  ]}
                  onChange={setSilenceTimeout}
                />
              </SettingsIsland>

              <SettingsIsland title="Account">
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
        open={apiKeyOpen}
        onOpenChange={setApiKeyOpen}
        title="Gemini API Key"
        description="Paste a key from Google AI Studio. Stored encrypted at rest."
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setHasApiKey(true);
            setApiKeyOpen(false);
            notify.success('API key saved');
          }}
        >
          <TextInput
            type="password"
            value={draftApiKey}
            onChange={(e) => setDraftApiKey(e.target.value)}
            placeholder="AIza..."
            autoFocus
          />
          <div className="sk-dialog-actions">
            {hasApiKey ? (
              <Button
                variant="danger"
                onClick={() => {
                  setHasApiKey(false);
                  setApiKeyOpen(false);
                  notify.success('API key removed');
                }}
              >
                Remove
              </Button>
            ) : null}
            <Button onClick={() => setApiKeyOpen(false)}>Cancel</Button>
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
    </>
  );
}
