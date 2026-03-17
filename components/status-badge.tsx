'use client';

import { cn } from '@/lib/utils';

const statusConfig: Record<string, { bg: string; text: string; dot: string }> = {
  'Available': { bg: 'bg-emerald-100', text: 'text-emerald-700', dot: 'bg-emerald-500' },
  'Assigned': { bg: 'bg-blue-100', text: 'text-blue-700', dot: 'bg-blue-500' },
  'In Repair': { bg: 'bg-amber-100', text: 'text-amber-700', dot: 'bg-amber-500' },
  'Lost': { bg: 'bg-red-100', text: 'text-red-700', dot: 'bg-red-500' },
  'Retired': { bg: 'bg-slate-100', text: 'text-slate-600', dot: 'bg-slate-400' },
};

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  const config = statusConfig[status] || statusConfig['Available'];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium',
        config.bg,
        config.text,
        className
      )}
    >
      <span className={cn('h-1.5 w-1.5 rounded-full animate-pulse', config.dot)} />
      {status}
    </span>
  );
}
