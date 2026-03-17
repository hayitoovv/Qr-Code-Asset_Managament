'use client';

import { cn } from '@/lib/utils';

const conditionConfig: Record<string, { bg: string; text: string }> = {
  'NEW': { bg: 'bg-emerald-100', text: 'text-emerald-700' },
  'GOOD': { bg: 'bg-blue-100', text: 'text-blue-700' },
  'FAIR': { bg: 'bg-amber-100', text: 'text-amber-700' },
  'POOR': { bg: 'bg-red-100', text: 'text-red-700' },
};

export function ConditionBadge({ condition, className }: { condition: string; className?: string }) {
  const config = conditionConfig[condition] || conditionConfig['GOOD'];
  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium',
        config.bg,
        config.text,
        className
      )}
    >
      {condition}
    </span>
  );
}
