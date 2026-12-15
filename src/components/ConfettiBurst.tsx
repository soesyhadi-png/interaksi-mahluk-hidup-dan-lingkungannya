import React, { useEffect, useState } from 'react';

interface ConfettiBurstProps {
  triggerKey: number;
}

export const ConfettiBurst: React.FC<ConfettiBurstProps> = ({ triggerKey }) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (triggerKey <= 0) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    setVisible(true);
    const t = window.setTimeout(() => setVisible(false), 1800);
    return () => window.clearTimeout(t);
  }, [triggerKey]);

  if (!visible) return null;

  const pieces = Array.from({ length: 24 }, (_, i) => ({
    id: i,
    left: `${(i * 4.1 + (i % 3) * 2) % 98}%`,
    delay: `${(i % 6) * 0.08}s`,
    color: ['#10B981', '#F59E0B', '#0EA5E9', '#EC4899', '#84CC16'][i % 5],
  }));

  return (
    <div
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
      aria-hidden="true"
    >
      {pieces.map((p) => (
        <span
          key={p.id}
          className="absolute top-0 w-2.5 h-3.5 rounded-sm animate-bounce"
          style={{
            left: p.left,
            backgroundColor: p.color,
            animationDelay: p.delay,
            animationDuration: '1.1s',
            transform: `translateY(${(p.id % 5) * 18}vh) rotate(${p.id * 25}deg)`,
          }}
        />
      ))}
    </div>
  );
};
