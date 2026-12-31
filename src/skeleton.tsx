import { useEffect, useState, type ReactNode } from 'react';
import {
  Skeleton,
  SkeletonBox,
  SkeletonSuspense,
  SkulletProvider,
  useReveal,
  useSkullet,
  type SkeletonBoxProps,
  type SkeletonProps,
  type SkeletonSuspenseProps,
  type SkulletConfig,
} from 'skullet/react';
import { DEFAULT_SKELETON_HOLD_MS } from './provider.js';

export type SettingsSkeletonProps<T = unknown> = SkeletonProps<T>;

/**
 * Dynamic shape-matched skeleton powered by `skullet` with a 150ms flash-prevention hold
 * (when `hold` is not overridden by an ancestor `<SkulletProvider>` or `<SettingsKitProvider>`).
 *
 * Supports both:
 * - Data mode: `<SettingsSkeleton id="devices" data={devices} sample={[SAMPLE]} label="Loading devices">{(rows) => ...}</SettingsSkeleton>`
 * - Boolean mode: `<SettingsSkeleton id="devices" loading={isLoading} label="Loading devices">{rows}</SettingsSkeleton>`
 */
export function SettingsSkeleton<T = unknown>(props: SettingsSkeletonProps<T>) {
  const existingReveal = useReveal();
  const [pastHold, setPastHold] = useState(() => existingReveal !== undefined);

  const isLoading =
    Boolean(props.loading) ||
    (typeof props.children === 'function' &&
      props.data == null &&
      !props.error &&
      !props.empty);

  useEffect(() => {
    if (existingReveal !== undefined) {
      setPastHold(true);
      return;
    }
    if (!isLoading) {
      setPastHold(false);
      return;
    }
    // Avoid skeleton flash for fast (<150ms) loads when no SkulletProvider configures `hold`.
    const timer = window.setTimeout(() => {
      setPastHold(true);
    }, DEFAULT_SKELETON_HOLD_MS);
    return () => window.clearTimeout(timer);
  }, [existingReveal, isLoading]);

  const effectiveProps =
    props.label === undefined ? { ...props, label: 'Loading…' } : props;

  if (existingReveal === undefined && isLoading && !pastHold) {
    return (
      <div
        className={effectiveProps.className}
        style={effectiveProps.style}
        aria-busy="true"
      >
        <span className="sk-sr-only">{effectiveProps.label}</span>
      </div>
    );
  }

  return <Skeleton {...(effectiveProps as SkeletonProps<T>)} />;
}

export {
  SkeletonBox,
  SkeletonSuspense,
  SkulletProvider,
  useReveal,
  useSkullet,
  type SkeletonBoxProps,
  type SkeletonSuspenseProps,
  type SkulletConfig,
};
