'use client';

export function LoadingSkeleton({ rows = 5, type = 'table' }: { rows?: number; type?: 'table' | 'card' | 'stat' }) {
  if (type === 'stat') {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="bg-white rounded-2xl border border-slate-200 p-6 animate-pulse">
            <div className="h-4 w-24 bg-slate-200 rounded mb-3" />
            <div className="h-8 w-16 bg-slate-200 rounded mb-2" />
            <div className="h-3 w-32 bg-slate-100 rounded" />
          </div>
        ))}
      </div>
    );
  }

  if (type === 'card') {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="bg-white rounded-2xl border border-slate-200 p-6 animate-pulse">
            <div className="h-12 w-12 bg-slate-200 rounded-full mb-4" />
            <div className="h-5 w-32 bg-slate-200 rounded mb-2" />
            <div className="h-4 w-24 bg-slate-100 rounded mb-4" />
            <div className="h-3 w-full bg-slate-100 rounded" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
      <div className="p-4 border-b border-slate-100 animate-pulse">
        <div className="h-4 w-48 bg-slate-200 rounded" />
      </div>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 p-4 border-b border-slate-50 animate-pulse">
          <div className="h-4 w-8 bg-slate-100 rounded" />
          <div className="h-4 w-40 bg-slate-200 rounded" />
          <div className="h-4 w-24 bg-slate-100 rounded" />
          <div className="h-4 w-20 bg-slate-100 rounded" />
          <div className="h-6 w-16 bg-slate-200 rounded-full" />
          <div className="flex-1" />
          <div className="h-4 w-20 bg-slate-100 rounded" />
        </div>
      ))}
    </div>
  );
}
