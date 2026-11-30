interface Props {
  percent: number;
  size?: number;
  stroke?: number;
  color?: string;
  trackColor?: string;
  label?: string;
  sublabel?: string;
}

export default function ProgressRing({
  percent,
  size = 124,
  stroke = 10,
  color = 'var(--primary)',
  trackColor = 'var(--border)',
  label,
  sublabel,
}: Props) {
  const clamped = Math.max(0, Math.min(100, percent));
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="ring-wrap" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="ring-svg">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={trackColor}
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{
            transform: 'rotate(-90deg)',
            transformOrigin: '50% 50%',
            transition: 'stroke-dashoffset 0.5s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        />
      </svg>
      {(label || sublabel) && (
        <div className="ring-center">
          {label && <span className="ring-label">{label}</span>}
          {sublabel && <span className="ring-sublabel">{sublabel}</span>}
        </div>
      )}
    </div>
  );
}
