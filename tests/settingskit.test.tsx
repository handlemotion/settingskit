import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import {
  ActionRow,
  ConfirmDialog,
  EmptyState,
  ProfileRow,
  SettingsIsland,
  SettingsPage,
  SettingsRenderer,
  ToggleRow,
  ValueRow,
  applyTheme,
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
