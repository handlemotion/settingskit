import { useState } from 'react';
import {
  ActionRow,
  Button,
  ConfirmDialog,
  EmptyState,
  LinkRow,
  PlugIcon,
  ProfileRow,
  SectionAction,
  SelectRow,
  SettingsDialog,
  SettingsIsland,
  SettingsPage,
  SettingsRenderer,
  SettingsToaster,
  TextInput,
  ThemeRow,
  ToggleRow,
  ValueRow,
  notify,
  useTheme,
  type SettingsSchema,
  type SettingsValueMap,
} from '@handlemotion/settingskit';

function GearIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <circle cx="8" cy="8" r="2.25" stroke="currentColor" strokeWidth="1.4" />
      <path
        d="M8 1.75V3.1M8 12.9V14.25M1.75 8H3.1M12.9 8H14.25M3.58 3.58L4.53 4.53M11.47 11.47L12.42 12.42M12.42 3.58L11.47 4.53M4.53 11.47L3.58 12.42"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

function CodeIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M5.5 4.5L2 8L5.5 11.5M10.5 4.5L14 8L10.5 11.5M9 3L7 13"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function LaptopIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <rect x="2.25" y="3" width="11.5" height="7.75" rx="1.4" stroke="currentColor" strokeWidth="1.4" />
      <path d="M1.25 12.75H14.75" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

function SparkIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <path d="M8 1.5L9.65 6.35L14.5 8L9.65 9.65L8 14.5L6.35 9.65L1.5 8L6.35 6.35L8 1.5Z" />
    </svg>
  );
}

function KeyIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <circle cx="5.5" cy="8" r="2.75" stroke="currentColor" strokeWidth="1.4" />
      <path d="M8.25 8H14M12 8V10.25M14 8V9.75" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <rect x="3" y="7" width="10" height="7" rx="2" stroke="currentColor" strokeWidth="1.4" />
      <path d="M5.25 7V5.25a2.75 2.75 0 0 1 5.5 0V7" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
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

export function App() {
  const [theme, setTheme] = useTheme('settingskit-demo-theme', 'system');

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
    { id: 'linear', name: 'Linear', url: 'https://linear.app', tools: 18, connected: true },
    { id: 'github', name: 'GitHub', url: 'https://github.com', tools: 24, connected: true },
    { id: 'slack', name: 'Slack', url: 'https://slack.com', tools: 9, connected: false },
  ]);

  // Dialogs
  const [editNameOpen, setEditNameOpen] = useState(false);
  const [draftName, setDraftName] = useState(name);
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
          { id: 'general', label: 'General', icon: <GearIcon /> },
          { id: 'connections', label: 'Connections', icon: <PlugIcon size={14} /> },
          { id: 'schema', label: 'Schema (JSON)', icon: <CodeIcon /> },
        ]}
      >
        {(activeTab) => {
          if (activeTab === 'connections') {
            return (
              <>
                <SettingsIsland title="Password manager">
                  <ActionRow
                    label="1Password"
                    icon={<LockIcon />}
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
                      faviconUrl={srv.url}
                      status={srv.connected ? 'connected' : 'idle'}
                      statusLabel={srv.connected ? 'Connected' : 'Disconnected'}
                      description={
                        srv.connected
                          ? `${srv.tools} tools · Ready in background tasks`
                          : 'Disconnected · Click Connect to authorize'
                      }
                      actionLabel={srv.connected ? 'Disconnect' : 'Connect'}
                      actionVariant={srv.connected ? 'danger' : 'default'}
                      onAction={() => {
                        setMcpServers((prev) =>
                          prev.map((item) =>
                            item.id === srv.id ? { ...item, connected: !item.connected } : item,
                          ),
                        );
                        notify.success(
                          srv.connected ? `${srv.name} disconnected` : `${srv.name} connected`,
                        );
                      }}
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
                  icon={<SparkIcon />}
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
                  icon={<KeyIcon />}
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
                    icon={<LaptopIcon />}
                    status={device.online ? 'online' : 'idle'}
                    statusLabel={device.online ? 'Online' : 'Offline'}
                    description={[device.platform, device.output, device.lastSeen].join(' · ')}
                    menuItems={[
                      {
                        label: 'Copy device ID',
                        onSelect: () => {
                          navigator.clipboard?.writeText(device.id).catch(() => {});
                          notify.success('Copied device ID', { description: device.id });
                        },
                      },
                      { type: 'separator' },
                      {
                        label: 'Remove device',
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
