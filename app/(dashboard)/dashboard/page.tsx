'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import api from '@/lib/api';
import { formatRelativeTime, formatNumber } from '@/lib/helpers';
import { StatusBadge } from '@/components/status-badge';
import { LoadingSkeleton } from '@/components/loading-skeleton';
import { EmptyState } from '@/components/empty-state';
import type { DashboardStats, RecentScan, StatusCount, CategoryCount } from '@/lib/types';
import {
  Package,
  Users,
  CheckCircle2,
  Wrench,
  QrCode,
  Plus,
  Printer,
  ListChecks,
  Bell,
  AlertTriangle,
  MapPin,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';

const STATUS_COLORS: Record<string, string> = {
  Available: '#10b981',
  Assigned: '#3b82f6',
  'In Repair': '#f59e0b',
  Lost: '#ef4444',
  Retired: '#94a3b8',
};

const CATEGORY_COLORS = ['#6366f1', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6'];

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentScans, setRecentScans] = useState<RecentScan[]>([]);
  const [byStatus, setByStatus] = useState<StatusCount[]>([]);
  const [byCategory, setByCategory] = useState<CategoryCount[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [s, r, bs, bc] = await Promise.all([
          api.get<DashboardStats>('/api/dashboard/stats'),
          api.get<RecentScan[]>('/api/dashboard/recent-scans').catch(() => []),
          api.get<StatusCount[]>('/api/dashboard/assets-by-status').catch(() => []),
          api.get<CategoryCount[]>('/api/dashboard/assets-by-category').catch(() => []),
        ]);
        setStats(s);
        setRecentScans(r);
        setByStatus(bs);
        setByCategory(bc);
      } catch {
        // stats fail silently - show zeros
      } finally {
        setIsLoading(false);
      }
    }
    fetchData();
  }, []);

  const today = new Date();
  const dateString = today.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-64 bg-slate-200 rounded animate-pulse" />
        <LoadingSkeleton type="stat" />
        <LoadingSkeleton type="table" rows={5} />
      </div>
    );
  }

  const statCards = [
    {
      label: 'Total Assets',
      value: stats?.totalAssets ?? 0,
      icon: Package,
      gradient: 'from-blue-500 to-blue-600',
      iconBg: 'bg-blue-100',
      iconColor: 'text-blue-600',
    },
    {
      label: 'Assigned',
      value: stats?.assignedCount ?? 0,
      icon: Users,
      gradient: 'from-purple-500 to-purple-600',
      iconBg: 'bg-purple-100',
      iconColor: 'text-purple-600',
      percentage: stats?.totalAssets ? Math.round(((stats?.assignedCount ?? 0) / stats.totalAssets) * 100) : 0,
    },
    {
      label: 'Available',
      value: stats?.availableCount ?? 0,
      icon: CheckCircle2,
      gradient: 'from-emerald-500 to-emerald-600',
      iconBg: 'bg-emerald-100',
      iconColor: 'text-emerald-600',
    },
    {
      label: 'In Repair',
      value: stats?.inRepairCount ?? 0,
      icon: Wrench,
      gradient: 'from-amber-500 to-amber-600',
      iconBg: 'bg-amber-100',
      iconColor: 'text-amber-600',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {'Welcome back, '}
            {user?.fullName?.split(' ')[0]}
          </h1>
          <p className="text-sm text-slate-500">{dateString}</p>
        </div>
        {user?.role && (
          <span className="self-start px-3 py-1 text-xs font-medium bg-indigo-100 text-indigo-700 rounded-full">
            {user.role}
          </span>
        )}
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((card) => (
          <div
            key={card.label}
            className="bg-card rounded-2xl border border-border p-6 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`p-2.5 rounded-xl ${card.iconBg}`}>
                <card.icon className={`h-5 w-5 ${card.iconColor}`} />
              </div>
              {card.percentage !== undefined && (
                <span className="text-xs font-medium text-slate-500">
                  {card.percentage}%
                </span>
              )}
            </div>
            <p className="text-2xl font-bold text-slate-900">{formatNumber(card.value)}</p>
            <p className="text-sm text-slate-500 mt-1">{card.label}</p>
            {card.percentage !== undefined && (
              <div className="mt-3 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-purple-500 rounded-full transition-all duration-500"
                  style={{ width: `${card.percentage}%` }}
                />
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="flex flex-wrap gap-3">
        <Link
          href="/scanner"
          className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-medium transition-all"
        >
          <QrCode className="h-4 w-4" />
          Scan QR Code
        </Link>
        <Link
          href="/assets/new"
          className="flex items-center gap-2 px-4 py-2.5 bg-card hover:bg-accent border border-border text-foreground rounded-xl text-sm font-medium transition-all"
        >
          <Plus className="h-4 w-4" />
          Add New Asset
        </Link>
        <Link
          href="/print-qr"
          className="flex items-center gap-2 px-4 py-2.5 bg-card hover:bg-accent border border-border text-foreground rounded-xl text-sm font-medium transition-all"
        >
          <Printer className="h-4 w-4" />
          Print QR Codes
        </Link>
        <Link
          href="/assets"
          className="flex items-center gap-2 px-4 py-2.5 bg-card hover:bg-accent border border-border text-foreground rounded-xl text-sm font-medium transition-all"
        >
          <ListChecks className="h-4 w-4" />
          View All Assets
        </Link>
      </div>

      {/* Recent Scans + Alerts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_380px]">
        {/* Recent Scans */}
        <div className="bg-card rounded-2xl border border-border overflow-hidden">
          <div className="flex items-center justify-between p-5 border-b border-border">
            <h2 className="text-lg font-semibold text-slate-900">Recent Scans</h2>
            <Link href="/assets" className="text-sm text-indigo-600 hover:text-indigo-700 font-medium">
              View all
            </Link>
          </div>
          {recentScans.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50">
                    <th className="text-left py-3 px-5 text-xs font-medium text-slate-500 uppercase tracking-wide">Asset</th>
                    <th className="text-left py-3 px-5 text-xs font-medium text-slate-500 uppercase tracking-wide">Category</th>
                    <th className="text-left py-3 px-5 text-xs font-medium text-slate-500 uppercase tracking-wide">Status</th>
                    <th className="text-left py-3 px-5 text-xs font-medium text-slate-500 uppercase tracking-wide">Scanned</th>
                  </tr>
                </thead>
                <tbody>
                  {recentScans.slice(0, 10).map((scan) => (
                    <tr key={scan.id} className="hover:bg-slate-50 transition-colors border-b border-slate-50">
                      <td className="py-3.5 px-5">
                        <Link href={`/assets/${scan.assetId}`} className="hover:text-indigo-600 transition-colors">
                          <p className="font-medium text-slate-900">{scan.assetName}</p>
                          <p className="text-xs text-slate-400 mt-0.5">{scan.qrCode}</p>
                        </Link>
                      </td>
                      <td className="py-3.5 px-5 text-slate-600">{scan.categoryName || 'N/A'}</td>
                      <td className="py-3.5 px-5">
                        {scan.statusName ? <StatusBadge status={scan.statusName} /> : 'N/A'}
                      </td>
                      <td className="py-3.5 px-5 text-slate-500">{formatRelativeTime(scan.scannedAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState
              icon={QrCode}
              title="No recent scans"
              description="Scan a QR code to see results here"
            />
          )}
        </div>

        {/* Alerts */}
        <div className="bg-card rounded-2xl border border-border p-5">
          <div className="flex items-center gap-2 mb-5">
            <Bell className="h-5 w-5 text-slate-400" />
            <h2 className="text-lg font-semibold text-slate-900">Alerts</h2>
          </div>
          <div className="space-y-3">
            {(stats?.lostCount ?? 0) > 0 && (
              <div className="flex items-start gap-3 p-3 bg-red-50 rounded-xl border-l-4 border-red-500">
                <AlertTriangle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-red-800">Assets marked as lost</p>
                  <p className="text-xs text-red-600 mt-0.5">{stats?.lostCount} asset(s) need attention</p>
                </div>
              </div>
            )}
            {(stats?.inRepairCount ?? 0) > 0 && (
              <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-xl border-l-4 border-blue-500">
                <Wrench className="h-4 w-4 text-blue-500 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-blue-800">Assets in repair</p>
                  <p className="text-xs text-blue-600 mt-0.5">{stats?.inRepairCount} asset(s) being repaired</p>
                </div>
              </div>
            )}
            {(stats?.lostCount ?? 0) === 0 && (stats?.inRepairCount ?? 0) === 0 && (
              <div className="flex items-start gap-3 p-3 bg-emerald-50 rounded-xl border-l-4 border-emerald-500">
                <CheckCircle2 className="h-4 w-4 text-emerald-500 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-emerald-800">All clear</p>
                  <p className="text-xs text-emerald-600 mt-0.5">No alerts at this time</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Bar Chart */}
        <div className="bg-card rounded-2xl border border-border p-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Assets by Status</h2>
          {byStatus.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={byStatus} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="statusName" tick={{ fontSize: 12, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 12, fill: '#64748b' }} />
                <Tooltip
                  contentStyle={{
                    background: '#fff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '12px',
                    boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
                  }}
                />
                <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                  {byStatus.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={STATUS_COLORS[entry.statusName] || '#6366f1'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[300px] text-sm text-slate-400">
              No data available
            </div>
          )}
        </div>

        {/* Pie Chart */}
        <div className="bg-card rounded-2xl border border-border p-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Assets by Category</h2>
          {byCategory.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={byCategory}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={4}
                  dataKey="count"
                  nameKey="categoryName"
                >
                  {byCategory.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={CATEGORY_COLORS[index % CATEGORY_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: '#fff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '12px',
                    boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
                  }}
                />
                <Legend
                  verticalAlign="bottom"
                  height={36}
                  formatter={(value: string) => (
                    <span className="text-xs text-slate-600">{value}</span>
                  )}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[300px] text-sm text-slate-400">
              No data available
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
