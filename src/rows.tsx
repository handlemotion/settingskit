import type { InputHTMLAttributes, ReactNode } from 'react';
import { UserAvatar, type UserAvatarShape } from './avatar.js';
import { CameraIcon, ChevronRightIcon, ExternalLinkIcon, PlusIcon } from './icons.js';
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

export function ProfileRow({
  name,
  subtitle,
  email,
  avatar,
  avatarUrl,
  src,
  initials,
  size = 'default',
  shape = 'circle',
  status,
  statusLabel,
  badge,
  onEditPhoto,
  editPhotoLabel = 'Edit profile photo',
  actionLabel,
  actionVariant = 'danger',
  actionDisabled = false,
  onAction,
  trailing,
}: {
  name: string;
  subtitle?: string;
  email?: string | null;
  avatar?: ReactNode;
  /** Alias for `src` (kept for backwards compatibility). */
  avatarUrl?: string | null;
  src?: string | null;
  initials?: string;
  /** `default` uses a `48px` avatar for top identity cards; `compact` uses `40px` for member lists. */
  size?: 'default' | 'compact';
  shape?: UserAvatarShape;
  status?: StatusTone;
  statusLabel?: string;
  badge?: ReactNode;
  /** When passed, clicking the avatar opens the photo editor flow with a hover camera overlay. */
  onEditPhoto?: () => void;
  editPhotoLabel?: string;
  actionLabel?: string;
  actionVariant?: ButtonVariant;
  actionDisabled?: boolean;
  onAction?: () => void;
  trailing?: ReactNode;
}) {
  const isCompact = size === 'compact';
  const resolvedSrc = src ?? avatarUrl ?? null;

  const avatarNode = avatar ?? (
    <UserAvatar
      src={resolvedSrc}
      name={name}
      email={email ?? subtitle}
      initials={initials}
      size={isCompact ? 'compact' : 'lg'}
      shape={shape}
    />
  );

  const leadGraphic = onEditPhoto ? (
    <button
      type="button"
      onClick={onEditPhoto}
      aria-label={editPhotoLabel}
      className={`sk-profile-avatar-btn ${
        shape === 'rounded' ? 'sk-profile-avatar-btn--rounded' : ''
      }`.trim()}
    >
      {avatarNode}
      <span aria-hidden="true" className="sk-profile-avatar-overlay">
        <CameraIcon size={16} />
      </span>
    </button>
  ) : (
    avatarNode
  );

  return (
    <div
      className={`sk-row sk-row--profile ${isCompact ? 'sk-row--profile-compact' : ''}`.trim()}
    >
      <div className="sk-row-lead">
        {leadGraphic}
        <div className="sk-row-copy">
          <div className="sk-row-title-line">
            <span className="sk-row-label sk-row-label--profile">{name}</span>
            {status ? <StatusDot tone={status} title={statusLabel} /> : null}
            {badge ? <span className="sk-row-badge">{badge}</span> : null}
          </div>
          {subtitle ? <span className="sk-row-description">{subtitle}</span> : null}
        </div>
      </div>
      {trailing ? (
        <div className="sk-row-trailing">{trailing}</div>
      ) : actionLabel && onAction ? (
        <div className="sk-row-trailing">
          <Button variant={actionVariant} disabled={actionDisabled} onClick={onAction}>
            {actionLabel}
          </Button>
        </div>
      ) : null}
    </div>
  );
}

/**
 * Dashed-badge collection add row placed at the bottom of an island (e.g. "Add a device").
 */
export function AddRow({
  label,
  icon,
  disabled = false,
  loading = false,
  ariaLabel,
  onClick,
  className = '',
}: {
  label: string;
  icon?: ReactNode;
  disabled?: boolean;
  loading?: boolean;
  ariaLabel?: string;
  onClick: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-label={ariaLabel}
      aria-busy={loading || undefined}
      disabled={disabled || loading}
      onClick={onClick}
      className={`sk-row sk-row--rich sk-row--interactive sk-row--add ${className}`.trim()}
    >
      <div className="sk-row-lead">
        <span aria-hidden="true" className="sk-icon-badge sk-icon-badge--dashed">
          {icon ?? <PlusIcon size={16} />}
        </span>
        <span className={`sk-row-label sk-row-add-label ${loading ? 'sk-row-add-label--loading' : ''}`.trim()}>
          {label}
        </span>
      </div>
    </button>
  );
}

export type MeterTone = 'default' | 'warn' | 'danger';

/**
 * Usage / quota bar row: label (+ optional muted hint) on the left, tabular-nums amount on
 * the right, and a rounded progress track underneath.
 */
export function MeterRow({
  label,
  value,
  max = 100,
  amount,
  hint,
  tone,
  warn = false,
  ariaLabel,
  className = '',
}: {
  label: string;
  value: number;
  max?: number;
  /** Right-aligned figure, e.g. `"8.4 of 10 GB"`. */
  amount?: ReactNode;
  /** Optional muted qualifier in parentheses after the label. */
  hint?: ReactNode;
  tone?: MeterTone;
  /** Shorthand for `tone="warn"` when nearing a limit. */
  warn?: boolean;
  ariaLabel?: string;
  className?: string;
}) {
  const safeMax = Math.max(max, 1);
  const clamped = Math.min(Math.max(value, 0), safeMax);
  const pct = (clamped / safeMax) * 100;
  const resolvedTone: MeterTone = tone ?? (warn ? 'warn' : 'default');

  return (
    <div
      role="meter"
      aria-label={ariaLabel ?? label}
      aria-valuemin={0}
      aria-valuemax={safeMax}
      aria-valuenow={clamped}
      className={`sk-meter-row ${className}`.trim()}
    >
      <div className="sk-meter-header">
        <span className="sk-meter-label">
          {label}
          {hint ? <span className="sk-meter-hint"> ({hint})</span> : null}
        </span>
        {amount ? <span className="sk-meter-amount">{amount}</span> : null}
      </div>
      <div className="sk-meter-track">
        <div
          className={`sk-meter-fill sk-meter-fill--${resolvedTone}`}
          style={{ width: `${pct}%` }}
        />
      </div>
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
