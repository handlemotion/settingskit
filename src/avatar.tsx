import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Button, SettingsDialog } from './primitives.js';

export type UserAvatarSize = 'xs' | 'sm' | 'md' | 'compact' | 'lg' | 'xl';
export type UserAvatarShape = 'circle' | 'rounded';

export const DEFAULT_AVATAR_ACCEPT = 'image/png,image/jpeg,image/webp,image/gif';
export const DEFAULT_AVATAR_MAX_BYTES = 10 * 1024 * 1024;
export const DEFAULT_AVATAR_SIZE_PX = 256;

export interface UserAvatarProps {
  src?: string | null;
  name?: string | null;
  email?: string | null;
  initials?: string;
  size?: UserAvatarSize;
  shape?: UserAvatarShape;
  ring?: boolean;
  className?: string;
}

function initialFromIdentity(
  name?: string | null,
  email?: string | null,
  initials?: string,
): string {
  if (initials && initials.trim().length > 0) {
    return initials.trim().slice(0, 2).toUpperCase();
  }
  const source = name?.trim() || email?.trim();
  if (!source) return '?';
  return source[0]!.toUpperCase();
}

/**
 * Canonical profile picture / initial avatar used in `PhotoRow`, `PhotoEditorDialog`,
 * `ProfileRow`, and `SettingsPageHeader`.
 *
 * Sizes:
 * - `xs` (24px) · compact badges
 * - `sm` (28px) · inline `PhotoRow` preview (Eevee default)
 * - `md` (34px) · matches `IconBadge`
 * - `compact` (40px) · member list `ProfileRow`
 * - `lg` (48px) · primary `ProfileRow` identity card
 * - `xl` (72px) · `PhotoEditorDialog` preview (Eevee dialog default)
 */
export function UserAvatar({
  src,
  name,
  email,
  initials,
  size = 'sm',
  shape = 'circle',
  ring = false,
  className = '',
}: UserAvatarProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const fallback = initialFromIdentity(name, email, initials);
  const hasImage = Boolean(src && src.trim().length > 0 && !failed);

  return (
    <span
      aria-hidden="true"
      className={`sk-avatar sk-avatar--${size} ${
        shape === 'rounded' ? 'sk-avatar--rounded' : ''
      } ${ring ? 'sk-avatar--ring' : ''} ${className}`.trim()}
    >
      {hasImage ? (
        <img
          src={src!}
          alt=""
          draggable={false}
          onError={() => setFailed(true)}
          className="sk-avatar-img"
        />
      ) : (
        <span>{fallback}</span>
      )}
    </span>
  );
}

export interface ProcessAvatarOptions {
  sizePx?: number;
  maxBytes?: number;
  mimeType?: string;
  quality?: number;
}

/**
 * Validates, center-crops to a square, and resizes an uploaded image file to a data URL.
 * Modeled directly on `handlemotion/eevee`'s `resizeAvatarFile`.
 */
export function processAvatarFile(
  file: File,
  {
    sizePx = DEFAULT_AVATAR_SIZE_PX,
    maxBytes = DEFAULT_AVATAR_MAX_BYTES,
    mimeType = 'image/webp',
    quality = 0.88,
  }: ProcessAvatarOptions = {},
): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Choose an image file (PNG, JPEG, or WebP).'));
      return;
    }
    if (file.size > maxBytes) {
      const mb = Math.round(maxBytes / (1024 * 1024));
      reject(new Error(`Choose an image smaller than ${mb} MB.`));
      return;
    }

    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = sizePx;
        canvas.height = sizePx;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Could not process image.'));
          return;
        }
        const side = Math.min(img.naturalWidth, img.naturalHeight);
        const sx = (img.naturalWidth - side) / 2;
        const sy = (img.naturalHeight - side) / 2;
        ctx.drawImage(img, sx, sy, side, side, 0, 0, sizePx, sizePx);
        const output =
          file.type === 'image/png'
            ? canvas.toDataURL('image/png')
            : canvas.toDataURL(mimeType, quality);
        resolve(output);
      } catch {
        reject(new Error('Could not process image.'));
      } finally {
        URL.revokeObjectURL(url);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not load image.'));
    };
    img.src = url;
  });
}

export interface PhotoEditorDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  src?: string | null;
  name?: string | null;
  email?: string | null;
  initials?: string;
  shape?: UserAvatarShape;
  title?: string;
  description?: string;
  accept?: string;
  maxBytes?: number;
  hint?: string;
  saving?: boolean;
  onProcessFile?: (file: File) => Promise<string>;
  onSave: (dataUrl: string | null, file: File | null) => void | Promise<void>;
  onRemove?: () => void | Promise<void>;
}

/**
 * Canonical profile photo editor dialog modeled directly on `handlemotion/eevee`.
 * Features a drag-and-drop dashed zone, large `72px` circular preview with ring,
 * Choose/Change photo action, inline validation alert, Remove (danger), Cancel, and Save.
 */
export function PhotoEditorDialog({
  open,
  onOpenChange,
  src = null,
  name,
  email,
  initials,
  shape = 'circle',
  title = 'Edit photo',
  description = 'Choose a photo for your account avatar.',
  accept = DEFAULT_AVATAR_ACCEPT,
  maxBytes = DEFAULT_AVATAR_MAX_BYTES,
  hint = 'PNG, JPEG, or WebP · Drop or browse',
  saving: controlledSaving,
  onProcessFile,
  onSave,
  onRemove,
}: PhotoEditorDialogProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState<string | null>(src ?? null);
  const [draftFile, setDraftFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState('');
  const [internalSaving, setInternalSaving] = useState(false);

  const isSaving = controlledSaving ?? internalSaving;
  const normalizedSrc = src ?? null;
  const hasChanges = draft !== normalizedSrc;

  useEffect(() => {
    if (open) {
      setDraft(normalizedSrc);
      setDraftFile(null);
      setDragging(false);
      setError('');
    }
  }, [open, normalizedSrc]);

  const handleFile = async (file: File | null | undefined) => {
    if (!file) return;
    setError('');
    try {
      const processed = onProcessFile
        ? await onProcessFile(file)
        : await processAvatarFile(file, { maxBytes });
      setDraft(processed);
      setDraftFile(file);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load image.');
    }
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (isSaving || !hasChanges) return;
    setError('');
    setInternalSaving(true);
    try {
      await onSave(draft, draftFile);
      onOpenChange(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update photo.');
    } finally {
      setInternalSaving(false);
    }
  };

  const handleRemove = async () => {
    if (isSaving) return;
    setError('');
    if (!normalizedSrc) {
      setDraft(null);
      setDraftFile(null);
      return;
    }
    setInternalSaving(true);
    try {
      if (onRemove) {
        await onRemove();
      } else {
        await onSave(null, null);
      }
      setDraft(null);
      setDraftFile(null);
      onOpenChange(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not remove photo.');
    } finally {
      setInternalSaving(false);
    }
  };

  return (
    <SettingsDialog
      open={open}
      onOpenChange={(next) => {
        if (!isSaving) onOpenChange(next);
      }}
      title={title}
      description={description}
    >
      <form onSubmit={(e) => void handleSave(e)} className="sk-photo-form">
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          className="sk-sr-only"
          tabIndex={-1}
          aria-label="Profile photo file"
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = '';
            void handleFile(file);
          }}
        />

        <div
          data-dragging={dragging || undefined}
          onDragOver={(e) => {
            e.preventDefault();
            if (!isSaving) setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            if (isSaving) return;
            const file = e.dataTransfer.files?.[0];
            void handleFile(file);
          }}
          className={`sk-photo-dropzone ${dragging ? 'sk-photo-dropzone--dragging' : ''}`.trim()}
        >
          <button
            type="button"
            tabIndex={-1}
            disabled={isSaving}
            onClick={() => inputRef.current?.click()}
            aria-label="Choose profile photo"
            className={`sk-photo-preview-btn ${
              shape === 'rounded' ? 'sk-photo-preview-btn--rounded' : ''
            }`.trim()}
          >
            <UserAvatar
              src={draft}
              name={name}
              email={email}
              initials={initials}
              size="xl"
              shape={shape}
              ring
            />
          </button>

          <div className="sk-photo-dropzone-actions">
            <Button
              type="button"
              autoFocus
              disabled={isSaving}
              onClick={() => inputRef.current?.click()}
            >
              {draft ? 'Change photo' : 'Choose photo'}
            </Button>
            <span className="sk-photo-hint">{hint}</span>
          </div>
        </div>

        {error ? (
          <div role="alert" className="sk-field-error">
            {error}
          </div>
        ) : null}

        <div className="sk-photo-footer">
          <div>
            {draft || normalizedSrc ? (
              <Button
                type="button"
                variant="danger"
                disabled={isSaving}
                onClick={() => void handleRemove()}
              >
                Remove
              </Button>
            ) : null}
          </div>
          <div className="sk-photo-footer-right">
            <Button
              type="button"
              disabled={isSaving}
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              disabled={isSaving || !hasChanges}
            >
              {isSaving ? 'Saving…' : 'Save'}
            </Button>
          </div>
        </div>
      </form>
    </SettingsDialog>
  );
}

export interface PhotoRowProps {
  label?: string;
  src?: string | null;
  name?: string | null;
  email?: string | null;
  initials?: string;
  shape?: UserAvatarShape;
  actionLabel?: string;
  actionAriaLabel?: string;
  disabled?: boolean;
  dialogTitle?: string;
  dialogDescription?: string;
  accept?: string;
  maxBytes?: number;
  hint?: string;
  saving?: boolean;
  onProcessFile?: (file: File) => Promise<string>;
  /** Called when Save is clicked in the built-in `PhotoEditorDialog`. */
  onSave?: (dataUrl: string | null, file: File | null) => void | Promise<void>;
  /** Called when Remove is clicked in the built-in `PhotoEditorDialog`. */
  onRemove?: () => void | Promise<void>;
  /** Optional override when the host manages the dialog open state externally. */
  onEdit?: () => void;
}

/**
 * Clean `Photo` row matching `handlemotion/eevee`: label on the left, `28px` `UserAvatar`
 * and `Edit` button on the right. Automatically opens `PhotoEditorDialog` when `onSave`
 * is provided and `onEdit` is omitted.
 */
export function PhotoRow({
  label = 'Photo',
  src = null,
  name,
  email,
  initials,
  shape = 'circle',
  actionLabel = 'Edit',
  actionAriaLabel,
  disabled = false,
  dialogTitle,
  dialogDescription,
  accept,
  maxBytes,
  hint,
  saving,
  onProcessFile,
  onSave,
  onRemove,
  onEdit,
}: PhotoRowProps) {
  const [open, setOpen] = useState(false);
  const canEdit = Boolean(onEdit || onSave);

  return (
    <>
      <div className="sk-row">
        <div className="sk-row-value-pair">
          <span className="sk-row-label" style={{ flexShrink: 0 }}>
            {label}
          </span>
          <UserAvatar
            src={src}
            name={name}
            email={email}
            initials={initials}
            size="sm"
            shape={shape}
          />
        </div>
        {canEdit ? (
          <div className="sk-row-trailing">
            <Button
              aria-label={actionAriaLabel ?? `${actionLabel} ${label.toLowerCase()}`}
              disabled={disabled}
              onClick={() => {
                if (onEdit) {
                  onEdit();
                } else {
                  setOpen(true);
                }
              }}
            >
              {actionLabel}
            </Button>
          </div>
        ) : null}
      </div>

      {onSave && !onEdit ? (
        <PhotoEditorDialog
          open={open}
          onOpenChange={setOpen}
          src={src}
          name={name}
          email={email}
          initials={initials}
          shape={shape}
          title={dialogTitle}
          description={dialogDescription}
          accept={accept}
          maxBytes={maxBytes}
          hint={hint}
          saving={saving}
          onProcessFile={onProcessFile}
          onSave={onSave}
          onRemove={onRemove}
        />
      ) : null}
    </>
  );
}

/** Alias for `PhotoRow` to ease migration from `SettingsAvatarRow`. */
export const AvatarRow = PhotoRow;
