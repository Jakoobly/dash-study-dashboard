import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

interface StatCardProps { label: string; value: ReactNode; icon: LucideIcon; children?: ReactNode; tone?: 'sand' | 'green' | 'blue' }
export function StatCard({ label, value, icon: Icon, children, tone = 'sand' }: StatCardProps) {
  return <section className="stat-card"><div className={`icon-circle ${tone}`}><Icon size={25} strokeWidth={1.7} /></div>
    <div className="stat-content"><h2>{label}</h2><div className="stat-value">{value}</div>{children}</div>
  </section>;
}
export function ProgressBar({ value, color }: { value: number; color?: string }) {
  return <div className="progress-track" role="progressbar" aria-label="Fortschritt" aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={100}>
    <div style={{ width: `${Math.max(0, Math.min(100, value))}%`, background: color }} />
  </div>;
}
