import {
  Camera,
  Check,
  ChevronRight,
  ChevronsUpDown,
  CircleCheck,
  Ellipsis,
  ExternalLink,
  Info,
  Moon,
  Monitor,
  Plug,
  Plus,
  Sun,
  TriangleAlert,
  type LucideProps,
} from 'lucide-react';

type IconProps = LucideProps & { size?: number };

export function ChevronGrabberIcon({ size = 14, strokeWidth = 1.75, ...props }: IconProps) {
  return <ChevronsUpDown size={size} strokeWidth={strokeWidth} aria-hidden="true" {...props} />;
}

export function CheckIcon({ size = 14, strokeWidth = 1.9, ...props }: IconProps) {
  return <Check size={size} strokeWidth={strokeWidth} aria-hidden="true" {...props} />;
}

export function EllipsisIcon({ size = 16, strokeWidth = 1.75, ...props }: IconProps) {
  return <Ellipsis size={size} strokeWidth={strokeWidth} aria-hidden="true" {...props} />;
}

export function SystemIcon({ size = 14, strokeWidth = 1.75, ...props }: IconProps) {
  return <Monitor size={size} strokeWidth={strokeWidth} aria-hidden="true" {...props} />;
}

export function MoonIcon({ size = 14, strokeWidth = 1.75, ...props }: IconProps) {
  return <Moon size={size} strokeWidth={strokeWidth} aria-hidden="true" {...props} />;
}

export function SunIcon({ size = 14, strokeWidth = 1.75, ...props }: IconProps) {
  return <Sun size={size} strokeWidth={strokeWidth} aria-hidden="true" {...props} />;
}

export function PlugIcon({ size = 15, strokeWidth = 1.75, ...props }: IconProps) {
  return <Plug size={size} strokeWidth={strokeWidth} aria-hidden="true" {...props} />;
}

export function PlusIcon({ size = 16, strokeWidth = 1.75, ...props }: IconProps) {
  return <Plus size={size} strokeWidth={strokeWidth} aria-hidden="true" {...props} />;
}

export function InfoIcon({ size = 14, strokeWidth = 1.75, ...props }: IconProps) {
  return <Info size={size} strokeWidth={strokeWidth} aria-hidden="true" {...props} />;
}

export function CameraIcon({ size = 16, strokeWidth = 1.75, ...props }: IconProps) {
  return <Camera size={size} strokeWidth={strokeWidth} aria-hidden="true" {...props} />;
}

export function ChevronRightIcon({ size = 14, strokeWidth = 1.75, ...props }: IconProps) {
  return <ChevronRight size={size} strokeWidth={strokeWidth} aria-hidden="true" {...props} />;
}

export function ExternalLinkIcon({ size = 14, strokeWidth = 1.75, ...props }: IconProps) {
  return <ExternalLink size={size} strokeWidth={strokeWidth} aria-hidden="true" {...props} />;
}

export function CircleCheckIcon({ size = 20, strokeWidth = 1.75, ...props }: IconProps) {
  return <CircleCheck size={size} strokeWidth={strokeWidth} aria-hidden="true" {...props} />;
}

export function AlertTriangleIcon({ size = 20, strokeWidth = 1.75, ...props }: IconProps) {
  return <TriangleAlert size={size} strokeWidth={strokeWidth} aria-hidden="true" {...props} />;
}
