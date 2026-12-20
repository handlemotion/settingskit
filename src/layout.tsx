import { Children, Fragment, isValidElement, useState, type ReactNode } from 'react';
import { RowDivider, SettingsCard, SettingsSection } from './primitives.js';

export interface SettingsTabItem {
  id: string;
  label: string;
  icon?: ReactNode;
}

export function SettingsPage({
  tabs,
  activeTab: controlledTab,
  defaultTab,
  onTabChange,
  ariaLabel = 'Settings sections',
  className = '',
  children,
}: {
  tabs?: SettingsTabItem[];
  activeTab?: string;
  defaultTab?: string;
  onTabChange?: (tabId: string) => void;
  ariaLabel?: string;
  className?: string;
  children: ReactNode | ((activeTab: string) => ReactNode);
}) {
  const fallbackTab = tabs?.[0]?.id ?? '';
  const [uncontrolledTab, setUncontrolledTab] = useState(defaultTab ?? fallbackTab);
  const currentTab = controlledTab ?? uncontrolledTab;

  const handleSelect = (id: string) => {
    if (controlledTab === undefined) {
      setUncontrolledTab(id);
    }
    onTabChange?.(id);
  };

  const hasTabs = Boolean(tabs && tabs.length > 0);

  return (
    <div className={`sk-page ${className}`.trim()}>
      <main className={`sk-column ${hasTabs ? '' : 'sk-column--no-tabs'}`.trim()}>
        {hasTabs && tabs ? (
          <div className="sk-tabs-bar">
            <div aria-hidden="true" className="sk-tabs-backdrop" />
            <nav aria-label={ariaLabel} className="sk-tabs-nav">
              {tabs.map((tab) => {
                const selected = currentTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-current={selected ? 'page' : undefined}
                    onClick={() => handleSelect(tab.id)}
                    className="sk-tab"
                  >
                    {tab.icon ? <span className="sk-tab-icon">{tab.icon}</span> : null}
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        ) : null}

        <div className="sk-stack">
          {typeof children === 'function' ? children(currentTab) : children}
        </div>
      </main>
    </div>
  );
}

function flattenChildren(children: ReactNode): ReactNode[] {
  const result: ReactNode[] = [];
  Children.forEach(children, (child) => {
    if (child === null || child === undefined || typeof child === 'boolean') {
      return;
    }
    if (isValidElement<{ children?: ReactNode }>(child) && child.type === Fragment) {
      result.push(...flattenChildren(child.props.children));
      return;
    }
    result.push(child);
  });
  return result;
}

export function SettingsIsland({
  title,
  action,
  footer,
  loading,
  loadingLabel = 'Loading…',
  error,
  empty,
  className = '',
  children,
}: {
  title?: string;
  action?: ReactNode;
  footer?: ReactNode;
  loading?: boolean;
  loadingLabel?: string;
  error?: string | null;
  empty?: ReactNode;
  className?: string;
  children?: ReactNode;
}) {
  const items = flattenChildren(children);

  let content: ReactNode;
  if (loading) {
    content = <StatusRow>{loadingLabel}</StatusRow>;
  } else if (error) {
    content = <StatusRow tone="error">{error}</StatusRow>;
  } else if (items.length === 0 && empty) {
    content = empty;
  } else {
    content = items.map((child, idx) => (
      <Fragment key={isValidElement(child) && child.key !== null ? child.key : idx}>
        {idx > 0 ? <RowDivider /> : null}
        {child}
      </Fragment>
    ));
  }

  return (
    <SettingsSection title={title} action={action} footer={footer} className={className}>
      <SettingsCard>{content}</SettingsCard>
    </SettingsSection>
  );
}

export function StatusRow({
  tone = 'muted',
  children,
}: {
  tone?: 'muted' | 'error';
  children: ReactNode;
}) {
  return (
    <div
      className={`sk-row-status-text ${tone === 'error' ? 'sk-row-status-text--error' : ''}`.trim()}
    >
      {children}
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="sk-empty">
      {icon ?? null}
      <p className="sk-empty-title">{title}</p>
      {description ? <p className="sk-empty-description">{description}</p> : null}
      {action ?? null}
    </div>
  );
}
