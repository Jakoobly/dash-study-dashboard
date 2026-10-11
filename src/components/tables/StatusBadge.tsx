import { CheckCircle2, Circle, CircleDashed, CircleX } from 'lucide-react';
import { statusLabels, type ModuleStatus } from '../../types/study';

const icons = { passed: CheckCircle2, current: CircleDashed, planned: Circle, failed: CircleX };
export function StatusBadge({ status }: { status: ModuleStatus }) {
  const Icon = icons[status];
  return (
    <span className={`status-badge ${status}`}>
      <Icon size={13} />
      {statusLabels[status]}
    </span>
  );
}
