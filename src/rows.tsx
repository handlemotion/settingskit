import { useEffect, useState, type InputHTMLAttributes, type ReactNode } from 'react';
import { ChevronRightIcon, ExternalLinkIcon } from './icons.js';
import {
  Button,
  IconBadge,
  InlineSelect,
  RowMenu,
  ServiceFavicon,
  StatusDot,
  TextInput,
  ThemeSelect,
  ToggleSwitch,
  type ButtonVariant,
  type RowMenuItem,
  type SelectOption,
  type StatusTone,
} from './primitives.js';
import type { ThemeMode } from './theme.js';

export function SettingsRow({
  label,
  description,
  error,
  icon,
  status,
  statusLabel,
  size = 'default',
  trailing,
  className = '',
}: {
  label: string;
  description?: string;
  error?: string | null;
  icon?: ReactNode;
  status?: StatusTone;
  statusLabel?: string;
  size?: 'default' | 'rich' | 'profile';
  trailing?: ReactNode;
  className?: string;
}) {
  const sizeClass =
    size === 'profile' ? 'sk-row--profile' : size === 'rich' ? 'sk-row--rich' : '';
  const subtitle = error || description;

  return (
    <div className={`sk-row ${sizeClass} ${className}`.trim()}>
      <div className="sk-row-lead">
        {icon ? <IconBadge>{icon}</IconBadge> : null}
        <div className="sk-row-copy">
          <div className="sk-row-title-line">
            <span className="sk-row-label">{label}</span>
            {status ? <StatusDot tone={status} title={statusLabel} /> : null}
          </div>
          {subtitle ? (
            <span
              title={subtitle}
              className={`sk-row-description ${error ? 'sk-row-description--error' : ''}`.trim()}
            >
              {subtitle}
            </span>
          ) : null}
        </div>
      </div>
      {trailing ? <div className="sk-row-trailing">{trailing}</div> : null}
    </div>
  );
}

export function ToggleRow({
  label,
  description,
  icon,
  checked,
  onChange,
  disabled = false,
  ariaLabel,
}: {
  label: string;
  description?: string;
  icon?: ReactNode;
  checked: boolean;
  onChange: (next: boolean) => void;
  disabled?: boolean;
  ariaLabel?: string;
}) {
  return (
    <SettingsRow
      label={label}
      description={description}
      icon={icon}
      size={icon ? 'rich' : 'default'}
      trailing={
        <ToggleSwitch
          checked={checked}
          onChange={onChange}
          disabled={disabled}
          ariaLabel={ariaLabel ?? label}
        />
      }
    />
  );
}

export function SelectRow<T extends string>({
  label,
  description,
  icon,
  value,
  options,
  onChange,
  disabled = false,
  ariaLabel,
}: {
  label: string;
  description?: string;
  icon?: ReactNode;
  value: T;
  options: Array<SelectOption<T>>;
  onChange: (next: T) => void;
  disabled?: boolean;
  ariaLabel?: string;
}) {
  return (
    <SettingsRow
      label={label}
      description={description}
      icon={icon}
      size={icon ? 'rich' : 'default'}
      trailing={
        <InlineSelect
          value={value}
          options={options}
          onChange={onChange}
          disabled={disabled}
          ariaLabel={ariaLabel ?? label}
        />
      }
    />
  );
}

export function ThemeRow({
  label = 'Theme',
  description,
  value,
  onChange,
  disabled = false,
}: {
  label?: string;
  description?: string;
  value: ThemeMode;
  onChange: (next: ThemeMode) => void;
  disabled?: boolean;
}) {
  return (
    <SettingsRow
      label={label}
      description={description}
      trailing={<ThemeSelect value={value} onChange={onChange} disabled={disabled} />}
    />
  );
}

export function ValueRow({
  label,
  value,
  placeholder = 'Not set',
  actionLabel = 'Edit',
  actionAriaLabel,
  onEdit,
  disabled = false,
  trailing,
}: {
  label: string;
  value?: string | null;
  placeholder?: string;
  actionLabel?: string;
  actionAriaLabel?: string;
  onEdit?: () => void;
  disabled?: boolean;
  trailing?: ReactNode;
}) {
  const hasValue = Boolean(value && value.trim().length > 0);

  return (
    <div className="sk-row">
      <div className="sk-row-value-pair">
        <span className="sk-row-label" style={{ flexShrink: 0 }}>
          {label}
        </span>
        <span className={`sk-row-value ${hasValue ? '' : 'sk-row-value--empty'}`.trim()}>
          {hasValue ? value : placeholder}
        </span>
      </div>
      {trailing ? (
        <div className="sk-row-trailing">{trailing}</div>
      ) : onEdit ? (
        <div className="sk-row-trailing">
          <Button
            aria-label={actionAriaLabel ?? `${actionLabel} ${label.toLowerCase()}`}
            disabled={disabled}
            onClick={onEdit}
          >
            {actionLabel}
          </Button>
        </div>
      ) : null}
    </div>
  );
}

export function ActionRow({
  label,
  description,
  error,
  icon,
  faviconUrl,
  faviconFallback,
  status,
  statusLabel,
  actionLabel,
  actionVariant = 'default',
  actionDisabled = false,
  onAction,
  menuItems,
  menuAriaLabel,
  trailing,
}: {
  label: string;
  description?: string;
  error?: string | null;
  icon?: ReactNode;
  faviconUrl?: string;
  faviconFallback?: ReactNode;
  status?: StatusTone;
  statusLabel?: string;
  actionLabel?: string;
  actionVariant?: ButtonVariant;
  actionDisabled?: boolean;
  onAction?: () => void;
  menuItems?: RowMenuItem[];
  menuAriaLabel?: string;
  trailing?: ReactNode;
}) {
  const resolvedIcon = faviconUrl ? (
    <ServiceFavicon url={faviconUrl} fallback={faviconFallback ?? icon} />
  ) : (
    icon
  );

  const resolvedTrailing = trailing ?? (
    <>
      {actionLabel && onAction ? (
        <Button variant={actionVariant} disabled={actionDisabled} onClick={onAction}>
          {actionLabel}
        </Button>
      ) : null}
      {menuItems && menuItems.length > 0 ? (
        <RowMenu ariaLabel={menuAriaLabel ?? `Options for ${label}`} items={menuItems} />
      ) : null}
    </>
  );

  return (
    <SettingsRow
      label={label}
      description={description}
      error={error}
      icon={resolvedIcon}
      status={status}
      statusLabel={statusLabel}
      size="rich"
      trailing={resolvedTrailing}
    />
  );
}

function initialsFrom(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  const first = parts[0]?.[0] ?? '';
  const second = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? '') : '';
  return (first + second).toUpperCase();
}

export function ProfileRow({
  name,
  subtitle,
  avatar,
  avatarUrl,
  initials,
  size = 'default',
  avatarShape = 'circle',
  onAvatarClick,
  avatarAriaLabel,
  status,
  statusLabel,
  badge,
  actionLabel,
  actionVariant = 'danger',
  actionDisabled = false,
  onAction,
  menuItems,
  menuAriaLabel,
  trailing,
}: {
  name: string;
  subtitle?: string;
  avatar?: ReactNode;
  avatarUrl?: string;
  initials?: string;
  /** 'default' shows a prominent 48px profile picture on the left; 'compact' uses 40px for member lists. */
  size?: 'default' | 'compact';
  /** 'circle' for people, 'rounded' for organizations or workspaces. */
  avatarShape?: 'circle' | 'rounded';
  /** When set, clicking the profile picture triggers this handler (e.g., to change or upload a photo). */
  onAvatarClick?: () => void;
  avatarAriaLabel?: string;
  status?: StatusTone;
  statusLabel?: string;
  badge?: ReactNode;
  actionLabel?: string;
  actionVariant?: ButtonVariant;
  actionDisabled?: boolean;
  onAction?: () => void;
  menuItems?: RowMenuItem[];
  menuAriaLabel?: string;
  trailing?: ReactNode;
}) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [avatarUrl]);

  const avatarClass = [
    'sk-avatar',
    size === 'compact' ? 'sk-avatar--compact' : '',
    avatarShape === 'rounded' ? 'sk-avatar--rounded' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const showImg = Boolean(avatarUrl && !imgFailed);
  const avatarGraphic = avatar ?? (
    <span className={avatarClass} aria-hidden="true">
      {showImg ? (
        <img src={avatarUrl} alt="" onError={() => setImgFailed(true)} />
      ) : (
        (initials ?? initialsFrom(name))
      )}
    </span>
  );

  const resolvedTrailing = trailing ?? (
    <>
      {actionLabel && onAction ? (
        <Button variant={actionVariant} disabled={actionDisabled} onClick={onAction}>
          {actionLabel}
        </Button>
      ) : null}
      {menuItems && menuItems.length > 0 ? (
        <RowMenu ariaLabel={menuAriaLabel ?? `Options for ${name}`} items={menuItems} />
      ) : null}
    </>
  );

  const rowClass =
    size === 'compact' ? 'sk-row sk-row--profile-compact' : 'sk-row sk-row--profile';

  return (
    <div className={rowClass}>
      <div className="sk-row-lead">
        {onAvatarClick ? (
          <button
            type="button"
            className={`sk-avatar-btn ${avatarShape === 'rounded' ? 'sk-avatar-btn--rounded' : ''}`.trim()}
            aria-label={avatarAriaLabel ?? `Change photo for ${name}`}
            onClick={onAvatarClick}
          >
            {avatarGraphic}
          </button>
        ) : (
          avatarGraphic
        )}
        <div className="sk-row-copy">
          <div className="sk-row-title-line">
            <span className="sk-row-label">{name}</span>
            {status ? <StatusDot tone={status} title={statusLabel} /> : null}
            {badge ? <span className="sk-row-badge">{badge}</span> : null}
          </div>
          {subtitle ? <span className="sk-row-description">{subtitle}</span> : null}
        </div>
      </div>
      {resolvedTrailing ? <div className="sk-row-trailing">{resolvedTrailing}</div> : null}
    </div>
  );
}

export function LinkRow({
  label,
  description,
  value,
  icon,
  href,
  external = false,
  onClick,
}: {
  label: string;
  description?: string;
  value?: string;
  icon?: ReactNode;
  href?: string;
  external?: boolean;
  onClick?: () => void;
}) {
  const content = (
    <>
      <div className="sk-row-lead">
        {icon ? <IconBadge>{icon}</IconBadge> : null}
        <div className="sk-row-copy">
          <span className="sk-row-label">{label}</span>
          {description ? <span className="sk-row-description">{description}</span> : null}
        </div>
      </div>
      <div className="sk-row-trailing">
        {value ? <span className="sk-row-value">{value}</span> : null}
        <span className="sk-row-chevron" aria-hidden="true">
          {external ? <ExternalLinkIcon /> : <ChevronRightIcon />}
        </span>
      </div>
    </>
  );

  const rowClass = `sk-row ${icon ? 'sk-row--rich' : ''} sk-row--interactive`.trim();

  if (href) {
    return (
      <a
        href={href}
        target={external ? '_blank' : undefined}
        rel={external ? 'noreferrer noopener' : undefined}
        onClick={onClick}
        className={rowClass}
      >
        {content}
      </a>
    );
  }

  return (
    <button type="button" onClick={onClick} className={rowClass}>
      {content}
    </button>
  );
}

export function InputRow({
  label,
  description,
  icon,
  value,
  onChange,
  placeholder,
  type = 'text',
  disabled = false,
  inputProps,
}: {
  label: string;
  description?: string;
  icon?: ReactNode;
  value: string;
  onChange: (next: string) => void;
  placeholder?: string;
  type?: InputHTMLAttributes<HTMLInputElement>['type'];
  disabled?: boolean;
  inputProps?: Omit<
    InputHTMLAttributes<HTMLInputElement>,
    'value' | 'onChange' | 'placeholder' | 'type' | 'disabled'
  >;
}) {
  return (
    <SettingsRow
      label={label}
      description={description}
      icon={icon}
      size={icon ? 'rich' : 'default'}
      trailing={
        <TextInput
          type={type}
          value={value}
          placeholder={placeholder}
          disabled={disabled}
          aria-label={label}
          onChange={(e) => onChange(e.target.value)}
          className="sk-input--inline"
          {...inputProps}
        />
      }
    />
  );
}
