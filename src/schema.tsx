import type { ReactNode } from 'react';
import { PhotoRow } from './avatar.js';
import {
  EmptyState,
  SettingsIsland,
  SettingsPage,
  type EmptyStateVariant,
  type SettingsTabItem,
} from './layout.js';
import {
  SectionAction,
  type ButtonVariant,
  type RowMenuItem,
  type StatusTone,
} from './primitives.js';
import {
  ActionRow,
  AddRow,
  InputRow,
  LinkRow,
  MeterRow,
  ProfileRow,
  SelectRow,
  ThemeRow,
  ToggleRow,
  ValueRow,
  type MeterTone,
} from './rows.js';
import type { ThemeMode } from './theme.js';

export type SettingsValueMap = Record<string, string | boolean | undefined>;

export interface SchemaOption {
  value: string;
  label: string;
  icon?: string;
}

export type SchemaMenuItem =
  | {
      type?: 'item';
      id?: string;
      label: string;
      icon?: string;
      tone?: 'default' | 'danger';
      disabled?: boolean;
      actionId?: string;
    }
  | {
      type: 'separator';
      id?: string;
    };

export type SettingsRowSchema =
  | {
      kind: 'toggle';
      id: string;
      label: string;
      description?: string;
      icon?: string;
      disabled?: boolean;
    }
  | {
      kind: 'select';
      id: string;
      label: string;
      description?: string;
      icon?: string;
      options: SchemaOption[];
      disabled?: boolean;
    }
  | {
      kind: 'theme';
      id: string;
      label?: string;
      description?: string;
      disabled?: boolean;
    }
  | {
      kind: 'value';
      id: string;
      label: string;
      placeholder?: string;
      actionLabel?: string;
      actionId?: string;
      disabled?: boolean;
    }
  | {
      kind: 'input';
      id: string;
      label: string;
      description?: string;
      placeholder?: string;
      inputType?: 'text' | 'email' | 'url' | 'password' | 'number';
      disabled?: boolean;
    }
  | {
      kind: 'action';
      id: string;
      label: string;
      description?: string;
      icon?: string;
      faviconUrl?: string;
      status?: StatusTone;
      statusLabel?: string;
      actionLabel?: string;
      actionVariant?: ButtonVariant;
      actionId?: string;
      menuItems?: SchemaMenuItem[];
      disabled?: boolean;
    }
  | {
      kind: 'profile';
      id: string;
      name: string;
      subtitle?: string;
      avatarUrl?: string;
      initials?: string;
      size?: 'default' | 'compact';
      actionLabel?: string;
      actionVariant?: ButtonVariant;
      actionId?: string;
    }
  | {
      kind: 'photo';
      id: string;
      label?: string;
      name?: string;
      email?: string;
      src?: string | null;
      actionLabel?: string;
      actionId?: string;
      disabled?: boolean;
    }
  | {
      kind: 'add';
      id: string;
      label: string;
      icon?: string;
      actionId?: string;
      disabled?: boolean;
    }
  | {
      kind: 'meter';
      id: string;
      label: string;
      value: number;
      max?: number;
      amount?: string;
      hint?: string;
      tone?: MeterTone;
    }
  | {
      kind: 'link';
      id: string;
      label: string;
      description?: string;
      value?: string;
      icon?: string;
      href?: string;
      external?: boolean;
      actionId?: string;
    };

export interface SettingsIslandSchema {
  id: string;
  title?: string;
  info?: string;
  description?: string;
  footer?: string;
  loading?: boolean;
  loadingLabel?: string;
  skeletonId?: string;
  action?: {
    id: string;
    label: string;
  };
  emptyTitle?: string;
  emptyDescription?: string;
  emptyVariant?: EmptyStateVariant;
  rows: SettingsRowSchema[];
}

export interface SettingsTabSchema {
  id: string;
  label: string;
  icon?: string;
  islands: SettingsIslandSchema[];
}

export type SettingsSchema =
  | {
      tabs: SettingsTabSchema[];
      islands?: never;
    }
  | {
      tabs?: never;
      islands: SettingsIslandSchema[];
    };

export function SettingsRenderer({
  schema,
  values,
  onChange,
  onAction,
  icons,
  activeTab,
  defaultTab,
  onTabChange,
  className,
}: {
  schema: SettingsSchema;
  values: SettingsValueMap;
  onChange: (id: string, value: string | boolean) => void;
  onAction?: (actionId: string, rowId: string) => void;
  icons?: Record<string, ReactNode>;
  activeTab?: string;
  defaultTab?: string;
  onTabChange?: (tabId: string) => void;
  className?: string;
}) {
  const resolveIcon = (name?: string) => (name && icons ? icons[name] : undefined);

  const renderRow = (row: SettingsRowSchema) => {
    switch (row.kind) {
      case 'toggle':
        return (
          <ToggleRow
            key={row.id}
            label={row.label}
            description={row.description}
            icon={resolveIcon(row.icon)}
            checked={Boolean(values[row.id])}
            disabled={row.disabled}
            onChange={(next) => onChange(row.id, next)}
          />
        );
      case 'select': {
        const raw = values[row.id];
        const current = typeof raw === 'string' ? raw : (row.options[0]?.value ?? '');
        return (
          <SelectRow
            key={row.id}
            label={row.label}
            description={row.description}
            icon={resolveIcon(row.icon)}
            value={current}
            options={row.options.map((opt) => ({
              value: opt.value,
              label: opt.label,
              icon: resolveIcon(opt.icon),
            }))}
            disabled={row.disabled}
            onChange={(next) => onChange(row.id, next)}
          />
        );
      }
      case 'theme': {
        const raw = values[row.id];
        const current: ThemeMode =
          raw === 'dark' || raw === 'light' || raw === 'system' ? raw : 'system';
        return (
          <ThemeRow
            key={row.id}
            label={row.label}
            description={row.description}
            value={current}
            disabled={row.disabled}
            onChange={(next) => onChange(row.id, next)}
          />
        );
      }
      case 'value': {
        const raw = values[row.id];
        const current = typeof raw === 'string' ? raw : undefined;
        return (
          <ValueRow
            key={row.id}
            label={row.label}
            value={current}
            placeholder={row.placeholder}
            actionLabel={row.actionLabel}
            disabled={row.disabled}
            onEdit={
              onAction
                ? () => onAction(row.actionId ?? row.id, row.id)
                : undefined
            }
          />
        );
      }
      case 'input': {
        const raw = values[row.id];
        const current = typeof raw === 'string' ? raw : '';
        return (
          <InputRow
            key={row.id}
            label={row.label}
            description={row.description}
            value={current}
            placeholder={row.placeholder}
            type={row.inputType}
            disabled={row.disabled}
            onChange={(next) => onChange(row.id, next)}
          />
        );
      }
      case 'action': {
        const menuItems: RowMenuItem[] | undefined = row.menuItems?.map((item) => {
          if (item.type === 'separator') {
            return item;
          }
          return {
            type: 'item',
            id: item.id,
            label: item.label,
            icon: resolveIcon(item.icon),
            tone: item.tone,
            disabled: item.disabled,
            onSelect: () => onAction?.(item.actionId ?? item.id ?? item.label, row.id),
          };
        });
        return (
          <ActionRow
            key={row.id}
            label={row.label}
            description={row.description}
            icon={resolveIcon(row.icon)}
            faviconUrl={row.faviconUrl}
            status={row.status}
            statusLabel={row.statusLabel}
            actionLabel={row.actionLabel}
            actionVariant={row.actionVariant}
            actionDisabled={row.disabled}
            menuItems={menuItems}
            onAction={
              onAction ? () => onAction(row.actionId ?? row.id, row.id) : undefined
            }
          />
        );
      }
      case 'profile':
        return (
          <ProfileRow
            key={row.id}
            name={row.name}
            subtitle={row.subtitle}
            avatarUrl={row.avatarUrl}
            initials={row.initials}
            size={row.size}
            actionLabel={row.actionLabel}
            actionVariant={row.actionVariant}
            onAction={
              onAction ? () => onAction(row.actionId ?? row.id, row.id) : undefined
            }
          />
        );
      case 'photo':
        return (
          <PhotoRow
            key={row.id}
            label={row.label}
            name={row.name}
            email={row.email}
            src={row.src}
            actionLabel={row.actionLabel}
            disabled={row.disabled}
            onEdit={
              onAction ? () => onAction(row.actionId ?? row.id, row.id) : undefined
            }
          />
        );
      case 'add':
        return (
          <AddRow
            key={row.id}
            label={row.label}
            icon={resolveIcon(row.icon)}
            disabled={row.disabled}
            onClick={() => onAction?.(row.actionId ?? row.id, row.id)}
          />
        );
      case 'meter':
        return (
          <MeterRow
            key={row.id}
            label={row.label}
            value={row.value}
            max={row.max}
            amount={row.amount}
            hint={row.hint}
            tone={row.tone}
          />
        );
      case 'link':
        return (
          <LinkRow
            key={row.id}
            label={row.label}
            description={row.description}
            value={row.value}
            icon={resolveIcon(row.icon)}
            href={row.href}
            external={row.external}
            onClick={
              !row.href && onAction
                ? () => onAction(row.actionId ?? row.id, row.id)
                : undefined
            }
          />
        );
    }
  };

  const renderIslands = (islands: SettingsIslandSchema[]) =>
    islands.map((island) => (
      <SettingsIsland
        key={island.id}
        id={island.id}
        title={island.title}
        info={island.info}
        description={island.description}
        footer={island.footer}
        loading={island.loading}
        loadingLabel={island.loadingLabel}
        skeletonId={island.skeletonId}
        action={
          island.action && onAction ? (
            <SectionAction onClick={() => onAction(island.action!.id, island.id)}>
              {island.action.label}
            </SectionAction>
          ) : undefined
        }
        empty={
          island.emptyTitle ? (
            <EmptyState
              variant={island.emptyVariant}
              title={island.emptyTitle}
              description={island.emptyDescription}
            />
          ) : undefined
        }
      >
        {island.rows.map(renderRow)}
      </SettingsIsland>
    ));

  if (schema.tabs) {
    const tabItems: SettingsTabItem[] = schema.tabs.map((t) => ({
      id: t.id,
      label: t.label,
      icon: resolveIcon(t.icon),
    }));

    return (
      <SettingsPage
        tabs={tabItems}
        activeTab={activeTab}
        defaultTab={defaultTab}
        onTabChange={onTabChange}
        className={className}
      >
        {(currentTab) => {
          const active = schema.tabs.find((t) => t.id === currentTab) ?? schema.tabs[0];
          return active ? renderIslands(active.islands) : null;
        }}
      </SettingsPage>
    );
  }

  return (
    <SettingsPage className={className}>{renderIslands(schema.islands)}</SettingsPage>
  );
}
