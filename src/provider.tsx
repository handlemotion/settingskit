import { createContext, useContext, useMemo, type ComponentType, type ReactNode } from 'react';
import { SkulletProvider, type SkulletConfig } from 'skullet/react';
import type {
  ButtonProps,
  ConfirmDialogProps,
  InlineSelectProps,
  RowMenuProps,
  SettingsDialogProps,
  TextInputProps,
  ToggleSwitchProps,
} from './primitives.js';

export const DEFAULT_SKELETON_HOLD_MS = 150;

export interface ToastOptions {
  description?: string;
  action?: {
    label: string;
    onClick?: () => void;
  };
  id?: string | number;
  duration?: number;
}

export interface ToastPromptOptions {
  id?: string | number;
  primary: {
    label: string;
    onClick: () => void;
    disabled?: boolean;
  };
  secondary?: {
    label: string;
    onClick: () => void;
    disabled?: boolean;
  };
}

export interface SettingsKitToastAdapter {
  success: (title: string, options?: ToastOptions) => string | number | void;
  error: (title: string, options?: ToastOptions) => string | number | void;
  prompt?: (title: string, options: ToastPromptOptions) => string | number | void;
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
  skullet?: SkulletConfig;
}

const DEFAULT_CONTEXT: SettingsKitContextValue = {
  components: {},
  toast: undefined,
  hasCustomToast: false,
  skullet: undefined,
};

const SettingsKitContext = createContext<SettingsKitContextValue>(DEFAULT_CONTEXT);

export interface SettingsKitProviderProps {
  /** Override any subset of interactive UI primitives with your app's own components. */
  components?: SettingsKitComponents;
  /** Route SettingsKit toast notifications through your app's own toast system. */
  toast?: SettingsKitToastAdapter;
  /** Override default skullet skeleton configuration (defaults to `{ reveal: { hold: 150 } }`). */
  skullet?: SkulletConfig;
  children: ReactNode;
}

const DEFAULT_SKULLET_REVEAL = { hold: DEFAULT_SKELETON_HOLD_MS };

export function SettingsKitProvider({
  components,
  toast,
  skullet,
  children,
}: SettingsKitProviderProps) {
  const parent = useContext(SettingsKitContext);

  const mergedSkullet = useMemo<SkulletConfig>(
    () => ({
      reveal: DEFAULT_SKULLET_REVEAL,
      ...parent.skullet,
      ...skullet,
    }),
    [parent.skullet, skullet],
  );

  const value = useMemo<SettingsKitContextValue>(
    () => ({
      components: {
        ...parent.components,
        ...components,
      },
      toast: toast ?? parent.toast,
      hasCustomToast: Boolean(toast ?? parent.toast),
      skullet: mergedSkullet,
    }),
    [parent.components, parent.toast, components, toast, mergedSkullet],
  );

  return (
    <SettingsKitContext.Provider value={value}>
      <SkulletProvider {...mergedSkullet}>{children}</SkulletProvider>
    </SettingsKitContext.Provider>
  );
}

export function useSettingsKit(): SettingsKitContextValue {
  return useContext(SettingsKitContext);
}
