import React, { useEffect, useState } from 'react';

export const CustomCursor: React.FC = () => {
  const [pos, setPos] = useState({ x: -100, y: -100 });
  const [visible, setVisible] = useState(false);
  const [pointer, setPointer] = useState(false);

  useEffect(() => {
    const isCoarse = window.matchMedia?.('(pointer: coarse)').matches;
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (isCoarse || prefersReduced) return;

    const onMove = (e: MouseEvent) => {
      setPos({ x: e.clientX, y: e.clientY });
      setVisible(true);
      const target = e.target as HTMLElement | null;
      const clickable = target?.closest('a, button, input, select, [role="button"]');
      setPointer(!!clickable);
    };
    const onLeave = () => setVisible(false);

    window.addEventListener('mousemove', onMove);
    document.addEventListener('mouseleave', onLeave);
    return () => {
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      className="fixed top-0 left-0 pointer-events-none z-[100] hidden lg:block transition-transform duration-100 ease-out"
      style={{
        transform: `translate3d(${pos.x - (pointer ? 18 : 12)}px, ${pos.y - (pointer ? 18 : 12)}px, 0)`,
      }}
    >
      <div
        className={`rounded-full border transition-all duration-150 ${
          pointer
            ? 'w-8 h-8 border-[#FF7138]/75 bg-[#FF7138]/10'
            : 'w-5 h-5 border-white/30 bg-transparent'
        }`}
      />
    </div>
  );
};
