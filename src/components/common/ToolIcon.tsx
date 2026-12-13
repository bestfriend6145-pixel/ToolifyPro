import {
  Activity,
  AlignLeft,
  ArrowLeftRight,
  Binary,
  Braces,
  Calculator,
  Calendar,
  CaseSensitive,
  Code2,
  Dices,
  Eraser,
  FileCode2,
  FileImage,
  Files,
  FileText,
  FileUp,
  Hash,
  Image,
  ImagePlus,
  KeyRound,
  Link2,
  Maximize2,
  Minimize2,
  Percent,
  QrCode,
  Scissors,
  Tag,
  Type,
  Wrench,
} from 'lucide-react';

const ICON_MAP = {
  Activity,
  AlignLeft,
  ArrowLeftRight,
  Binary,
  Braces,
  Calculator,
  Calendar,
  CaseSensitive,
  Code2,
  Dices,
  Eraser,
  FileCode2,
  FileImage,
  Files,
  FileText,
  FileUp,
  Hash,
  Image,
  ImagePlus,
  KeyRound,
  Link2,
  Maximize2,
  Minimize2,
  Percent,
  QrCode,
  Scissors,
  Tag,
  Type,
  Wrench,
} as const;

export type ToolIconName = keyof typeof ICON_MAP;

interface ToolIconProps {
  name: string;
  className?: string;
}

export function ToolIcon({ name, className = 'h-5 w-5' }: ToolIconProps) {
  const IconComponent = ICON_MAP[name as ToolIconName] || Wrench;
  return <IconComponent className={className} aria-hidden="true" />;
}
