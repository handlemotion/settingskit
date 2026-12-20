import type { CSSProperties } from 'react';
import { Toaster, toast, type ToasterProps } from 'sonner';
import { AlertTriangleIcon, CircleCheckIcon } from './icons.js';
import {
  useSettingsKit,
  type SettingsKitToastAdapter,
  type ToastOptions,
} from './provider.js';

export type { SettingsKitToastAdapter, ToastOptions };

type ToastTone = 'success' | 'error';

function SettingsToast({
  toastId,
  tone,
  title,
  description,
  action,
}: {
  toastId: string | number;
  tone: ToastTone;
  title: string;
  description?: string;
  action?: ToastOptions['action'];
}) {
  const isError = tone === 'error';

  return (
    <div role={isError ? 'alert' : 'status'} className="sk-toast">
      <div className="sk-toast-lead">
        <span
          className={`sk-toast-icon ${isError ? 'sk-toast-icon--error' : 'sk-toast-icon--success'}`}
        >
          {isError ? <AlertTriangleIcon size={20} /> : <CircleCheckIcon size={20} />}
        </span>
        <div className="sk-toast-copy">
          <div className="sk-toast-title">{title}</div>
          {description ? <div className="sk-toast-description">{description}</div> : null}
        </div>
      </div>

      {action ? (
        <button
          type="button"
          onClick={() => {
            action.onClick?.();
            toast.dismiss(toastId);
          }}
          className={`sk-toast-action ${
            isError ? 'sk-toast-action--error' : 'sk-toast-action--success'
          }`}
        >
          {action.label}
        </button>
      ) : null}
    </div>
  );
}

export function SettingsToaster(props: ToasterProps) {
  const { hasCustomToast } = useSettingsKit();
  if (hasCustomToast) {
    return null;
  }

  const { toastOptions, style, ...rest } = props;
  return (
    <Toaster
      position="bottom-center"
      gap={8}
      offset={24}
      toastOptions={{
        ...toastOptions,
        style: { width: '100%', ...toastOptions?.style },
      }}
      style={
        {
          '--width': 'min(420px, calc(100vw - 32px))',
          ...style,
        } as CSSProperties
      }
      {...rest}
    />
  );
}

export const notify: SettingsKitToastAdapter = {
  success(title: string, options: ToastOptions = {}) {
    return toast.custom(
      (id) => (
        <SettingsToast
          toastId={id}
          tone="success"
          title={title}
          description={options.description}
          action={options.action}
        />
      ),
      { id: options.id, duration: options.duration ?? 3500 },
    );
  },
  error(title: string, options: ToastOptions = {}) {
    return toast.custom(
      (id) => (
        <SettingsToast
          toastId={id}
          tone="error"
          title={title}
          description={options.description}
          action={options.action}
        />
      ),
      { id: options.id, duration: options.duration ?? 5000 },
    );
  },
  dismiss(id?: string | number) {
    toast.dismiss(id);
  },
};

/**
 * Returns the host app's wired toast adapter from `<SettingsKitProvider toast={...}>`,
 * falling back to SettingsKit's built-in `notify` when none is wired.
 */
export function useSettingsNotify(): SettingsKitToastAdapter {
  const { toast: customToast } = useSettingsKit();
  return customToast ?? notify;
}
