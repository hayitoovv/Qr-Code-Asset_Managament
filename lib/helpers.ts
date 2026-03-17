import { formatDistanceToNow, format, isAfter } from 'date-fns';

export function formatRelativeTime(date: string | undefined): string {
  if (!date) return 'N/A';
  try {
    return formatDistanceToNow(new Date(date), { addSuffix: true });
  } catch {
    return 'N/A';
  }
}

export function formatFullDate(date: string | undefined): string {
  if (!date) return 'N/A';
  try {
    return format(new Date(date), 'MMMM d, yyyy');
  } catch {
    return 'N/A';
  }
}

export function formatShortDate(date: string | undefined): string {
  if (!date) return 'N/A';
  try {
    return format(new Date(date), 'MMM d, yyyy');
  } catch {
    return 'N/A';
  }
}

export function formatPrice(price: number | undefined): string {
  if (price === undefined || price === null) return 'N/A';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(price);
}

export function formatNumber(num: number | undefined): string {
  if (num === undefined || num === null) return '0';
  return new Intl.NumberFormat('en-US').format(num);
}

export function isWarrantyValid(warrantyEndDate: string | undefined): boolean | null {
  if (!warrantyEndDate) return null;
  try {
    return isAfter(new Date(warrantyEndDate), new Date());
  } catch {
    return null;
  }
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function getStatusId(statusName: string): number {
  const map: Record<string, number> = {
    'Available': 1,
    'Assigned': 2,
    'In Repair': 3,
    'Lost': 4,
    'Retired': 5,
  };
  return map[statusName] || 1;
}

export function getStatusName(id: number): string {
  const map: Record<number, string> = {
    1: 'Available',
    2: 'Assigned',
    3: 'In Repair',
    4: 'Lost',
    5: 'Retired',
  };
  return map[id] || 'Unknown';
}
