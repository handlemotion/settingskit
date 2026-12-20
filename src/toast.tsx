import { Toaster, toast, type ToasterProps } from 'sonner';
import { AlertTriangleIcon, CircleCheckIcon } from './icons.js';

type ToastTone = 'success' | 'error';

export interface ToastOptions {
  description?: string;
  action?: {
    label: string;
    onClick?: () => void;
  };
  id?: string | number;
  duration?: number;
}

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
  return (
    <Toaster
      position="bottom-center"
      gap={8}
      toastOptions={{
        unstyled: true,
        style: { width: 'min(360px, calc(100vw - 32px))' },
      }}
      {...props}
    />
  );
}

export const notify = {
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
};
