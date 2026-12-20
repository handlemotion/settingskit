import { createContext, useContext, useMemo, type ComponentType, type ReactNode } from 'react';
import type {
  ButtonProps,
  ConfirmDialogProps,
  InlineSelectProps,
  RowMenuProps,
  SettingsDialogProps,
  TextInputProps,
  ToggleSwitchProps,
} from './primitives.js';

export interface ToastOptions {
  description?: string;
  action?: {
    label: string;
    onClick?: () => void;
  };
  id?: string | number;
  duration?: number;
}

export interface SettingsKitToastAdapter {
  success: (title: string, options?: ToastOptions) => string | number | void;
  error: (title: string, options?: ToastOptions) => string | number | void;
  dismiss?: (id?: string | number) => void;
}

export type InlineSelectComponent = <T extends string = string>(
  props: InlineSelectProps<T>,
) => ReactNode;

export interface SettingsKitComponents {
  Button?: ComponentType<ButtonProps>;
  Switch?: ComponentType<ToggleSwitchProps>;
  Input?: ComponentType<TextInputProps>;
  Select?: InlineSelectComponent;
  Menu?: ComponentType<RowMenuProps>;
  Dialog?: ComponentType<SettingsDialogProps>;
  ConfirmDialog?: ComponentType<ConfirmDialogProps>;
}

export interface SettingsKitContextValue {
  components: SettingsKitComponents;
  toast?: SettingsKitToastAdapter;
  hasCustomToast: boolean;
}

const DEFAULT_CONTEXT: SettingsKitContextValue = {
  components: {},
  toast: undefined,
  hasCustomToast: false,
};

const SettingsKitContext = createContext<SettingsKitContextValue>(DEFAULT_CONTEXT);

export interface SettingsKitProviderProps {
  /** Override any subset of interactive UI primitives with your app's own components. */
  components?: SettingsKitComponents;
  /** Route SettingsKit toast notifications through your app's own toast system. */
  toast?: SettingsKitToastAdapter;
  children: ReactNode;
}

export function SettingsKitProvider({
  components,
  toast,
  children,
}: SettingsKitProviderProps) {
  const parent = useContext(SettingsKitContext);

  const value = useMemo<SettingsKitContextValue>(
    () => ({
      components: {
        ...parent.components,
        ...components,
      },
      toast: toast ?? parent.toast,
      hasCustomToast: Boolean(toast ?? parent.toast),
    }),
    [parent.components, parent.toast, components, toast],
  );

  return (
    <SettingsKitContext.Provider value={value}>
      {children}
    </SettingsKitContext.Provider>
  );
}

export function useSettingsKit(): SettingsKitContextValue {
  return useContext(SettingsKitContext);
}
