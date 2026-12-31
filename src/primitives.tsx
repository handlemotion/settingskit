import { Dialog } from '@base-ui/react/dialog';
import { Menu } from '@base-ui/react/menu';
import { Select } from '@base-ui/react/select';
import { Tooltip } from '@base-ui/react/tooltip';
import {
  useEffect,
  useState,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
} from 'react';
import {
  CheckIcon,
  ChevronGrabberIcon,
  EllipsisIcon,
  InfoIcon,
  MoonIcon,
  PlugIcon,
  SunIcon,
  SystemIcon,
} from './icons.js';
import { useSettingsKit } from './provider.js';
import { SettingsSkeleton } from './skeleton.js';
import type { ThemeMode } from './theme.js';

export type ButtonVariant = 'default' | 'primary' | 'danger';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
}

export function Button(props: ButtonProps) {
  const { components } = useSettingsKit();
  if (components.Button) {
    const CustomButton = components.Button;
    return <CustomButton {...props} />;
  }

  const { variant = 'default', className = '', type = 'button', ...rest } = props;
  return (
    <button
      type={type}
      className={`sk-btn sk-btn--${variant} ${className}`.trim()}
      {...rest}
    />
  );
}

/** Stable anchor ID derived from a section title (e.g. `"API keys"` → `"settings-api-keys"`). */
export function settingsSectionId(title: string): string {
  return `settings-${title
    .toLowerCase()
    .replaceAll(/[^a-z0-9]+/gu, '-')
    .replaceAll(/^-|-$/gu, '')}`;
}

export function SettingsSection({
  id,
  title,
  info,
  description,
  action,
  actions,
  footer,
  loading,
  loadingLabel,
  skeletonId,
  className = '',
  children,
}: {
  id?: string;
  title?: string;
  /** Short explanation rendered inside an accessible tooltip behind an info icon next to the title. */
  info?: string;
  /** Optional subtitle displayed below the section title. */
  description?: ReactNode;
  action?: ReactNode;
  /** Alias for `action` when placing section-level controls on the title line. */
  actions?: ReactNode;
  footer?: ReactNode;
  loading?: boolean;
  loadingLabel?: string;
  skeletonId?: string;
  className?: string;
  children: ReactNode;
}) {
  const headerAction = action ?? actions;
  const sectionId = id ?? (title ? settingsSectionId(title) : undefined);

  const body = loading ? (
    <SettingsSkeleton id={skeletonId} loading label={loadingLabel}>
      {children}
    </SettingsSkeleton>
  ) : (
    children
  );

  return (
    <section id={sectionId} className={`sk-section ${className}`.trim()}>
      {title || headerAction || description ? (
        <div className="sk-section-header">
          <div className="sk-section-header-copy">
            {title ? (
              <h2 className="sk-section-title">
                <span>{title}</span>
                {info ? (
                  <Tooltip.Provider delay={300}>
                    <Tooltip.Root>
                      <Tooltip.Trigger
                        aria-label={info}
                        className="sk-section-info-btn"
                      >
                        <InfoIcon size={13} />
                      </Tooltip.Trigger>
                      <Tooltip.Portal>
                        <Tooltip.Positioner sideOffset={6} className="sk-positioner">
                          <Tooltip.Popup className="sk-tooltip">
                            {info}
                          </Tooltip.Popup>
                        </Tooltip.Positioner>
                      </Tooltip.Portal>
                    </Tooltip.Root>
                  </Tooltip.Provider>
                ) : null}
              </h2>
            ) : null}
            {description ? <p className="sk-section-description">{description}</p> : null}
          </div>
          {headerAction ? <div className="sk-section-header-actions">{headerAction}</div> : null}
        </div>
      ) : null}
      {body}
      {footer ? <p className="sk-section-footer">{footer}</p> : null}
    </section>
  );
}

export function SectionAction({
  className = '',
  type = 'button',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type={type}
      className={`sk-section-action ${className}`.trim()}
      {...props}
    />
  );
}

export function SettingsCard({
  className = '',
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return <div className={`sk-card ${className}`.trim()}>{children}</div>;
}

export function RowDivider() {
  return <div className="sk-divider" role="separator" />;
}

export function IconBadge({
  className = '',
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <span aria-hidden="true" className={`sk-icon-badge ${className}`.trim()}>
      {children}
    </span>
  );
}

function faviconUrlFor(rawUrl: string): string | null {
  try {
    const normalized = rawUrl.includes('://') ? rawUrl : `https://${rawUrl}`;
    const { hostname } = new URL(normalized);
    if (!hostname || hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '::1') {
      return null;
    }
    return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(hostname)}&sz=64`;
  } catch {
    return null;
  }
}

export function ServiceFavicon({
  url,
  fallback,
}: {
  url: string;
  fallback?: ReactNode;
}) {
  const [failed, setFailed] = useState(false);
  const src = faviconUrlFor(url);

  useEffect(() => {
    setFailed(false);
  }, [url]);

  if (!src || failed) {
    return <>{fallback ?? <PlugIcon />}</>;
  }

  return (
    <img
      src={src}
      width={18}
      height={18}
      alt=""
      aria-hidden="true"
      draggable={false}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="sk-favicon"
    />
  );
}

export type StatusTone = 'connected' | 'online' | 'signing_in' | 'warning' | 'error' | 'idle';

export function StatusDot({
  tone = 'idle',
  title,
}: {
  tone?: StatusTone;
  title?: string;
}) {
  const toneMod =
    tone === 'connected' || tone === 'online'
      ? 'ok'
      : tone === 'signing_in' || tone === 'warning'
        ? 'warn'
        : tone === 'error'
          ? 'error'
          : 'idle';

  return (
    <span
      aria-hidden="true"
      title={title}
      className={`sk-status-dot sk-status-dot--${toneMod}`}
    />
  );
}

export type TextInputProps = InputHTMLAttributes<HTMLInputElement>;

export function TextInput(props: TextInputProps) {
  const { components } = useSettingsKit();
  if (components.Input) {
    const CustomInput = components.Input;
    return <CustomInput {...props} />;
  }

  const { className = '', ...rest } = props;
  return <input className={`sk-input ${className}`.trim()} {...rest} />;
}

export interface ToggleSwitchProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  ariaLabel: string;
  disabled?: boolean;
}

export function ToggleSwitch(props: ToggleSwitchProps) {
  const { components } = useSettingsKit();
  if (components.Switch) {
    const CustomSwitch = components.Switch;
    return <CustomSwitch {...props} />;
  }

  const { checked, onChange, ariaLabel, disabled = false } = props;
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="sk-switch"
    >
      <span aria-hidden="true" className="sk-switch-thumb" />
    </button>
  );
}

export interface SelectOption<T extends string = string> {
  value: T;
  label: string;
  icon?: ReactNode;
}

export interface InlineSelectProps<T extends string = string> {
  value: T;
  options: Array<SelectOption<T>>;
  onChange: (next: T) => void;
  ariaLabel: string;
  disabled?: boolean;
}

export function InlineSelect<T extends string>(props: InlineSelectProps<T>) {
  const { components } = useSettingsKit();
  if (components.Select) {
    return <>{components.Select(props)}</>;
  }

  const { value, options, onChange, ariaLabel, disabled = false } = props;
  const current = options.find((opt) => opt.value === value) ?? options[0];

  return (
    <Select.Root
      value={value}
      disabled={disabled}
      onValueChange={(next) => {
        if (typeof next === 'string' && options.some((opt) => opt.value === next)) {
          onChange(next as T);
        }
      }}
    >
      <Select.Trigger aria-label={ariaLabel} className="sk-select-trigger">
        {current?.icon ? <span className="sk-select-icon">{current.icon}</span> : null}
        <span className="sk-select-value">{current?.label ?? value}</span>
        <span className="sk-select-icon">
          <ChevronGrabberIcon />
        </span>
      </Select.Trigger>
      <Select.Portal>
        <Select.Positioner alignItemWithTrigger={false} sideOffset={6} align="end" className="sk-positioner">
          <Select.Popup className="sk-popup">
            <Select.List className="sk-popup-list">
              {options.map((opt) => (
                <Select.Item key={opt.value} value={opt.value} className="sk-popup-item">
                  <span className="sk-popup-item-lead">
                    {opt.icon ? <span className="sk-popup-item-icon">{opt.icon}</span> : null}
                    <Select.ItemText>{opt.label}</Select.ItemText>
                  </span>
                  <Select.ItemIndicator className="sk-popup-item-check">
                    <CheckIcon />
                  </Select.ItemIndicator>
                </Select.Item>
              ))}
            </Select.List>
          </Select.Popup>
        </Select.Positioner>
      </Select.Portal>
    </Select.Root>
  );
}

const THEME_OPTIONS: Array<SelectOption<ThemeMode>> = [
  { value: 'system', label: 'System', icon: <SystemIcon /> },
  { value: 'dark', label: 'Dark', icon: <MoonIcon /> },
  { value: 'light', label: 'Light', icon: <SunIcon /> },
];

export function ThemeSelect({
  value,
  onChange,
  disabled = false,
}: {
  value: ThemeMode;
  onChange: (next: ThemeMode) => void;
  disabled?: boolean;
}) {
  return (
    <InlineSelect
      value={value}
      options={THEME_OPTIONS}
      onChange={onChange}
      ariaLabel="Theme"
      disabled={disabled}
    />
  );
}

export interface SettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: ReactNode;
}

export function SettingsDialog(props: SettingsDialogProps) {
  const { components } = useSettingsKit();
  if (components.Dialog) {
    const CustomDialog = components.Dialog;
    return <CustomDialog {...props} />;
  }

  const { open, onOpenChange, title, description, children } = props;
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="sk-backdrop" />
        <Dialog.Popup className="sk-dialog">
          <div className="sk-dialog-header">
            <Dialog.Title className="sk-dialog-title">{title}</Dialog.Title>
            {description ? (
              <Dialog.Description className="sk-dialog-description">
                {description}
              </Dialog.Description>
            ) : null}
          </div>
          <div className="sk-dialog-body">{children}</div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: ButtonVariant;
  busy?: boolean;
  onConfirm: () => void | Promise<void>;
}

export function ConfirmDialog(props: ConfirmDialogProps) {
  const { components } = useSettingsKit();
  if (components.ConfirmDialog) {
    const CustomConfirmDialog = components.ConfirmDialog;
    return <CustomConfirmDialog {...props} />;
  }

  const {
    open,
    onOpenChange,
    title,
    description,
    confirmLabel = 'Confirm',
    cancelLabel = 'Cancel',
    variant = 'danger',
    busy = false,
    onConfirm,
  } = props;

  return (
    <SettingsDialog
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      description={description}
    >
      <div className="sk-dialog-actions">
        <Button disabled={busy} onClick={() => onOpenChange(false)}>
          {cancelLabel}
        </Button>
        <Button
          variant={variant}
          disabled={busy}
          onClick={() => void onConfirm()}
        >
          {confirmLabel}
        </Button>
      </div>
    </SettingsDialog>
  );
}

export type RowMenuItem =
  | {
      type?: 'item';
      id?: string;
      label: string;
      /** Outlined/line icon (14px) shown before the label. Every 3-dot overflow menu item should include one. */
      icon?: ReactNode;
      tone?: 'default' | 'danger';
      disabled?: boolean;
      onSelect: () => void;
    }
  | {
      type: 'separator';
      id?: string;
    };

export interface RowMenuProps {
  ariaLabel: string;
  items: RowMenuItem[];
  disabled?: boolean;
}

export function RowMenu(props: RowMenuProps) {
  const { components } = useSettingsKit();
  if (components.Menu) {
    const CustomMenu = components.Menu;
    return <CustomMenu {...props} />;
  }

  const { ariaLabel, items, disabled = false } = props;
  return (
    <Menu.Root>
      <Menu.Trigger aria-label={ariaLabel} disabled={disabled} className="sk-menu-trigger">
        <EllipsisIcon />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner sideOffset={6} align="end" className="sk-positioner">
          <Menu.Popup className="sk-popup sk-popup--menu">
            <div className="sk-popup-list">
              {items.map((item, idx) => {
                if (item.type === 'separator') {
                  return <div key={item.id ?? `sep-${idx}`} className="sk-popup-separator" />;
                }
                return (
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
                );
              })}
            </div>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}

export { Dialog, Menu, Select };
