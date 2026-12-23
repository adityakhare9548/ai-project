import React from 'react';
import SpecularButton from '../three/SpecularButton';
import { useViewportQuality } from '../../hooks/useViewportQuality';

interface MagneticButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
}

export const MagneticButton: React.FC<MagneticButtonProps> = ({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...props
}) => {
  const { isMobile } = useViewportQuality();

  const palette = {
    primary: {
      tint: '#FF7138',
      tintOpacity: 0.88,
      textColor: '#ffffff',
      lineColor: '#FFE0CF',
      baseColor: '#FF7138',
      glow: 0.9,
      idleIntensity: 0.4,
      mobileCls: 'bg-[#FF7138] text-white border border-[#FFE0CF]/40 shadow-[0_6px_20px_rgba(255,113,56,0.28)] active:scale-95',
    },
    secondary: {
      tint: '#9166FF',
      tintOpacity: 0.85,
      textColor: '#ffffff',
      lineColor: '#E3D9FF',
      baseColor: '#9166FF',
      glow: 0.85,
      idleIntensity: 0.35,
      mobileCls: 'bg-[#9166FF] text-white border border-[#E3D9FF]/40 shadow-[0_6px_20px_rgba(145,102,255,0.25)] active:scale-95',
    },
    outline: {
      tint: '#ffffff',
      tintOpacity: 0.05,
      textColor: '#f5f5f5',
      lineColor: '#35D8FF',
      baseColor: '#525252',
      glow: 0.95,
      idleIntensity: 0.35,
      mobileCls: 'bg-white/[0.05] text-[#f5f5f5] border border-[#35D8FF]/45 backdrop-blur-md active:scale-95',
    },
    ghost: {
      tint: '#ffffff',
      tintOpacity: 0.02,
      textColor: '#e2e8f0',
      lineColor: '#ffffff',
      baseColor: '#3f3f46',
      glow: 0.55,
      idleIntensity: 0.2,
      mobileCls: 'bg-white/[0.03] text-slate-200 border border-white/15 active:scale-95',
    },
  }[variant];

  const radius = size === 'sm' ? 10 : 12;

  if (isMobile) {
    const mobileSizes = {
      sm: 'px-4 py-2.5 text-xs rounded-[10px]',
      md: 'px-5 py-3 text-sm rounded-[12px]',
      lg: 'px-7 py-3.5 text-base rounded-[12px]',
    };
    return (
      <button
        className={`inline-flex items-center justify-center gap-2 font-accent font-semibold tracking-tight transition-all disabled:opacity-50 ${mobileSizes[size]} ${palette.mobileCls} ${className}`}
        {...props}
      >
        {children}
      </button>
    );
  }

  return (
    <SpecularButton
      size={size}
      radius={radius}
      tint={palette.tint}
      tintOpacity={palette.tintOpacity}
      blur={variant === 'outline' || variant === 'ghost' ? 10 : 0}
      textColor={palette.textColor}
      lineColor={palette.lineColor}
      baseColor={palette.baseColor}
      intensity={1}
      idleIntensity={palette.idleIntensity}
      shineSize={10}
      shineFade={34}
      thickness={1.2}
      glow={palette.glow}
      followMouse
      proximity={250}
      className={`font-accent font-semibold tracking-tight ${className}`}
      {...props}
    >
      {children}
    </SpecularButton>
  );
};
