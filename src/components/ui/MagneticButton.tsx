import React, { useRef } from 'react';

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
  onMouseMove,
  ...props
}) => {
  const ref = useRef<HTMLButtonElement>(null);

  const handleMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    const el = ref.current;
    if (el) {
      const rect = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      el.style.setProperty('--my', `${e.clientY - rect.top}px`);
    }
    onMouseMove?.(e);
  };

  const sizeCls = {
    sm: 'px-4 py-2 text-xs rounded-[10px]',
    md: 'px-5 py-2.5 text-sm rounded-[12px]',
    lg: 'px-7 py-3.5 text-base rounded-[12px]',
  }[size];

  const variantCls = {
    primary:
      'bg-[#FF7138] text-white border border-[#FFE0CF]/35 hover:bg-[#ff7f4b] shadow-[0_8px_24px_rgba(255,113,56,0.28)] hover:shadow-[0_10px_28px_rgba(255,113,56,0.42)]',
    secondary:
      'bg-[#9166FF] text-white border border-[#E3D9FF]/35 hover:bg-[#9f79ff] shadow-[0_8px_24px_rgba(145,102,255,0.26)] hover:shadow-[0_10px_28px_rgba(145,102,255,0.4)]',
    outline:
      'bg-white/[0.05] text-[#f5f5f5] border border-[#35D8FF]/40 hover:border-[#35D8FF]/80 hover:bg-[#35D8FF]/10 backdrop-blur-md',
    ghost:
      'bg-white/[0.03] text-slate-200 border border-white/15 hover:border-white/30 hover:bg-white/[0.08] hover:text-white',
  }[variant];

  return (
    <button
      ref={ref}
      type={props.type ?? 'button'}
      onMouseMove={handleMove}
      className={`group relative overflow-hidden inline-flex items-center justify-center gap-2 font-accent font-semibold tracking-tight transition-all duration-200 active:scale-[0.97] disabled:opacity-50 disabled:pointer-events-none ${sizeCls} ${variantCls} ${className}`}
      {...props}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        style={{
          background:
            'radial-gradient(120px circle at var(--mx, 50%) var(--my, 50%), rgba(255,255,255,0.18), transparent 70%)',
        }}
      />
      <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
    </button>
  );
};
