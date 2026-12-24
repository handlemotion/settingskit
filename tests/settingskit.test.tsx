import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import {
  ActionRow,
  Button,
  ConfirmDialog,
  EmptyState,
  ProfileRow,
  RowMenu,
  SelectRow,
  SettingsIsland,
  SettingsKitProvider,
  SettingsPage,
  SettingsRenderer,
  SettingsToaster,
  ToggleRow,
  ValueRow,
  applyTheme,
  notify,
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

describe('ProfileRow (large left profile picture)', () => {
  it('renders large profile row by default and triggers onAvatarClick when interactive', async () => {
    const user = userEvent.setup();
    const onAvatarClick = vi.fn();
    const onSignOut = vi.fn();

    const { container } = render(
      <SettingsIsland>
        <ProfileRow
          name="Mina Chen"
          subtitle="mina@handlemotion.dev"
          onAvatarClick={onAvatarClick}
          actionLabel="Sign out"
          onAction={onSignOut}
        />
      </SettingsIsland>,
    );

    expect(container.querySelector('.sk-row--profile')).toBeInTheDocument();
    expect(container.querySelector('.sk-avatar')).toHaveTextContent('MC');

    await user.click(screen.getByRole('button', { name: 'Change photo for Mina Chen' }));
    expect(onAvatarClick).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: 'Sign out' }));
    expect(onSignOut).toHaveBeenCalledTimes(1);
  });

  it('supports compact member rows with rounded shape, badge, and RowMenu', async () => {
    const user = userEvent.setup();
    const onRemove = vi.fn();

    const { container } = render(
      <SettingsIsland title="Members">
        <ProfileRow
          size="compact"
          avatarShape="rounded"
          name="Handlemotion"
          subtitle="4 members"
          badge="Owner"
          menuItems={[{ label: 'Remove', tone: 'danger', onSelect: onRemove }]}
        />
      </SettingsIsland>,
    );

    expect(container.querySelector('.sk-row--profile-compact')).toBeInTheDocument();
    expect(container.querySelector('.sk-avatar--compact.sk-avatar--rounded')).toBeInTheDocument();
    expect(screen.getByText('Owner')).toBeInTheDocument();

    const trigger = screen.getByRole('button', { name: 'Options for Handlemotion' });
    trigger.focus();
    await user.keyboard('{Enter}');
    await user.click(await screen.findByText('Remove'));
    expect(onRemove).toHaveBeenCalledTimes(1);
  });
});

