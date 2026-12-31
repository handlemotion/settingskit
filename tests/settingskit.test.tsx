import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import {
  ActionRow,
  AddRow,
  Button,
  ConfirmDialog,
  EmptyState,
  MeterRow,
  PhotoEditorDialog,
  PhotoRow,
  ProfileRow,
  RowMenu,
  SaveBar,
  SelectRow,
  SettingsIsland,
  SettingsKitProvider,
  SettingsPage,
  SettingsPageHeader,
  SettingsRenderer,
  SettingsSection,
  SettingsSkeleton,
  SettingsToaster,
  ToggleRow,
  UserAvatar,
  ValueRow,
  applyTheme,
  notify,
  settingsSectionId,
  usePendingChanges,
  useSettingsNotify,
  type InlineSelectProps,
  type RowMenuProps,
  type SettingsSchema,
} from '../src/index.js';

describe('SettingsIsland', () => {
  it('automatically inserts dividers between visible rows and skips falsy children', () => {
    render(
      <SettingsIsland title="Preferences">
        <ToggleRow label="First" checked={false} onChange={() => {}} />
        {false}
        <ToggleRow label="Second" checked={true} onChange={() => {}} />
        {null}
        <ToggleRow label="Third" checked={false} onChange={() => {}} />
      </SettingsIsland>,
    );

    expect(screen.getByRole('heading', { name: 'Preferences' })).toBeInTheDocument();
    expect(screen.getAllByRole('separator')).toHaveLength(2);
  });

  it('renders loading, error, and empty states', () => {
    const { rerender } = render(
      <SettingsIsland title="Devices" loading loadingLabel="Loading devices…" />,
    );
    expect(screen.getByText('Loading devices…')).toBeInTheDocument();

    rerender(<SettingsIsland title="Devices" error="Failed to load" />);
    expect(screen.getByText('Failed to load')).toBeInTheDocument();

    rerender(
      <SettingsIsland title="Devices" empty={<EmptyState title="No devices signed in" />} />,
    );
    expect(screen.getByText('No devices signed in')).toBeInTheDocument();
  });
});

describe('SettingsPage tabs & row interactions', () => {
  it('switches tabs and handles toggle, value edit, and action clicks', async () => {
    const user = userEvent.setup();
    const onToggle = vi.fn();
    const onEdit = vi.fn();
    const onConnect = vi.fn();

    render(
      <SettingsPage
        defaultTab="general"
        tabs={[
          { id: 'general', label: 'General' },
          { id: 'connections', label: 'Connections' },
        ]}
      >
        {(tab) =>
          tab === 'general' ? (
            <SettingsIsland>
              <ProfileRow name="Mina Chen" subtitle="mina@handlemotion.dev" />
              <ToggleRow label="Alerts" checked={false} onChange={onToggle} />
              <ValueRow label="Name" value="Mina Chen" onEdit={onEdit} />
            </SettingsIsland>
          ) : (
            <SettingsIsland title="Integrations">
              <ActionRow
                label="GitHub"
                status="idle"
                actionLabel="Connect"
                onAction={onConnect}
              />
            </SettingsIsland>
          )
        }
      </SettingsPage>,
    );

    await user.click(screen.getByRole('switch', { name: 'Alerts' }));
    expect(onToggle).toHaveBeenCalledWith(true);

    await user.click(screen.getByRole('button', { name: 'Edit name' }));
    expect(onEdit).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: 'Connections' }));
    await user.click(screen.getByRole('button', { name: 'Connect' }));
    expect(onConnect).toHaveBeenCalledTimes(1);
  });
});

describe('SettingsRenderer (Schema API)', () => {
  it('renders tabbed schema and dispatches onChange and onAction', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const onAction = vi.fn();

    const schema: SettingsSchema = {
      tabs: [
        {
          id: 'main',
          label: 'Main',
          islands: [
            {
              id: 'prefs',
              title: 'Preferences',
              rows: [
                { kind: 'toggle', id: 'digests', label: 'Weekly digest' },
                { kind: 'value', id: 'name', label: 'Name', actionId: 'edit-name' },
              ],
            },
          ],
        },
        {
          id: 'apps',
          label: 'Apps',
          islands: [
            {
              id: 'integrations',
              title: 'Integrations',
              rows: [
                {
                  kind: 'action',
                  id: 'linear',
                  label: 'Linear',
                  actionLabel: 'Connect',
                  actionId: 'connect-linear',
                },
              ],
            },
          ],
        },
      ],
    };

    render(
      <SettingsRenderer
        schema={schema}
        values={{ digests: true, name: 'Alex' }}
        onChange={onChange}
        onAction={onAction}
      />,
    );

    await user.click(screen.getByRole('switch', { name: 'Weekly digest' }));
    expect(onChange).toHaveBeenCalledWith('digests', false);

    await user.click(screen.getByRole('button', { name: 'Edit name' }));
    expect(onAction).toHaveBeenCalledWith('edit-name', 'name');

    await user.click(screen.getByRole('button', { name: 'Apps' }));
    await user.click(screen.getByRole('button', { name: 'Connect' }));
    expect(onAction).toHaveBeenCalledWith('connect-linear', 'linear');
  });
});

describe('ConfirmDialog & theme helper', () => {
  it('calls onConfirm when confirmed', async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();

    render(
      <ConfirmDialog
        open
        onOpenChange={() => {}}
        title="Delete workspace?"
        confirmLabel="Delete"
        onConfirm={onConfirm}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Delete' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it('sets and clears data-theme via applyTheme', () => {
    applyTheme('light');
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');

    applyTheme('dark');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');

    applyTheme('system');
    expect(document.documentElement.getAttribute('data-theme')).toBeNull();
  });
});

describe('SettingsKitProvider host-app wiring & fallback', () => {
  it('uses wired host Menu and Select while falling back to built-in Switch', async () => {
    const user = userEvent.setup();
    const onSelectChange = vi.fn();
    const onToggleChange = vi.fn();
    const onMenuAction = vi.fn();

    function HostSelect<T extends string>({
      value,
      options,
      onChange,
      ariaLabel,
    }: InlineSelectProps<T>) {
      return (
        <select
          data-testid="host-select"
          aria-label={ariaLabel}
          value={value}
          onChange={(e) => onChange(e.target.value as T)}
        >
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      );
    }

    function HostMenu({ ariaLabel, items }: RowMenuProps) {
      return (
        <div data-testid="host-menu" aria-label={ariaLabel}>
          {items.map((item, i) =>
            item.type === 'separator' ? null : (
              <button key={i} type="button" onClick={item.onSelect}>
                {item.label}
              </button>
            ),
          )}
        </div>
      );
    }

    render(
      <SettingsKitProvider components={{ Select: HostSelect, Menu: HostMenu }}>
        <SettingsIsland>
          <SelectRow
            label="Region"
            value="us"
            options={[
              { value: 'us', label: 'US' },
              { value: 'eu', label: 'EU' },
            ]}
            onChange={onSelectChange}
          />
          <ToggleRow label="Sync" checked={false} onChange={onToggleChange} />
          <ActionRow
            label="Node"
            menuItems={[{ label: 'Restart', onSelect: onMenuAction }]}
          />
        </SettingsIsland>
      </SettingsKitProvider>,
    );

    await user.selectOptions(screen.getByTestId('host-select'), 'eu');
    expect(onSelectChange).toHaveBeenCalledWith('eu');

    // Unwired Switch falls back to SettingsKit's built-in ToggleSwitch
    await user.click(screen.getByRole('switch', { name: 'Sync' }));
    expect(onToggleChange).toHaveBeenCalledWith(true);

    // Wired Menu renders host component
    expect(screen.getByTestId('host-menu')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Restart' }));
    expect(onMenuAction).toHaveBeenCalledTimes(1);
  });

  it('routes useSettingsNotify to wired toast adapter and suppresses SettingsToaster', async () => {
    const user = userEvent.setup();
    const hostToast = {
      success: vi.fn(),
      error: vi.fn(),
      dismiss: vi.fn(),
    };

    function Trigger() {
      const toast = useSettingsNotify();
      return (
        <>
          <Button onClick={() => toast.success('Saved', { description: 'Done' })}>
            Trigger toast
          </Button>
          <SettingsToaster />
        </>
      );
    }

    const { container } = render(
      <SettingsKitProvider toast={hostToast}>
        <Trigger />
      </SettingsKitProvider>,
    );

    await user.click(screen.getByRole('button', { name: 'Trigger toast' }));
    expect(hostToast.success).toHaveBeenCalledWith('Saved', { description: 'Done' });
    // SettingsToaster returns null when a custom toast adapter is wired
    expect(container.querySelector('[data-sonner-toaster]')).toBeNull();
  });

  it('falls back to built-in notify when no toast adapter is wired', () => {
    let resolved: unknown;
    function Inspector() {
      resolved = useSettingsNotify();
      return null;
    }

    render(<Inspector />);
    expect(resolved).toBe(notify);
  });

  it('renders built-in RowMenu with item icons and triggers onSelect', async () => {
    const user = userEvent.setup();
    const onCopy = vi.fn();

    render(
      <RowMenu
        ariaLabel="Device options"
        items={[
          {
            label: 'Copy ID',
            icon: <span data-testid="copy-icon" />,
            onSelect: onCopy,
          },
        ]}
      />,
    );

    const trigger = screen.getByRole('button', { name: 'Device options' });
    trigger.focus();
    await user.keyboard('{Enter}');
    expect(await screen.findByTestId('copy-icon')).toBeInTheDocument();
    await user.click(screen.getByText('Copy ID'));
    expect(onCopy).toHaveBeenCalledTimes(1);
  });
});

describe('UserAvatar, PhotoRow, PhotoEditorDialog, and ProfileRow', () => {
  it('renders fallback initial and recovers when image errors', () => {
    const { container, rerender } = render(
      <UserAvatar name="Mina Chen" email="mina@example.com" size="xl" ring />,
    );
    expect(container.querySelector('.sk-avatar--xl')).toBeInTheDocument();
    expect(container.querySelector('.sk-avatar--ring')).toBeInTheDocument();
    expect(container.textContent).toBe('M');

    rerender(<UserAvatar src="https://example.com/broken.png" name="Ada" size="sm" />);
    const img = container.querySelector('img');
    expect(img).toBeInTheDocument();
    if (img) {
      act(() => {
        img.dispatchEvent(new Event('error'));
      });
    }
    expect(container.textContent).toBe('A');
  });

  it('opens PhotoEditorDialog from PhotoRow and supports remove', async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();

    render(
      <PhotoRow
        src="https://example.com/avatar.png"
        name="Mina Chen"
        email="mina@example.com"
        onSave={onSave}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Edit photo' }));
    expect(await screen.findByRole('heading', { name: 'Edit photo' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Change photo' })).toBeInTheDocument();
    expect(screen.getByText('PNG, JPEG, or WebP · Drop or browse')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Remove' }));
    expect(onSave).toHaveBeenCalledWith(null, null);
  });

  it('keeps Save disabled in PhotoEditorDialog until draft changes', async () => {
    render(
      <PhotoEditorDialog
        open
        onOpenChange={() => {}}
        src={null}
        name="Mina Chen"
        onSave={() => {}}
      />,
    );

    expect(screen.getByRole('button', { name: 'Choose photo' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled();
  });

  it('renders ProfileRow compact variant with avatar click handler', async () => {
    const user = userEvent.setup();
    const onEditPhoto = vi.fn();

    const { container } = render(
      <ProfileRow
        name="Alex"
        subtitle="alex@example.com"
        size="compact"
        badge="Admin"
        status="online"
        onEditPhoto={onEditPhoto}
      />,
    );

    expect(container.querySelector('.sk-row--profile-compact')).toBeInTheDocument();
    expect(screen.getByText('Admin')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Edit profile photo' }));
    expect(onEditPhoto).toHaveBeenCalledTimes(1);
  });
});

describe('SettingsPageHeader, SettingsSection, EmptyState, AddRow, MeterRow', () => {
  it('generates stable section anchor ids and renders info tooltip trigger', () => {
    expect(settingsSectionId('API keys')).toBe('settings-api-keys');

    const { container } = render(
      <SettingsSection title="Security" info="Manage passkeys and active sessions.">
        <div>Content</div>
      </SettingsSection>,
    );

    expect(container.querySelector('#settings-security')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Manage passkeys and active sessions.' }),
    ).toBeInTheDocument();
  });

  it('renders SettingsPageHeader with avatar, title, and actions', () => {
    render(
      <SettingsPageHeader
        title="Account"
        avatar={<UserAvatar name="Mina" size="sm" />}
        actions={<Button>Reload</Button>}
      />,
    );
    expect(screen.getByRole('heading', { name: 'Account' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reload' })).toBeInTheDocument();
  });

  it('suppresses action button on restricted EmptyState', () => {
    const { container, rerender } = render(
      <EmptyState
        variant="empty"
        title="No devices"
        action={<Button>Add device</Button>}
      />,
    );
    expect(container.querySelector('[data-variant="empty"]')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Add device' })).toBeInTheDocument();

    rerender(
      <EmptyState
        variant="restricted"
        title="Admin only"
        description="Ask a workspace admin."
        action={<Button>Should hide</Button>}
      />,
    );
    expect(container.querySelector('[data-variant="restricted"]')).toBeInTheDocument();
    expect(screen.getByText('Ask a workspace admin.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Should hide' })).not.toBeInTheDocument();
  });

  it('renders AddRow and triggers onClick', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    render(<AddRow label="Add a device" onClick={onClick} />);
    await user.click(screen.getByRole('button', { name: 'Add a device' }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('renders MeterRow with clamped value and warning tone', () => {
    const { container } = render(
      <MeterRow label="Storage" hint="monthly" value={140} max={100} amount="10 of 10 GB" warn />,
    );
    const meter = screen.getByRole('meter', { name: 'Storage' });
    expect(meter).toHaveAttribute('aria-valuenow', '100');
    expect(meter).toHaveAttribute('aria-valuemax', '100');
    expect(screen.getByText('(monthly)')).toBeInTheDocument();
    expect(screen.getByText('10 of 10 GB')).toBeInTheDocument();
    expect(container.querySelector('.sk-meter-fill--warn')).toBeInTheDocument();
  });
});

describe('SettingsSkeleton (skullet)', () => {
  it('holds for 150ms before revealing skeleton outside a provider, then marks aria-busy', () => {
    vi.useFakeTimers();
    try {
      const { container } = render(
        <SettingsSkeleton id="test-devices" data={undefined} sample={['Row']} label="Loading devices">
          {(rows) => <div>{rows.join(',')}</div>}
        </SettingsSkeleton>,
      );

      expect(container.querySelector('[aria-busy="true"]')).toBeInTheDocument();
      expect(screen.getByText('Loading devices')).toBeInTheDocument();

      act(() => {
        vi.advanceTimersByTime(160);
      });

      expect(container.querySelector('[skullet-loading]')).toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });

  it('renders SettingsIsland loading sample with skullet inside SettingsKitProvider', () => {
    const { container } = render(
      <SettingsKitProvider>
        <SettingsIsland
          title="Devices"
          loading
          loadingLabel="Loading devices"
          skeletonId="test-island"
          sample={<ActionRow label="MacBook Pro" description="macOS · Active now" />}
        />
      </SettingsKitProvider>,
    );

    expect(container.querySelector('[aria-busy="true"]')).toBeInTheDocument();
    expect(screen.getByText('Loading devices')).toBeInTheDocument();
  });
});

describe('SaveBar & usePendingChanges', () => {
  it('renders SaveBar when dirty and fires save/discard', async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();
    const onDiscard = vi.fn();

    render(<SaveBar dirty onSave={onSave} onDiscard={onDiscard} />);
    await user.click(screen.getByRole('button', { name: 'Discard' }));
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(onDiscard).toHaveBeenCalledTimes(1);
    expect(onSave).toHaveBeenCalledTimes(1);
  });

  it('delegates usePendingChanges to host toast.prompt and dismisses when clean', () => {
    const hostToast = {
      success: vi.fn(),
      error: vi.fn(),
      prompt: vi.fn(),
      dismiss: vi.fn(),
    };

    function Editor({ dirty }: { dirty: boolean }) {
      usePendingChanges({
        dirty,
        message: 'Name changed',
        onSave: () => {},
        onDiscard: () => {},
      });
      return null;
    }

    const { rerender } = render(
      <SettingsKitProvider toast={hostToast}>
        <Editor dirty />
      </SettingsKitProvider>,
    );

    expect(hostToast.prompt).toHaveBeenCalledWith(
      'Name changed',
      expect.objectContaining({
        primary: expect.objectContaining({ label: 'Save' }),
        secondary: expect.objectContaining({ label: 'Discard' }),
      }),
    );

    rerender(
      <SettingsKitProvider toast={hostToast}>
        <Editor dirty={false} />
      </SettingsKitProvider>,
    );
    expect(hostToast.dismiss).toHaveBeenCalled();
  });
});

describe('SettingsRenderer extended row kinds', () => {
  it('renders photo, add, and meter schema rows and dispatches actions', async () => {
    const user = userEvent.setup();
    const onAction = vi.fn();

    const schema: SettingsSchema = {
      islands: [
        {
          id: 'account',
          title: 'Account',
          rows: [
            { kind: 'photo', id: 'avatar', name: 'Mina', actionId: 'edit-photo' },
            { kind: 'meter', id: 'storage', label: 'Storage', value: 5, max: 10, amount: '5 of 10 GB' },
            { kind: 'add', id: 'add-key', label: 'Add API key', actionId: 'add-key' },
          ],
        },
      ],
    };

    render(<SettingsRenderer schema={schema} values={{}} onChange={() => {}} onAction={onAction} />);
    expect(screen.getByRole('meter', { name: 'Storage' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Edit photo' }));
    expect(onAction).toHaveBeenCalledWith('edit-photo', 'avatar');

    await user.click(screen.getByRole('button', { name: 'Add API key' }));
    expect(onAction).toHaveBeenCalledWith('add-key', 'add-key');
  });
});
