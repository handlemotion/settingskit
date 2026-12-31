import { useEffect, useId, useRef } from 'react';
import { toast } from 'sonner';
import { Button } from './primitives.js';
import { useSettingsKit } from './provider.js';

export interface SaveBarProps {
  dirty: boolean;
  message?: string;
  saveLabel?: string;
  discardLabel?: string;
  saving?: boolean;
  onSave: () => void;
  onDiscard: () => void;
  /** Render inline inside a custom toast container instead of fixed bottom-right. */
  inline?: boolean;
  className?: string;
}

/**
 * Floating bottom-right dirty-state Save/Discard bar.
 * Use directly when rendering declaratively, or via `usePendingChanges()`.
 */
export function SaveBar({
  dirty,
  message = 'You have unsaved changes',
  saveLabel = 'Save',
  discardLabel = 'Discard',
  saving = false,
  onSave,
  onDiscard,
  inline = false,
  className = '',
}: SaveBarProps) {
  if (!dirty) return null;

  return (
    <div
      role="region"
      aria-label="Unsaved changes"
      className={`sk-save-bar ${inline ? 'sk-save-bar--inline' : ''} ${className}`.trim()}
    >
      <span className="sk-save-bar-message">{saving ? 'Saving…' : message}</span>
      <div className="sk-save-bar-actions">
        <Button type="button" disabled={saving} onClick={onDiscard}>
          {discardLabel}
        </Button>
        <Button type="button" variant="primary" disabled={saving} onClick={onSave}>
          {saving ? 'Saving…' : saveLabel}
        </Button>
      </div>
    </div>
  );
}

export interface UsePendingChangesOptions {
  dirty: boolean;
  /** Names what changed when a page has more than one form (e.g. "Workspace name changed"). */
  message?: string;
  saveLabel?: string;
  discardLabel?: string;
  saving?: boolean;
  onSave: () => void;
  onDiscard: () => void;
}

/**
 * Manages the bottom-right dirty-state Save/Discard toast prompt.
 *
 * When the host app wires `toast.prompt` in `<SettingsKitProvider>`, delegates straight
 * to the host's prompt toast (matching Wok's `useSettingsPendingChanges`). Otherwise
 * mounts a persistent bottom-right SettingsKit toast via `sonner` automatically.
 */
export function usePendingChanges({
  dirty,
  message = 'You have unsaved changes',
  saveLabel = 'Save',
  discardLabel = 'Discard',
  saving = false,
  onSave,
  onDiscard,
}: UsePendingChangesOptions) {
  const id = `settings-pending-${useId()}`;
  const { toast: customToast } = useSettingsKit();
  const handlers = useRef({ onSave, onDiscard, saving });

  useEffect(() => {
    handlers.current = { onSave, onDiscard, saving };
  });

  useEffect(() => {
    if (!dirty) {
      if (customToast?.dismiss) {
        customToast.dismiss(id);
      } else {
        toast.dismiss(id);
      }
      return;
    }

    if (customToast?.prompt) {
      customToast.prompt(saving ? 'Saving…' : message, {
        id,
        primary: {
          label: saving ? 'Saving…' : saveLabel,
          disabled: saving,
          onClick: () => {
            if (!handlers.current.saving) handlers.current.onSave();
          },
        },
        secondary: {
          label: discardLabel,
          disabled: saving,
          onClick: () => {
            if (!handlers.current.saving) handlers.current.onDiscard();
          },
        },
      });
      return;
    }

    toast.custom(
      () => (
        <SaveBar
          inline
          dirty
          message={message}
          saveLabel={saveLabel}
          discardLabel={discardLabel}
          saving={saving}
          onSave={() => {
            if (!handlers.current.saving) handlers.current.onSave();
          }}
          onDiscard={() => {
            if (!handlers.current.saving) handlers.current.onDiscard();
          }}
        />
      ),
      {
        id,
        duration: Infinity,
        position: 'bottom-right',
        unstyled: true,
        style: { width: 'auto', display: 'flex', justifyContent: 'flex-end' },
      },
    );
  }, [customToast, dirty, discardLabel, id, message, saveLabel, saving]);

  useEffect(() => {
    return () => {
      if (customToast?.dismiss) {
        customToast.dismiss(id);
      } else {
        toast.dismiss(id);
      }
    };
  }, [customToast, id]);

  return {
    id,
    saveBarProps: {
      dirty,
      message,
      saveLabel,
      discardLabel,
      saving,
      onSave,
      onDiscard,
    } satisfies SaveBarProps,
  };
}
