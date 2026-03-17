'use client';

import { useEffect, useState, useCallback } from 'react';
import api from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import type { Department } from '@/lib/types';
import { toast } from 'sonner';
import { PageHeader } from '@/components/page-header';
import { LoadingSkeleton } from '@/components/loading-skeleton';
import { EmptyState } from '@/components/empty-state';
import { ConfirmModal } from '@/components/confirm-modal';
import {
  Plus,
  Building2,
  Pencil,
  Trash2,
  X,
  Loader2,
} from 'lucide-react';

export default function DepartmentsPage() {
  const { isAdmin } = useAuth();
  const [departments, setDepartments] = useState<Department[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editTarget, setEditTarget] = useState<Department | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Department | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const [form, setForm] = useState({
    departmentName: '',
    departmentCode: '',
    departmentDescription: '',
  });

  const fetchData = useCallback(async () => {
    try {
      const data = await api.get<Department[]>('/api/departments');
      setDepartments(data);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to load departments');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const openCreate = () => {
    setEditTarget(null);
    setForm({ departmentName: '', departmentCode: '', departmentDescription: '' });
    setShowModal(true);
  };

  const openEdit = (dept: Department) => {
    setEditTarget(dept);
    setForm({
      departmentName: dept.departmentName,
      departmentCode: dept.departmentCode,
      departmentDescription: dept.departmentDescription || '',
    });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.departmentName || !form.departmentCode) {
      toast.error('Name and code are required');
      return;
    }
    setIsSaving(true);
    const payload = {
      departmentName: form.departmentName,
      departmentCode: form.departmentCode.toUpperCase(),
      departmentDescription: form.departmentDescription || undefined,
    };

    try {
      if (editTarget) {
        await api.put(`/api/departments/${editTarget.id}`, payload);
        toast.success('Department updated');
      } else {
        await api.post('/api/departments', payload);
        toast.success('Department created');
      }
      setShowModal(false);
      fetchData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save department');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await api.delete(`/api/departments/${deleteTarget.id}`);
      toast.success('Department deleted');
      setDeleteTarget(null);
      fetchData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete department');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Departments"
        actions={
          isAdmin ? (
            <button
              onClick={openCreate}
              className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-medium transition-all"
            >
              <Plus className="h-4 w-4" />
              Add Department
            </button>
          ) : null
        }
      />

      {isLoading ? (
        <LoadingSkeleton type="card" rows={6} />
      ) : departments.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {departments.map((dept) => (
            <div
              key={dept.id}
              className="bg-card rounded-2xl border border-border p-6 hover:shadow-md transition-shadow relative"
            >
              <span className="absolute top-4 right-4 px-2.5 py-1 text-[10px] font-bold bg-indigo-100 text-indigo-700 rounded-full uppercase tracking-wider">
                {dept.departmentCode}
              </span>
              <div className="flex items-center justify-center h-14 w-14 bg-indigo-100 rounded-2xl mb-4">
                <Building2 className="h-7 w-7 text-indigo-600" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900 mb-1">{dept.departmentName}</h3>
              {dept.departmentDescription && (
                <p className="text-sm text-slate-500 line-clamp-2 mb-4">{dept.departmentDescription}</p>
              )}
              {isAdmin && (
                <div className="flex items-center gap-2 mt-4 pt-4 border-t border-slate-100">
                  <button
                    onClick={() => openEdit(dept)}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-all"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    onClick={() => setDeleteTarget(dept)}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 rounded-lg transition-all"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-card rounded-2xl border border-border">
          <EmptyState
            icon={Building2}
            title="No departments yet"
            description="Create your first department"
            actionLabel={isAdmin ? 'Add Department' : undefined}
            onAction={isAdmin ? openCreate : undefined}
          />
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowModal(false)} />
          <div className="relative z-10 bg-white rounded-2xl shadow-xl border border-slate-200 p-6 max-w-md w-full mx-4">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-semibold text-slate-900">
                {editTarget ? 'Edit Department' : 'Add New Department'}
              </h3>
              <button onClick={() => setShowModal(false)} className="p-1 text-slate-400 hover:text-slate-600 transition-colors">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-500 uppercase tracking-wide mb-1.5">Department Name *</label>
                <input
                  type="text"
                  value={form.departmentName}
                  onChange={(e) => setForm({ ...form, departmentName: e.target.value })}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                  placeholder="Information Technology"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 uppercase tracking-wide mb-1.5">Department Code *</label>
                <input
                  type="text"
                  value={form.departmentCode}
                  onChange={(e) => setForm({ ...form, departmentCode: e.target.value.toUpperCase() })}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm text-slate-900 uppercase focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                  placeholder="IT-001"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 uppercase tracking-wide mb-1.5">Description</label>
                <textarea
                  value={form.departmentDescription}
                  onChange={(e) => setForm({ ...form, departmentDescription: e.target.value })}
                  rows={3}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none resize-none"
                  placeholder="Department description..."
                />
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 mt-6">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={isSaving}
                className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition-all disabled:opacity-50"
              >
                {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
                {editTarget ? 'Update' : 'Create'}
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={!!deleteTarget}
        title="Delete Department"
        message={`Are you sure you want to delete "${deleteTarget?.departmentName}"?`}
        confirmText="Delete"
        confirmVariant="danger"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        isLoading={isDeleting}
      />
    </div>
  );
}
