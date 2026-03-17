'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import api from '@/lib/api';
import type { Asset, QrCode, Employee } from '@/lib/types';
import { toast } from 'sonner';
import { StatusBadge } from '@/components/status-badge';
import { ConditionBadge } from '@/components/condition-badge';
import { ConfirmModal } from '@/components/confirm-modal';
import {
  ArrowLeft,
  Pencil,
  Trash2,
  Building2,
  Layers,
  MapPin,
  Calendar,
  DollarSign,
  Shield,
  ShieldOff,
  ShieldCheck,
  QrCode as QrIcon,
  Download,
  Printer,
  RefreshCw,
  User,
  Mail,
  Phone,
  Briefcase,
  ScanLine,
  Clock,
  Loader2,
  UserMinus,
  UserPlus,
} from 'lucide-react';
import {
  formatFullDate,
  formatShortDate,
  formatRelativeTime,
  formatPrice,
  isWarrantyValid,
  getInitials,
  getStatusId,
} from '@/lib/helpers';

export default function AssetDetailPage() {
  const router = useRouter();
  const params = useParams();
  const assetId = params?.id as string;

  const [asset, setAsset] = useState<Asset | null>(null);
  const [qrCode, setQrCode] = useState<QrCode | null>(null);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedEmployee, setSelectedEmployee] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showUnassignModal, setShowUnassignModal] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    if (!assetId) return;
    Promise.all([
      api.get<Asset>(`/api/assets/${assetId}`),
      api.get<QrCode>(`/api/qr-codes/asset/${assetId}`).catch(() => null),
      api.get<Employee[]>('/api/employee').catch(() => []),
    ])
      .then(([a, q, e]) => {
        setAsset(a);
        setQrCode(q);
        setEmployees(e);
        setSelectedStatus(a.status?.id?.toString() || '');
      })
      .catch(() => toast.error('Failed to load asset'))
      .finally(() => setIsLoading(false));
  }, [assetId]);

  const handleDelete = async () => {
    setActionLoading('delete');
    try {
      await api.delete(`/api/assets/${assetId}`);
      toast.success('Asset deleted');
      router.push('/assets');
    } catch {
      toast.error('Failed to delete');
    } finally {
      setActionLoading(null);
      setShowDeleteModal(false);
    }
  };

  const handleAssign = async () => {
    if (!selectedEmployee) return;
    setActionLoading('assign');
    try {
      const updated = await api.post<Asset>(`/api/assets/${assetId}/assign`, {
        employeeId: Number(selectedEmployee),
      });
      setAsset(updated);
      setSelectedEmployee('');
      toast.success('Asset assigned');
    } catch {
      toast.error('Failed to assign');
    } finally {
      setActionLoading(null);
    }
  };

  const handleUnassign = async () => {
    setActionLoading('unassign');
    try {
      const updated = await api.post<Asset>(`/api/assets/${assetId}/unassign`);
      setAsset(updated);
      toast.success('Asset unassigned');
    } catch {
      toast.error('Failed to unassign');
    } finally {
      setActionLoading(null);
      setShowUnassignModal(false);
    }
  };

  const handleStatusChange = async () => {
    if (!selectedStatus) return;
    setActionLoading('status');
    try {
      const updated = await api.patch<Asset>(`/api/assets/${assetId}/status`, {
        statusId: Number(selectedStatus),
      });
      setAsset(updated);
      toast.success('Status updated');
    } catch {
      toast.error('Failed to update status');
    } finally {
      setActionLoading(null);
    }
  };

  const handleGenerateQr = async () => {
    setActionLoading('qr');
    try {
      const qr = await api.post<QrCode>(`/api/qr-codes/generate/${assetId}`);
      setQrCode(qr);
      toast.success('QR code generated');
    } catch {
      toast.error('Failed to generate QR code');
    } finally {
      setActionLoading(null);
    }
  };

  const handleRegenerateQr = async () => {
    setActionLoading('qr');
    try {
      const qr = await api.put<QrCode>(`/api/qr-codes/regenerate/${assetId}`);
      setQrCode(qr);
      toast.success('QR code regenerated');
    } catch {
      toast.error('Failed to regenerate QR');
    } finally {
      setActionLoading(null);
    }
  };

  const handleScan = async () => {
    setActionLoading('scan');
    try {
      const updated = await api.post<Asset>(`/api/assets/${assetId}/scan`);
      setAsset(updated);
      toast.success('Scan recorded');
    } catch {
      toast.error('Failed to record scan');
    } finally {
      setActionLoading(null);
    }
  };

  const handleDownloadQr = () => {
    if (!qrCode?.qrImageUrl) return;
    const link = document.createElement('a');
    link.href = qrCode.qrImageUrl;
    link.download = `qr-${asset?.assetName || 'asset'}.png`;
    link.click();
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-8 w-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!asset) {
    return (
      <div className="text-center py-20">
        <p className="text-slate-500">Asset not found</p>
        <button
          onClick={() => router.push('/assets')}
          className="mt-4 px-4 py-2 text-sm text-indigo-600 hover:underline"
        >
          Back to Assets
        </button>
      </div>
    );
  }

  const warrantyStatus = isWarrantyValid(asset.warrantyEndDate);

  return (
    <div>
      {/* Header */}
      <button
        onClick={() => router.push('/assets')}
        className="flex items-center gap-1 text-sm text-slate-500 hover:text-indigo-600 mb-4 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Assets
      </button>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-6">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-slate-900">{asset.assetName}</h1>
          <StatusBadge status={asset.status?.status || 'Available'} />
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => router.push(`/assets/${assetId}/edit`)}
            className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-all"
          >
            <Pencil className="h-4 w-4" />
            Edit
          </button>
          <button
            onClick={() => setShowDeleteModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-xl transition-all"
          >
            <Trash2 className="h-4 w-4" />
            Delete
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Column 1: Info */}
        <div className="space-y-6">
          <div className="bg-card rounded-2xl border border-border p-6">
            <h2 className="text-sm font-semibold text-slate-900 mb-4">Basic Information</h2>
            <div className="space-y-3">
              <InfoRow label="Asset Name" value={asset.assetName} />
              <InfoRow label="Serial Number" value={asset.serialNumber || 'N/A'} />
              <div className="flex items-center justify-between py-2">
                <span className="text-sm text-slate-500">Category</span>
                <span className="text-sm text-slate-900">
                  {asset.category?.icon && `${asset.category.icon} `}
                  {asset.category?.name || 'N/A'}
                </span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-sm text-slate-500">Condition</span>
                <ConditionBadge condition={asset.condition} />
              </div>
              {asset.description && (
                <div className="pt-2 border-t border-slate-100">
                  <span className="text-sm text-slate-500">Description</span>
                  <p className="text-sm text-slate-700 mt-1">{asset.description}</p>
                </div>
              )}
              <InfoRow label="Created" value={formatShortDate(asset.createdAt)} />
            </div>
          </div>

          <div className="bg-card rounded-2xl border border-border p-6">
            <h2 className="text-sm font-semibold text-slate-900 mb-4">Location</h2>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <Building2 className="h-4 w-4 text-slate-400" />
                <span className="text-sm text-slate-700">{asset.building || 'Not specified'}</span>
              </div>
              <div className="flex items-center gap-3">
                <Layers className="h-4 w-4 text-slate-400" />
                <span className="text-sm text-slate-700">{asset.floor ? `Floor ${asset.floor}` : 'Not specified'}</span>
              </div>
              <div className="flex items-center gap-3">
                <MapPin className="h-4 w-4 text-slate-400" />
                <span className="text-sm text-slate-700">{asset.room || 'Not specified'}</span>
              </div>
            </div>
          </div>

          <div className="bg-card rounded-2xl border border-border p-6">
            <h2 className="text-sm font-semibold text-slate-900 mb-4">Purchase Info</h2>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <Calendar className="h-4 w-4 text-slate-400" />
                <span className="text-sm text-slate-700">{formatShortDate(asset.purchaseDate)}</span>
              </div>
              <div className="flex items-center gap-3">
                <DollarSign className="h-4 w-4 text-slate-400" />
                <span className="text-sm text-slate-700">{formatPrice(asset.price)}</span>
              </div>
              <div className="flex items-center gap-3">
                {warrantyStatus === true && <ShieldCheck className="h-4 w-4 text-emerald-500" />}
                {warrantyStatus === false && <ShieldOff className="h-4 w-4 text-red-500" />}
                {warrantyStatus === null && <Shield className="h-4 w-4 text-slate-400" />}
                <span className={`text-sm ${warrantyStatus === true ? 'text-emerald-600' : warrantyStatus === false ? 'text-red-600' : 'text-slate-500'}`}>
                  {warrantyStatus === true && `Under warranty until ${formatShortDate(asset.warrantyEndDate)}`}
                  {warrantyStatus === false && `Warranty expired on ${formatShortDate(asset.warrantyEndDate)}`}
                  {warrantyStatus === null && 'No warranty info'}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-card rounded-2xl border border-border p-6">
            <h2 className="text-sm font-semibold text-slate-900 mb-4">Scan Statistics</h2>
            <div className="flex items-center gap-6">
              <div>
                <p className="text-3xl font-bold text-indigo-600">{asset.scanCount}</p>
                <p className="text-xs text-slate-500 mt-1">Total scans</p>
              </div>
              <div className="border-l border-slate-200 pl-6">
                <p className="text-sm font-medium text-slate-900">
                  {asset.lastScanned ? formatRelativeTime(asset.lastScanned) : 'Never scanned'}
                </p>
                <p className="text-xs text-slate-500 mt-1">Last scanned</p>
              </div>
            </div>
            <button
              onClick={handleScan}
              disabled={actionLoading === 'scan'}
              className="mt-4 w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-xl transition-all disabled:opacity-50"
            >
              {actionLoading === 'scan' ? <Loader2 className="h-4 w-4 animate-spin" /> : <ScanLine className="h-4 w-4" />}
              Record Scan
            </button>
          </div>
        </div>

        {/* Column 2: QR Code */}
        <div>
          <div className="bg-card rounded-2xl border border-border p-6">
            <h2 className="text-sm font-semibold text-slate-900 mb-4">QR Code</h2>
            {qrCode ? (
              <div className="text-center">
                <img
                  src={qrCode.qrImageUrl}
                  alt={`QR Code for ${asset.assetName}`}
                  className="mx-auto w-48 h-48 border border-slate-200 rounded-xl mb-4"
                />
                <p className="text-xs font-mono text-slate-500 mb-1">{qrCode.qrCode}</p>
                <p className="text-xs text-slate-400 mb-4">
                  {'Generated '}{formatRelativeTime(qrCode.generatedAt)}
                </p>
                <div className="space-y-2">
                  <button
                    onClick={handleDownloadQr}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-all"
                  >
                    <Download className="h-4 w-4" />
                    Download QR
                  </button>
                  <button
                    onClick={() => window.print()}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-all"
                  >
                    <Printer className="h-4 w-4" />
                    Print QR
                  </button>
                  <button
                    onClick={handleRegenerateQr}
                    disabled={actionLoading === 'qr'}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-amber-600 bg-amber-50 hover:bg-amber-100 rounded-xl transition-all disabled:opacity-50"
                  >
                    {actionLoading === 'qr' ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
                    Regenerate QR
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <div className="mx-auto w-32 h-32 border-2 border-dashed border-slate-300 rounded-xl flex items-center justify-center mb-4">
                  <QrIcon className="h-10 w-10 text-slate-300" />
                </div>
                <p className="text-sm text-slate-500 mb-4">No QR code generated yet</p>
                <button
                  onClick={handleGenerateQr}
                  disabled={actionLoading === 'qr'}
                  className="px-4 py-2.5 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition-all disabled:opacity-50"
                >
                  {actionLoading === 'qr' ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Generate QR Code'}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Column 3: Assignment & Status */}
        <div className="space-y-6">
          <div className="bg-card rounded-2xl border border-border p-6">
            <h2 className="text-sm font-semibold text-slate-900 mb-4">Assignment</h2>
            {asset.employee ? (
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <div className="flex items-center justify-center h-12 w-12 bg-indigo-100 rounded-full text-sm font-semibold text-indigo-600">
                    {getInitials(asset.employee.fullName)}
                  </div>
                  <div>
                    <p className="font-medium text-slate-900">{asset.employee.fullName}</p>
                    {asset.employee.position && (
                      <p className="text-xs text-slate-500">{asset.employee.position}</p>
                    )}
                  </div>
                </div>
                <div className="space-y-2 text-sm mb-4">
                  {asset.employee.department && (
                    <div className="flex items-center gap-2 text-slate-500">
                      <Briefcase className="h-3.5 w-3.5" />
                      {asset.employee.department.departmentName}
                    </div>
                  )}
                  <div className="flex items-center gap-2 text-slate-500">
                    <Mail className="h-3.5 w-3.5" />
                    {asset.employee.email}
                  </div>
                  {asset.employee.phoneNumber && (
                    <div className="flex items-center gap-2 text-slate-500">
                      <Phone className="h-3.5 w-3.5" />
                      {asset.employee.phoneNumber}
                    </div>
                  )}
                </div>
                <button
                  onClick={() => setShowUnassignModal(true)}
                  disabled={actionLoading === 'unassign'}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-xl transition-all disabled:opacity-50"
                >
                  <UserMinus className="h-4 w-4" />
                  Unassign
                </button>
              </div>
            ) : (
              <div>
                <p className="text-sm text-slate-500 mb-3">Not assigned to anyone</p>
                <select
                  value={selectedEmployee}
                  onChange={(e) => setSelectedEmployee(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm text-slate-700 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none mb-3"
                >
                  <option value="">Select employee</option>
                  {employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>{emp.fullName}</option>
                  ))}
                </select>
                <button
                  onClick={handleAssign}
                  disabled={!selectedEmployee || actionLoading === 'assign'}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition-all disabled:opacity-50"
                >
                  {actionLoading === 'assign' ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />}
                  Assign Asset
                </button>
              </div>
            )}
          </div>

          <div className="bg-card rounded-2xl border border-border p-6">
            <h2 className="text-sm font-semibold text-slate-900 mb-4">Change Status</h2>
            <StatusBadge status={asset.status?.status || 'Available'} className="mb-4" />
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm text-slate-700 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none mb-3"
            >
              <option value="1">Available</option>
              <option value="2">Assigned</option>
              <option value="3">In Repair</option>
              <option value="4">Lost</option>
              <option value="5">Retired</option>
            </select>
            <button
              onClick={handleStatusChange}
              disabled={actionLoading === 'status'}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition-all disabled:opacity-50"
            >
              {actionLoading === 'status' ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Update Status
            </button>
          </div>
        </div>
      </div>

      {/* Modals */}
      <ConfirmModal
        isOpen={showDeleteModal}
        title="Delete Asset"
        message={`Are you sure you want to delete "${asset.assetName}"? This action cannot be undone.`}
        confirmText="Delete"
        confirmVariant="danger"
        onConfirm={handleDelete}
        onCancel={() => setShowDeleteModal(false)}
        isLoading={actionLoading === 'delete'}
      />
      <ConfirmModal
        isOpen={showUnassignModal}
        title="Unassign Asset"
        message={`Remove ${asset.employee?.fullName || 'employee'} from this asset?`}
        confirmText="Unassign"
        confirmVariant="danger"
        onConfirm={handleUnassign}
        onCancel={() => setShowUnassignModal(false)}
        isLoading={actionLoading === 'unassign'}
      />
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between py-2">
      <span className="text-sm text-slate-500">{label}</span>
      <span className="text-sm font-medium text-slate-900">{value}</span>
    </div>
  );
}
