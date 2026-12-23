import React from 'react';
import SpecularButton from '../three/SpecularButton';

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
  const palette = {
    primary: {
      tint: '#FF7138',
      tintOpacity: 0.88,
      textColor: '#ffffff',
      lineColor: '#FFE0CF',
      baseColor: '#FF7138',
      glow: 0.9,
      idleIntensity: 0.4,
    },
    secondary: {
      tint: '#9166FF',
      tintOpacity: 0.85,
      textColor: '#ffffff',
      lineColor: '#E3D9FF',
      baseColor: '#9166FF',
      glow: 0.85,
      idleIntensity: 0.35,
    },
    outline: {
      tint: '#ffffff',
      tintOpacity: 0.05,
      textColor: '#f5f5f5',
      lineColor: '#35D8FF',
      baseColor: '#525252',
      glow: 0.95,
      idleIntensity: 0.35,
    },
    ghost: {
      tint: '#ffffff',
      tintOpacity: 0.02,
      textColor: '#e2e8f0',
      lineColor: '#ffffff',
      baseColor: '#3f3f46',
      glow: 0.55,
      idleIntensity: 0.2,
    },
  }[variant];

  const radius = size === 'sm' ? 10 : 12;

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
