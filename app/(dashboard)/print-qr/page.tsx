'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import type { Asset, QrCode } from '@/lib/types';
import { toast } from 'sonner';
import { PageHeader } from '@/components/page-header';
import { LoadingSkeleton } from '@/components/loading-skeleton';
import { StatusBadge } from '@/components/status-badge';
import { EmptyState } from '@/components/empty-state';
import {
  Printer,
  CheckSquare,
  Square,
  Loader2,
  QrCode as QrIcon,
} from 'lucide-react';

interface AssetWithQr extends Asset {
  qrData?: QrCode | null;
  qrLoading?: boolean;
}

export default function PrintQrPage() {
  const [assets, setAssets] = useState<AssetWithQr[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selected, setSelected] = useState<Set<number>>(new Set());

  useEffect(() => {
    async function fetchAssets() {
      try {
        const data = await api.get<Asset[]>('/api/assets');
        setAssets(data.map((a) => ({ ...a, qrData: undefined })));
      } catch {
        toast.error('Failed to load assets');
      } finally {
        setIsLoading(false);
      }
    }
    fetchAssets();
  }, []);

  const toggleSelect = (id: number) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selectAll = () => setSelected(new Set(assets.map((a) => a.id)));
  const deselectAll = () => setSelected(new Set());

  const handleGenerateQr = async (assetId: number) => {
    setAssets((prev) =>
      prev.map((a) => (a.id === assetId ? { ...a, qrLoading: true } : a))
    );
    try {
      const qr = await api.post<QrCode>(`/api/qr-codes/generate/${assetId}`);
      setAssets((prev) =>
        prev.map((a) => (a.id === assetId ? { ...a, qrData: qr, qrLoading: false } : a))
      );
      toast.success('QR code generated');
    } catch {
      setAssets((prev) =>
        prev.map((a) => (a.id === assetId ? { ...a, qrLoading: false } : a))
      );
      toast.error('Failed to generate QR code');
    }
  };

  const loadQrForAsset = async (asset: AssetWithQr) => {
    if (asset.qrData !== undefined) return;
    try {
      const qr = await api.get<QrCode>(`/api/qr-codes/asset/${asset.id}`);
      setAssets((prev) =>
        prev.map((a) => (a.id === asset.id ? { ...a, qrData: qr } : a))
      );
    } catch {
      setAssets((prev) =>
        prev.map((a) => (a.id === asset.id ? { ...a, qrData: null } : a))
      );
    }
  };

  useEffect(() => {
    assets.forEach((asset) => {
      if (asset.qrData === undefined) {
        loadQrForAsset(asset);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [assets.length]);

  const selectedAssets = assets.filter((a) => selected.has(a.id) && a.qrData);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div>
      <PageHeader
        title="Print QR Codes"
        subtitle="Select assets to print their QR codes"
      />

      {/* Controls */}
      <div className="no-print bg-card rounded-2xl border border-border p-4 mb-6 flex flex-wrap items-center gap-3">
        <button
          onClick={selectAll}
          className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-xl transition-all"
        >
          <CheckSquare className="h-4 w-4" />
          Select All
        </button>
        <button
          onClick={deselectAll}
          className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-xl transition-all"
        >
          <Square className="h-4 w-4" />
          Deselect All
        </button>
        {selected.size > 0 && (
          <span className="px-2.5 py-1 text-xs font-medium bg-indigo-100 text-indigo-700 rounded-full">
            {selected.size} selected
          </span>
        )}
        <div className="flex-1" />
        <button
          onClick={handlePrint}
          disabled={selectedAssets.length === 0}
          className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-medium transition-all disabled:opacity-50"
        >
          <Printer className="h-4 w-4" />
          Print Selected ({selectedAssets.length})
        </button>
      </div>

      {/* Asset List */}
      {isLoading ? (
        <LoadingSkeleton type="table" rows={5} />
      ) : assets.length > 0 ? (
        <div className="no-print bg-card rounded-2xl border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50">
                  <th className="text-left py-3 px-4 w-10" />
                  <th className="text-left py-3 px-4 text-xs font-medium text-slate-500 uppercase tracking-wide">Asset</th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-slate-500 uppercase tracking-wide">Category</th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-slate-500 uppercase tracking-wide">Status</th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-slate-500 uppercase tracking-wide">QR Code</th>
                </tr>
              </thead>
              <tbody>
                {assets.map((asset) => (
                  <tr
                    key={asset.id}
                    className="hover:bg-slate-50 transition-colors border-b border-slate-100 cursor-pointer"
                    onClick={() => toggleSelect(asset.id)}
                  >
                    <td className="py-3.5 px-4">
                      <div
                        className={`h-5 w-5 rounded border-2 flex items-center justify-center transition-all ${
                          selected.has(asset.id)
                            ? 'bg-indigo-600 border-indigo-600'
                            : 'border-slate-300'
                        }`}
                      >
                        {selected.has(asset.id) && (
                          <svg className="h-3 w-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                          </svg>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-medium text-slate-900">{asset.assetName}</p>
                      {asset.qrCode && (
                        <p className="text-xs font-mono text-slate-400 mt-0.5">{asset.qrCode}</p>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="text-slate-600">
                        {asset.category?.icon && `${asset.category.icon} `}
                        {asset.category?.name || 'N/A'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={asset.status?.status || 'Available'} />
                    </td>
                    <td className="py-3.5 px-4" onClick={(e) => e.stopPropagation()}>
                      {asset.qrData ? (
                        <img
                          src={asset.qrData.qrImageUrl}
                          alt={`QR for ${asset.assetName}`}
                          className="h-12 w-12 border border-slate-200 rounded-lg"
                        />
                      ) : asset.qrLoading ? (
                        <Loader2 className="h-5 w-5 text-slate-400 animate-spin" />
                      ) : asset.qrData === null ? (
                        <button
                          onClick={() => handleGenerateQr(asset.id)}
                          className="px-3 py-1.5 text-xs font-medium text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-all"
                        >
                          Generate
                        </button>
                      ) : (
                        <Loader2 className="h-5 w-5 text-slate-300 animate-spin" />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-card rounded-2xl border border-border">
          <EmptyState
            icon={QrIcon}
            title="No assets available"
            description="Create assets first to generate QR codes"
          />
        </div>
      )}

      {/* Print Section (hidden except when printing) */}
      <div className="hidden print-section">
        <style>{`
          @media print {
            .print-section { display: block !important; }
            .no-print { display: none !important; }
            body { background: white; }
          }
        `}</style>
        <div className="grid grid-cols-3 gap-6 p-8">
          {selectedAssets.map((asset) => (
            <div
              key={asset.id}
              className="border border-slate-300 rounded-xl p-4 text-center break-inside-avoid"
            >
              {asset.qrData && (
                <img
                  src={asset.qrData.qrImageUrl}
                  alt={`QR for ${asset.assetName}`}
                  className="mx-auto w-32 h-32 mb-2"
                />
              )}
              <p className="text-sm font-bold">{asset.assetName}</p>
              <p className="text-xs text-slate-500">{asset.qrCode || asset.qrData?.qrCode}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
