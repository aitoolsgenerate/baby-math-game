import type { ShapeId } from '../types/game';
import { BLOCK_COLORS, SHAPE_LIST } from '../data/assets';
import {
  Apple,
  Hash,
  Plus,
  Minus,
  Shapes,
  ArrowUpDown,
  HelpCircle,
  LayoutGrid,
  Link2,
  Scale,
  PenTool,
  Trophy,
} from 'lucide-react';

interface ShapeGraphicProps {
  shape: ShapeId;
  size?: number;
  outlineOnly?: boolean;
  highlight?: boolean;
  className?: string;
}

export function ShapeGraphic({
  shape,
  size = 84,
  outlineOnly = false,
  highlight = false,
  className = '',
}: ShapeGraphicProps) {
  const meta = SHAPE_LIST.find((s) => s.id === shape) ?? SHAPE_LIST[0];
  const fill = outlineOnly ? (highlight ? '#FEF3C7' : '#F1F5F9') : meta.color;
  const stroke = outlineOnly ? (highlight ? '#F59E0B' : '#94A3B8') : meta.shadow;
  const strokeDash = outlineOnly ? '8 6' : undefined;
  const strokeWidth = outlineOnly ? 5 : 4;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className={`select-none ${className}`}
      aria-label={meta.nameEn}
    >
      {!outlineOnly && (
        <defs>
          <linearGradient id={`grad-${shape}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="white" stopOpacity="0.28" />
            <stop offset="55%" stopColor="white" stopOpacity="0" />
            <stop offset="100%" stopColor="black" stopOpacity="0.12" />
          </linearGradient>
        </defs>
      )}
      {shape === 'circle' && (
        <>
          <circle cx="50" cy="50" r="39" fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeDasharray={strokeDash} />
          {!outlineOnly && <circle cx="50" cy="50" r="37" fill={`url(#grad-${shape})`} />}
        </>
      )}
      {shape === 'square' && (
        <>
          <rect x="14" y="14" width="72" height="72" rx="12" fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeDasharray={strokeDash} />
          {!outlineOnly && <rect x="16" y="16" width="68" height="68" rx="10" fill={`url(#grad-${shape})`} />}
        </>
      )}
      {shape === 'triangle' && (
        <>
          <path d="M50 13 L89 83 Q91 88 85 88 L15 88 Q9 88 11 83 Z" fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeLinejoin="round" strokeDasharray={strokeDash} />
          {!outlineOnly && <path d="M50 15 L87 82 Q89 86 84 86 L16 86 Q11 86 13 82 Z" fill={`url(#grad-${shape})`} />}
        </>
      )}
      {shape === 'rectangle' && (
        <>
          <rect x="7" y="25" width="86" height="50" rx="10" fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeDasharray={strokeDash} />
          {!outlineOnly && <rect x="9" y="27" width="82" height="46" rx="8" fill={`url(#grad-${shape})`} />}
        </>
      )}
      {shape === 'star' && (
        <>
          <path d="M50 9 L61.5 33.5 L88.5 37 L69 55.8 L74 82.8 L50 69.5 L26 82.8 L31 55.8 L11.5 37 L38.5 33.5 Z" fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeLinejoin="round" strokeDasharray={strokeDash} />
          {!outlineOnly && <path d="M50 11 L61 34.5 L86.5 37.5 L68 55.5 L72.5 81 L50 68.5 L27.5 81 L32 55.5 L13.5 37.5 L39 34.5 Z" fill={`url(#grad-${shape})`} />}
        </>
      )}
      {shape === 'heart' && (
        <>
          <path d="M50 86 C48 84 12 61 12 34 C12 20 22 12 33 12 C41 12 47 17 50 23 C53 17 59 12 67 12 C78 12 88 20 88 34 C88 61 52 84 50 86 Z" fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeLinejoin="round" strokeDasharray={strokeDash} />
          {!outlineOnly && <path d="M50 83 C48 81 14 59 14 34 C14 21 23 14 33 14 C40 14 46 19 50 25 C54 19 60 14 67 14 C77 14 86 21 86 34 C86 59 52 81 50 83 Z" fill={`url(#grad-${shape})`} />}
        </>
      )}
      {shape === 'oval' && (
        <>
          <ellipse cx="50" cy="50" rx="41" ry="28" fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeDasharray={strokeDash} />
          {!outlineOnly && <ellipse cx="50" cy="50" rx="39" ry="26" fill={`url(#grad-${shape})`} />}
        </>
      )}
      {shape === 'diamond' && (
        <>
          <path d="M50 10 L86 50 L50 90 L14 50 Z" fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeLinejoin="round" strokeDasharray={strokeDash} />
          {!outlineOnly && <path d="M50 12 L84 50 L50 88 L16 50 Z" fill={`url(#grad-${shape})`} />}
        </>
      )}
      {/* Friendly smiling eyes on filled shapes */}
      {!outlineOnly && (
        <g opacity="0.88">
          <circle cx="40" cy="48" r="3.4" fill="#1E293B" />
          <circle cx="60" cy="48" r="3.4" fill="#1E293B" />
          <circle cx="38.8" cy="46.8" r="1.1" fill="#FFFFFF" />
          <circle cx="58.8" cy="46.8" r="1.1" fill="#FFFFFF" />
          <path d="M43 56 Q50 62 57 56" fill="none" stroke="#1E293B" strokeWidth="2.8" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
}

interface NumberBlockProps {
  value: number;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  onClick?: () => void;
  active?: boolean;
  className?: string;
}

export function NumberBlock({ value, size = 'md', onClick, active = false, className = '' }: NumberBlockProps) {
  const palette = BLOCK_COLORS[Math.abs(value - 1) % BLOCK_COLORS.length];
  const sizeClass =
    size === 'sm'
      ? 'w-12 h-12 text-2xl rounded-2xl'
      : size === 'md'
        ? 'w-14 h-14 sm:w-16 sm:h-16 text-3xl rounded-2xl'
        : size === 'lg'
          ? 'w-20 h-20 sm:w-24 sm:h-24 text-5xl rounded-3xl'
          : 'w-28 h-28 sm:w-36 sm:h-36 text-6xl sm:text-7xl rounded-[2rem]';

  const Tag = onClick ? 'button' : 'div';

  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`inline-flex items-center justify-center text-white font-display font-bold select-none toy-number-3d ${sizeClass} ${onClick ? 'toy-btn cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300' : ''} ${active ? 'ring-4 ring-amber-300 scale-105' : ''} ${className}`}
      style={{
        backgroundColor: palette.bg,
        boxShadow: `0 ${size === 'xl' ? 8 : 5}px 0 ${palette.shadow}`,
      }}
    >
      {value}
    </Tag>
  );
}

export function GameIcon({ iconKey, className = 'w-6 h-6' }: { iconKey: string; className?: string }) {
  switch (iconKey) {
    case 'counting':
      return <Apple className={className} />;
    case 'numbers':
      return <Hash className={className} />;
    case 'addition':
      return <Plus className={className} />;
    case 'subtraction':
      return <Minus className={className} />;
    case 'shapes':
      return <Shapes className={className} />;
    case 'big-small':
      return <ArrowUpDown className={className} />;
    case 'missing-numbers':
      return <HelpCircle className={className} />;
    case 'number-puzzle':
      return <LayoutGrid className={className} />;
    case 'count-match':
      return <Link2 className={className} />;
    case 'more-less':
      return <Scale className={className} />;
    case 'number-tracing':
      return <PenTool className={className} />;
    case 'math-quiz':
      return <Trophy className={className} />;
    default:
      return <Apple className={className} />;
  }
}
