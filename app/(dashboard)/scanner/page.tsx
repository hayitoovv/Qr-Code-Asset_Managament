'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import { PageHeader } from '@/components/page-header';
import { StatusBadge } from '@/components/status-badge';
import { formatRelativeTime, formatShortDate, isWarrantyValid } from '@/lib/helpers';
import type { Asset } from '@/lib/types';
import { toast } from 'sonner';
import {
  Camera,
  CameraOff,
  Search,
  CheckCircle2,
  XCircle,
  ExternalLink,
  RotateCcw,
  ScanLine,
  Building2,
  Layers,
  MapPin,
  Clock,
  Package,
  User,
  ShieldCheck,
  ShieldOff,
} from 'lucide-react';

interface ScanResult {
  success: boolean;
  asset?: Asset;
  qrCode: string;
}

export default function ScannerPage() {
  const [manualCode, setManualCode] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [recentScans, setRecentScans] = useState<ScanResult[]>([]);
  const [cameraActive, setCameraActive] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  }, []);

  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }
      setCameraActive(true);
    } catch {
      toast.error('Camera access denied. Please allow camera permission in your browser settings.');
    }
  }, []);

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  const handleScan = async (code: string) => {
    if (!code.trim() || isScanning) return;
    setIsScanning(true);

    try {
      const result = await api.post<Asset>(`/api/qr-codes/scan/${code.trim()}`);
      const scanResult: ScanResult = { success: true, asset: result, qrCode: code.trim() };
      setScanResult(scanResult);
      setRecentScans((prev) => [scanResult, ...prev.slice(0, 4)]);
      toast.success('Asset found!');
    } catch (err) {
      // try GET endpoint
      try {
        const result = await api.get<{ asset: Asset }>(`/api/qr-codes/scan/${code.trim()}`);
        const scanResult: ScanResult = { success: true, asset: result.asset || (result as unknown as Asset), qrCode: code.trim() };
        setScanResult(scanResult);
        setRecentScans((prev) => [scanResult, ...prev.slice(0, 4)]);
        toast.success('Asset found!');
      } catch {
        const scanResult: ScanResult = { success: false, qrCode: code.trim() };
        setScanResult(scanResult);
        toast.error(err instanceof Error ? err.message : 'Asset not found');
      }
    } finally {
      setIsScanning(false);
      setManualCode('');
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleScan(manualCode);
  };

  const warrantyValid = scanResult?.asset?.warrantyEndDate ? isWarrantyValid(scanResult.asset.warrantyEndDate) : null;

  return (
    <div>
      <PageHeader title="QR Code Scanner" />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Left: Scanner */}
        <div className="space-y-4">
          {/* Camera */}
          <div className="bg-card rounded-2xl border border-border overflow-hidden">
            <div className="aspect-video bg-slate-900 relative flex items-center justify-center">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className={`w-full h-full object-cover ${cameraActive ? 'block' : 'hidden'}`}
              />
              {!cameraActive && (
                <div className="text-center">
                  <ScanLine className="h-16 w-16 text-slate-600 mx-auto mb-3" />
                  <p className="text-sm text-slate-400">Camera not active</p>
                </div>
              )}
              {cameraActive && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="w-48 h-48 border-2 border-indigo-400 rounded-2xl opacity-50" />
                </div>
              )}
            </div>
            <div className="p-4 flex items-center justify-center gap-3">
              {!cameraActive ? (
                <button
                  onClick={startCamera}
                  className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-medium transition-all"
                >
                  <Camera className="h-4 w-4" />
                  Start Camera
                </button>
              ) : (
                <button
                  onClick={stopCamera}
                  className="flex items-center gap-2 px-4 py-2.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl text-sm font-medium transition-all"
                >
                  <CameraOff className="h-4 w-4" />
                  Stop Camera
                </button>
              )}
            </div>
          </div>

          {/* Manual Input */}
          <div className="bg-card rounded-2xl border border-border p-5">
            <h3 className="text-sm font-semibold text-slate-900 mb-3">Manual Input</h3>
            <form onSubmit={handleManualSubmit} className="flex items-center gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={manualCode}
                  onChange={(e) => setManualCode(e.target.value)}
                  placeholder="Enter QR code (e.g. AST-2026-00001)"
                  className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                />
              </div>
              <button
                type="submit"
                disabled={isScanning || !manualCode.trim()}
                className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-medium transition-all disabled:opacity-50"
              >
                {isScanning ? (
                  <span className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin inline-block" />
                ) : (
                  'Scan'
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Right: Result */}
        <div>
          {!scanResult ? (
            <div className="bg-card rounded-2xl border border-border p-12 text-center">
              <ScanLine className="h-16 w-16 text-slate-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-slate-900 mb-2">Point camera at QR code</h3>
              <p className="text-sm text-slate-500">
                Or enter a QR code manually to scan
              </p>
            </div>
          ) : scanResult.success && scanResult.asset ? (
            <div className="bg-card rounded-2xl border border-border overflow-hidden">
              {/* Success Banner */}
              <div className="bg-emerald-50 px-5 py-3 flex items-center gap-2 border-b border-emerald-100">
                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                <span className="text-sm font-semibold text-emerald-800">Asset Found!</span>
              </div>

              <div className="p-5 space-y-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-xl font-bold text-slate-900">{scanResult.asset.assetName}</h3>
                    <p className="text-xs font-mono text-slate-400 mt-1">{scanResult.qrCode}</p>
                  </div>
                  <StatusBadge status={scanResult.asset.status?.status || 'Available'} />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <InfoItem
                    icon={Package}
                    label="Category"
                    value={`${scanResult.asset.category?.icon || ''} ${scanResult.asset.category?.name || 'N/A'}`}
                  />
                  <InfoItem
                    icon={Building2}
                    label="Building"
                    value={scanResult.asset.building || 'N/A'}
                  />
                  <InfoItem
                    icon={Layers}
                    label="Floor"
                    value={scanResult.asset.floor ? `Floor ${scanResult.asset.floor}` : 'N/A'}
                  />
                  <InfoItem
                    icon={MapPin}
                    label="Room"
                    value={scanResult.asset.room || 'N/A'}
                  />
                </div>

                {scanResult.asset.employee && (
                  <div className="p-3 bg-slate-50 rounded-xl">
                    <div className="flex items-center gap-2 mb-1">
                      <User className="h-3.5 w-3.5 text-slate-400" />
                      <span className="text-xs font-medium text-slate-500">Assigned To</span>
                    </div>
                    <p className="text-sm font-medium text-slate-900">{scanResult.asset.employee.fullName}</p>
                    {scanResult.asset.employee.position && (
                      <p className="text-xs text-slate-500">{scanResult.asset.employee.position}</p>
                    )}
                    {scanResult.asset.employee.department && (
                      <p className="text-xs text-slate-500">{scanResult.asset.employee.department.departmentName}</p>
                    )}
                  </div>
                )}

                <div className="flex items-center gap-4 text-xs text-slate-500">
                  <span className="flex items-center gap-1">
                    <ScanLine className="h-3.5 w-3.5" />
                    {scanResult.asset.scanCount} scans
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {formatRelativeTime(scanResult.asset.lastScanned)}
                  </span>
                  {warrantyValid !== null && (
                    <span className="flex items-center gap-1">
                      {warrantyValid ? (
                        <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                      ) : (
                        <ShieldOff className="h-3.5 w-3.5 text-red-500" />
                      )}
                      {warrantyValid ? 'Under warranty' : 'Expired'}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <Link
                    href={`/assets/${scanResult.asset.id}`}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-medium transition-all"
                  >
                    <ExternalLink className="h-4 w-4" />
                    View Full Details
                  </Link>
                  <button
                    onClick={() => setScanResult(null)}
                    className="flex items-center justify-center gap-2 px-4 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-sm font-medium transition-all"
                  >
                    <RotateCcw className="h-4 w-4" />
                    Scan Another
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-card rounded-2xl border border-border overflow-hidden">
              <div className="bg-red-50 px-5 py-3 flex items-center gap-2 border-b border-red-100">
                <XCircle className="h-5 w-5 text-red-600" />
                <span className="text-sm font-semibold text-red-800">Asset not found</span>
              </div>
              <div className="p-5 text-center">
                <p className="text-sm text-slate-600 mb-2">
                  {'No asset found for QR code:'}
                </p>
                <p className="font-mono text-sm text-slate-900 bg-slate-100 inline-block px-3 py-1 rounded-lg mb-4">
                  {scanResult.qrCode}
                </p>
                <div>
                  <button
                    onClick={() => setScanResult(null)}
                    className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-medium transition-all"
                  >
                    Try Again
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Recent Scans */}
      {recentScans.length > 0 && (
        <div className="mt-6 bg-card rounded-2xl border border-border p-5">
          <h3 className="text-sm font-semibold text-slate-900 mb-3">Recent Scans</h3>
          <div className="space-y-2">
            {recentScans.map((scan, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-3 bg-slate-50 rounded-xl"
              >
                <div className="flex items-center gap-3">
                  {scan.success ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  ) : (
                    <XCircle className="h-4 w-4 text-red-500" />
                  )}
                  <div>
                    <p className="text-sm font-medium text-slate-900">
                      {scan.asset?.assetName || 'Not found'}
                    </p>
                    <p className="text-xs text-slate-400 font-mono">{scan.qrCode}</p>
                  </div>
                </div>
                {scan.success && scan.asset && (
                  <Link
                    href={`/assets/${scan.asset.id}`}
                    className="text-xs text-indigo-600 hover:text-indigo-700 font-medium"
                  >
                    View
                  </Link>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function InfoItem({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) {
  return (
    <div className="p-3 bg-slate-50 rounded-xl">
      <div className="flex items-center gap-1.5 mb-1">
        <Icon className="h-3.5 w-3.5 text-slate-400" />
        <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wide">{label}</span>
      </div>
      <p className="text-sm font-medium text-slate-900">{value}</p>
    </div>
  );
}
