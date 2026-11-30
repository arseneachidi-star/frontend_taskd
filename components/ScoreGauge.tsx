interface ScoreGaugeProps {
  score: number;
  size?: 'sm' | 'lg';
  subLabel?: string;
}

export function ScoreGauge({ score, size = 'sm', subLabel }: ScoreGaugeProps) {
  const clamped = Math.max(0, Math.min(100, score));
  const color =
    clamped >= 60 ? '#22C55E' : clamped >= 40 ? '#F59E0B' : '#EF4444';

  const dimensions = size === 'lg' ? 104 : 42;
  const strokeWidth = size === 'lg' ? 8 : 4;
  const radius = (dimensions - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: dimensions, height: dimensions }}
    >
      <svg className="-rotate-90" width={dimensions} height={dimensions}>
        <circle
          cx={dimensions / 2}
          cy={dimensions / 2}
          r={radius}
          fill="transparent"
          stroke="#E2E8F0"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={dimensions / 2}
          cy={dimensions / 2}
          r={radius}
          fill="transparent"
          stroke={size === 'lg' ? '#0091EA' : color}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
        <span className={size === 'lg' ? 'text-xl font-bold text-slate-900' : 'text-[11px] font-bold text-slate-800'}>
          {size === 'lg' ? `${clamped}%` : clamped}
        </span>
        {subLabel && (
          <span className="text-[11px] text-slate-500 mt-1">{subLabel}</span>
        )}
      </div>
    </div>
  );
}
