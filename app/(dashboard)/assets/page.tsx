'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { formatRelativeTime } from '@/lib/helpers';
import { StatusBadge } from '@/components/status-badge';
import { ConditionBadge } from '@/components/condition-badge';
import { LoadingSkeleton } from '@/components/loading-skeleton';
import { EmptyState } from '@/components/empty-state';
import { ConfirmModal } from '@/components/confirm-modal';
import { PageHeader } from '@/components/page-header';
import type { Asset, Category, Employee } from '@/lib/types';
import { toast } from 'sonner';
import {
  Plus,
  Search,
  Eye,
  Pencil,
  Trash2,
  QrCode,
  X,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Package,
} from 'lucide-react';

const ITEMS_PER_PAGE = 10;

export default function AssetsPage() {
  const router = useRouter();
  const [assets, setAssets] = useState<Asset[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [employeeFilter, setEmployeeFilter] = useState('');
  const [sortField, setSortField] = useState<string>('');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState<Asset | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [qrModal, setQrModal] = useState<{ assetName: string; qrImageUrl: string } | null>(null);

  const fetchAssets = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (searchQuery) params.set('search', searchQuery);
      if (statusFilter) params.set('statusId', statusFilter);
      if (categoryFilter) params.set('categoryId', categoryFilter);
      if (employeeFilter) params.set('employeeId', employeeFilter);
      const query = params.toString();
      const data = await api.get<Asset[]>(`/api/assets${query ? `?${query}` : ''}`);
      setAssets(data);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to load assets');
    } finally {
      setIsLoading(false);
    }
  }, [searchQuery, statusFilter, categoryFilter, employeeFilter]);

  useEffect(() => {
    const timer = setTimeout(fetchAssets, 300);
    return () => clearTimeout(timer);
  }, [fetchAssets]);

  useEffect(() => {
    Promise.all([
      api.get<Category[]>('/api/category').catch(() => []),
      api.get<Employee[]>('/api/employee').catch(() => []),
    ]).then(([cats, emps]) => {
      setCategories(cats);
      setEmployees(emps);
    });
  }, []);

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('asc');
    }
  };

  const sorted = [...assets].sort((a, b) => {
    if (!sortField) return 0;
    let aVal: string | number = '';
    let bVal: string | number = '';
    switch (sortField) {
      case 'name': aVal = a.assetName; bVal = b.assetName; break;
      case 'category': aVal = a.category?.name || ''; bVal = b.category?.name || ''; break;
      case 'status': aVal = a.status?.status || ''; bVal = b.status?.status || ''; break;
      case 'assignedTo': aVal = a.employee?.fullName || ''; bVal = b.employee?.fullName || ''; break;
      case 'scanCount': aVal = a.scanCount; bVal = b.scanCount; break;
    }
    if (typeof aVal === 'string') {
      return sortDir === 'asc' ? aVal.localeCompare(bVal as string) : (bVal as string).localeCompare(aVal);
    }
    return sortDir === 'asc' ? (aVal as number) - (bVal as number) : (bVal as number) - (aVal as number);
  });

  const totalPages = Math.ceil(sorted.length / ITEMS_PER_PAGE);
  const paginated = sorted.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await api.delete(`/api/assets/${deleteTarget.id}`);
      toast.success('Asset deleted successfully');
      setDeleteTarget(null);
      fetchAssets();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete asset');
    } finally {
      setIsDeleting(false);
    }
  };

  const hasFilters = statusFilter || categoryFilter || employeeFilter;

  const handleShowQr = async (asset: Asset) => {
    try {
      const qr = await api.get<{ qrImageUrl: string }>(`/api/qr-codes/asset/${asset.id}`);
      setQrModal({ assetName: asset.assetName, qrImageUrl: qr.qrImageUrl });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'No QR code generated for this asset');
    }
  };

  const SortHeader = ({ field, children }: { field: string; children: React.ReactNode }) => (
    <th
      className="text-left py-3 px-4 text-xs font-medium text-slate-500 uppercase tracking-wide cursor-pointer hover:text-slate-700 transition-colors select-none"
      onClick={() => handleSort(field)}
    >
      <span className="flex items-center gap-1">
        {children}
        <ArrowUpDown className="h-3 w-3" />
      </span>
    </th>
  );

  return (
    <div>
      <PageHeader
        title="Assets"
        actions={
          <button
            onClick={() => router.push('/assets/new')}
            className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-medium transition-all"
          >
            <Plus className="h-4 w-4" />
            Add New Asset
          </button>
        }
      />

      {/* Filters */}
      <div className="bg-card rounded-2xl border border-border p-4 mb-6">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
              placeholder="Search assets..."
              className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
            className="border border-slate-200 rounded-xl px-3 py-2.5 text-sm text-slate-700 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
          >
            <option value="">All Statuses</option>
            <option value="1">Available</option>
            <option value="2">Assigned</option>
            <option value="3">In Repair</option>
            <option value="4">Lost</option>
            <option value="5">Retired</option>
          </select>
          <select
            value={categoryFilter}
            onChange={(e) => { setCategoryFilter(e.target.value); setCurrentPage(1); }}
            className="border border-slate-200 rounded-xl px-3 py-2.5 text-sm text-slate-700 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          <select
            value={employeeFilter}
            onChange={(e) => { setEmployeeFilter(e.target.value); setCurrentPage(1); }}
            className="border border-slate-200 rounded-xl px-3 py-2.5 text-sm text-slate-700 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
          >
            <option value="">All Employees</option>
            {employees.map((e) => (
              <option key={e.id} value={e.id}>{e.fullName}</option>
            ))}
          </select>
          {hasFilters && (
            <button
              onClick={() => { setStatusFilter(''); setCategoryFilter(''); setEmployeeFilter(''); setCurrentPage(1); }}
              className="flex items-center gap-1 px-3 py-2.5 text-sm text-red-600 hover:bg-red-50 rounded-xl transition-all"
            >
              <X className="h-4 w-4" />
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      {isLoading ? (
        <LoadingSkeleton type="table" rows={5} />
      ) : paginated.length > 0 ? (
        <div className="bg-card rounded-2xl border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50">
                  <th className="text-left py-3 px-4 text-xs font-medium text-slate-500 uppercase tracking-wide w-10">#</th>
                  <SortHeader field="name">Asset Name</SortHeader>
                  <th className="text-left py-3 px-4 text-xs font-medium text-slate-500 uppercase tracking-wide">QR Code</th>
                  <SortHeader field="category">Category</SortHeader>
                  <SortHeader field="status">Status</SortHeader>
                  <SortHeader field="assignedTo">Assigned To</SortHeader>
                  <th className="text-left py-3 px-4 text-xs font-medium text-slate-500 uppercase tracking-wide">Location</th>
                  <SortHeader field="scanCount">Scanned</SortHeader>
                  <th className="text-left py-3 px-4 text-xs font-medium text-slate-500 uppercase tracking-wide">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginated.map((asset, idx) => (
                  <tr key={asset.id} className="hover:bg-slate-50 transition-colors border-b border-slate-100">
                    <td className="py-3.5 px-4 text-slate-400">
                      {(currentPage - 1) * ITEMS_PER_PAGE + idx + 1}
                    </td>
                    <td className="py-3.5 px-4">
                      <Link href={`/assets/${asset.id}`} className="hover:text-indigo-600 transition-colors">
                        <p className="font-medium text-slate-900">{asset.assetName}</p>
                        {asset.serialNumber && (
                          <p className="text-xs text-slate-400 mt-0.5">{asset.serialNumber}</p>
                        )}
                      </Link>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-500 font-mono">{asset.qrCode || '-'}</td>
                    <td className="py-3.5 px-4">
                      <span className="text-slate-600">
                        {asset.category?.icon && `${asset.category.icon} `}
                        {asset.category?.name || 'N/A'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={asset.status?.status || 'Available'} />
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">
                      {asset.employee?.fullName || '-'}
                    </td>
                    <td className="py-3.5 px-4 text-slate-500 text-xs">
                      {[asset.building, asset.floor && `Floor ${asset.floor}`, asset.room].filter(Boolean).join(', ') || '-'}
                    </td>
                    <td className="py-3.5 px-4 text-slate-500">{asset.scanCount}</td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-1">
                        <Link
                          href={`/assets/${asset.id}`}
                          className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                          title="View"
                        >
                          <Eye className="h-4 w-4" />
                        </Link>
                        <Link
                          href={`/assets/${asset.id}/edit`}
                          className="p-1.5 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-all"
                          title="Edit"
                        >
                          <Pencil className="h-4 w-4" />
                        </Link>
                        <button
                          onClick={() => setDeleteTarget(asset)}
                          className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleShowQr(asset)}
                          className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                          title="QR Code"
                        >
                          <QrCode className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between px-5 py-3 border-t border-slate-100">
            <p className="text-sm text-slate-500">
              Showing {Math.min((currentPage - 1) * ITEMS_PER_PAGE + 1, sorted.length)}{' '}
              to {Math.min(currentPage * ITEMS_PER_PAGE, sorted.length)} of {sorted.length} assets
            </p>
            {totalPages > 1 && (
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="p-2 text-slate-400 hover:text-slate-600 disabled:opacity-30 rounded-lg transition-all"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).slice(
                  Math.max(0, currentPage - 3),
                  currentPage + 2
                ).map((p) => (
                  <button
                    key={p}
                    onClick={() => setCurrentPage(p)}
                    className={`h-8 w-8 rounded-lg text-sm font-medium transition-all ${
                      p === currentPage
                        ? 'bg-indigo-600 text-white'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {p}
                  </button>
                ))}
                <button
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="p-2 text-slate-400 hover:text-slate-600 disabled:opacity-30 rounded-lg transition-all"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="bg-card rounded-2xl border border-border">
          <EmptyState
            icon={Package}
            title="No assets found"
            description="Add your first asset or adjust your filters"
            actionLabel="Add New Asset"
            onAction={() => router.push('/assets/new')}
          />
        </div>
      )}

      {/* Delete Modal */}
      <ConfirmModal
        isOpen={!!deleteTarget}
        title="Delete Asset"
        message={`Are you sure you want to delete "${deleteTarget?.assetName}"? This action cannot be undone.`}
        confirmText="Delete"
        confirmVariant="danger"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        isLoading={isDeleting}
      />

      {/* QR Modal */}
      {qrModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setQrModal(null)} />
          <div className="relative z-10 bg-white rounded-2xl shadow-xl border border-slate-200 p-6 max-w-sm w-full mx-4 text-center">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">{qrModal.assetName}</h3>
            <img
              src={qrModal.qrImageUrl}
              alt={`QR Code for ${qrModal.assetName}`}
              className="mx-auto w-48 h-48 border border-slate-200 rounded-xl"
            />
            <button
              onClick={() => setQrModal(null)}
              className="mt-4 px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-all"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
