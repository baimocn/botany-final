export function ProgressRing({ progress, size = 40, strokeWidth = 3, className = '' }: { progress: number; size?: number; strokeWidth?: number; className?: string }) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (progress / 100) * circumference;
  const color = progress >= 80 ? 'text-emerald-500' : progress >= 50 ? 'text-amber-500' : progress > 0 ? 'text-red-500' : 'text-gray-300';
  return (
    <svg width={size} height={size} className={`${color} ${className}`}>
      <circle cx={size/2} cy={size/2} r={radius} fill="none" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.2} />
      <circle cx={size/2} cy={size/2} r={radius} fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeDasharray={circumference} strokeDashoffset={offset} strokeLinecap="round" transform={`rotate(-90 ${size/2} ${size/2})`} className="transition-all duration-500" />
      {size >= 40 && <text x="50%" y="50%" textAnchor="middle" dominantBaseline="central" className="text-[10px] font-bold fill-current">{progress}%</text>}
    </svg>
  );
}
