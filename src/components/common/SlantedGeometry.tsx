import React from 'react';

interface DotGridOverlayProps {
  className?: string;
  dotColor?: string;
  dotSize?: number;
  gap?: number;
  opacity?: number;
}

/**
 * Architectural Dot-Grid Matrix Texture
 * Recreates the subtle technical dot matrix shown in engineering & slanted banners
 */
export const DotGridOverlay: React.FC<DotGridOverlayProps> = ({
  className = '',
  dotColor = '#134975',
  dotSize = 1.2,
  gap = 16,
  opacity = 0.08,
}) => {
  return (
    <div
      aria-hidden="true"
      className={`absolute inset-0 pointer-events-none ${className}`}
      style={{
        opacity,
        backgroundImage: `radial-gradient(${dotColor} ${dotSize}px, transparent ${dotSize}px)`,
        backgroundSize: `${gap}px ${gap}px`,
      }}
    />
  );
};

interface SlantedBannerProps {
  children?: React.ReactNode;
  className?: string;
  bandColor?: string;
  accentBorderColor?: string;
  direction?: 'left' | 'right';
}

/**
 * Slanted Parallelogram Architectural Band
 * Exact geometric match for user reference image with slanted diagonal angle and dot texture
 */
export const SlantedBannerBand: React.FC<SlantedBannerProps> = ({
  children,
  className = '',
  bandColor = 'from-[#134975] via-[#0b3353] to-[#134975]',
  accentBorderColor = 'border-amber-400/60',
  direction = 'right',
}) => {
  const isRight = direction === 'right';
  const clipPath = isRight
    ? 'polygon(20% 0, 100% 0, 80% 100%, 0% 100%)'
    : 'polygon(0 0, 80% 0, 100% 100%, 20% 100%)';

  return (
    <div
      aria-hidden="true"
      className={`absolute top-0 bottom-0 pointer-events-none overflow-hidden ${className}`}
      style={{ clipPath }}
    >
      <div className={`w-full h-full bg-gradient-to-br ${bandColor} relative`}>
        {/* Accent Edge Line */}
        <div className={`absolute inset-y-0 left-0 border-l-2 ${accentBorderColor}`} />
        {/* Dot Matrix Inside Band */}
        <DotGridOverlay dotColor="#e5a912" dotSize={1.2} gap={16} opacity={0.15} />
        {children}
      </div>
    </div>
  );
};

interface SlantedBadgeProps {
  children: React.ReactNode;
  icon?: React.ReactNode;
  className?: string;
  variant?: 'navy' | 'amber' | 'emerald' | 'blue';
}

export const SlantedBadge: React.FC<SlantedBadgeProps> = ({
  children,
  icon,
  className = '',
  variant = 'navy',
}) => {
  const variantStyles = {
    navy: 'bg-[#134975] text-amber-300 border-amber-400/30',
    amber: 'bg-amber-100 text-amber-950 border-amber-300',
    emerald: 'bg-emerald-900 text-emerald-200 border-emerald-500/30',
    blue: 'bg-blue-900 text-blue-200 border-blue-400/30',
  }[variant];

  return (
    <div
      className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold uppercase tracking-wider -skew-x-12 border shadow-xs ${variantStyles} ${className}`}
    >
      <div className="skew-x-12 flex items-center gap-1.5">
        {icon}
        <span>{children}</span>
      </div>
    </div>
  );
};
