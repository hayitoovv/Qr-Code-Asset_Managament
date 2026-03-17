'use client';

import { useEffect, useState, type ChangeEvent } from 'react';
import { useRouter, useParams } from 'next/navigation';
import api from '@/lib/api';
import type { Asset, Category } from '@/lib/types';
import { toast } from 'sonner';
import { PageHeader } from '@/components/page-header';
import { ConditionBadge } from '@/components/condition-badge';
import { ArrowLeft, Loader2, AlertTriangle } from 'lucide-react';
import { isWarrantyValid, formatPrice, formatShortDate } from '@/lib/helpers';

interface FormData {
  assetName: string;
  serialNumber: string;
  categoryId: string;
  condition: string;
  description: string;
  building: string;
  floor: string;
  room: string;
  purchaseDate: string;
  price: string;
  warrantyEndDate: string;
}

const initialForm: FormData = {
  assetName: '',
  serialNumber: '',
  categoryId: '',
  condition: '',
  description: '',
  building: '',
  floor: '',
  room: '',
  purchaseDate: '',
  price: '',
  warrantyEndDate: '',
};

const conditionOptions = [
  { value: 'NEW', label: 'New', desc: 'Brand new, unopened' },
  { value: 'GOOD', label: 'Good', desc: 'Minor wear, fully functional' },
  { value: 'FAIR', label: 'Fair', desc: 'Visible wear, works fine' },
  { value: 'POOR', label: 'Poor', desc: 'Significant wear, may need repair' },
];

export default function AssetFormPage() {
  const router = useRouter();
  const params = useParams();
  const assetId = params?.id as string | undefined;
  const isEdit = !!assetId;

  const [form, setForm] = useState<FormData>(initialForm);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(isEdit);
  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>({});

  useEffect(() => {
    api.get<Category[]>('/api/category').then(setCategories).catch(() => {});
  }, []);

  useEffect(() => {
    if (isEdit && assetId) {
      api.get<Asset>(`/api/assets/${assetId}`)
        .then((asset) => {
          setForm({
            assetName: asset.assetName || '',
            serialNumber: asset.serialNumber || '',
            categoryId: asset.category?.id?.toString() || '',
            condition: asset.condition || '',
            description: asset.description || '',
            building: asset.building || '',
            floor: asset.floor?.toString() || '',
            room: asset.room || '',
            purchaseDate: asset.purchaseDate?.split('T')[0] || '',
            price: asset.price?.toString() || '',
            warrantyEndDate: asset.warrantyEndDate?.split('T')[0] || '',
          });
        })
        .catch(() => toast.error('Failed to load asset'))
        .finally(() => setIsFetching(false));
    }
  }, [isEdit, assetId]);

  const validate = (): boolean => {
    const newErrors: Partial<Record<keyof FormData, string>> = {};
    if (!form.assetName || form.assetName.length < 2) newErrors.assetName = 'Name is required (min 2 chars)';
    if (!form.categoryId) newErrors.categoryId = 'Category is required';
    if (!form.condition) newErrors.condition = 'Condition is required';
    if (form.price && (isNaN(Number(form.price)) || Number(form.price) < 0)) newErrors.price = 'Price must be a positive number';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (field: string, value: string) => {
    const f = field as keyof FormData;
    setForm((prev) => ({ ...prev, [f]: value }));
    if (errors[f]) setErrors((prev) => ({ ...prev, [f]: undefined }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsLoading(true);
    const payload = {
      assetName: form.assetName,
      serialNumber: form.serialNumber || undefined,
      categoryId: Number(form.categoryId),
      condition: form.condition,
      description: form.description || undefined,
      building: form.building || undefined,
      floor: form.floor ? Number(form.floor) : undefined,
      room: form.room || undefined,
      purchaseDate: form.purchaseDate || undefined,
      price: form.price ? Number(form.price) : undefined,
      warrantyEndDate: form.warrantyEndDate || undefined,
    };

    try {
      if (isEdit) {
        await api.put(`/api/assets/${assetId}`, payload);
        toast.success('Asset updated successfully');
      } else {
        await api.post('/api/assets', payload);
        toast.success('Asset created successfully');
      }
      router.push('/assets');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : (isEdit ? 'Failed to update asset' : 'Failed to create asset'));
    } finally {
      setIsLoading(false);
    }
  };

  const warrantyStatus = form.warrantyEndDate ? isWarrantyValid(form.warrantyEndDate) : null;

  if (isFetching) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-8 w-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title={isEdit ? 'Edit Asset' : 'Add New Asset'}
        actions={
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.back()}
              className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-all"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={isLoading}
              className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition-all disabled:opacity-50"
            >
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {isEdit ? 'Update Asset' : 'Save Asset'}
            </button>
          </div>
        }
      />

      <button
        onClick={() => router.back()}
        className="flex items-center gap-1 text-sm text-slate-500 hover:text-indigo-600 mb-6 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </button>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Left Column */}
        <div className="space-y-6">
          {/* Basic Info */}
          <div className="bg-card rounded-2xl border border-border p-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-5">Basic Information</h2>
            <div className="space-y-4">
              <FormInput label="Asset Name" field="assetName" value={form.assetName} error={errors.assetName} onChange={handleChange} placeholder="e.g. MacBook Pro 16 inch" required />
              <FormInput label="Serial Number" field="serialNumber" value={form.serialNumber} error={errors.serialNumber} onChange={handleChange} placeholder="e.g. SN-12345" />
              <div>
                <label className="block text-xs font-medium text-slate-500 uppercase tracking-wide mb-2">
                  Category *
                </label>
                <select
                  value={form.categoryId}
                  onChange={(e) => handleChange('categoryId', e.target.value)}
                  className={`w-full border rounded-xl px-3 py-2.5 text-sm text-slate-700 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none ${
                    errors.categoryId ? 'border-red-300 bg-red-50' : 'border-slate-200'
                  }`}
                >
                  <option value="">Select category</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.icon ? `${c.icon} ` : ''}{c.name}</option>
                  ))}
                </select>
                {errors.categoryId && <p className="text-xs text-red-500 mt-1">{errors.categoryId}</p>}
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 uppercase tracking-wide mb-2">
                  Condition *
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {conditionOptions.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => handleChange('condition', opt.value)}
                      className={`flex flex-col items-start p-3 border rounded-xl text-left transition-all ${
                        form.condition === opt.value
                          ? 'border-indigo-500 bg-indigo-50 ring-2 ring-indigo-500'
                          : 'border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <span className="text-sm font-medium text-slate-900">{opt.label}</span>
                      <span className="text-xs text-slate-500">{opt.desc}</span>
                    </button>
                  ))}
                </div>
                {errors.condition && <p className="text-xs text-red-500 mt-1">{errors.condition}</p>}
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 uppercase tracking-wide mb-2">
                  Description
                </label>
                <textarea
                  value={form.description}
                  onChange={(e) => handleChange('description', e.target.value)}
                  placeholder="Optional description"
                  rows={4}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none resize-none transition-all"
                />
              </div>
            </div>
          </div>

          {/* Location */}
          <div className="bg-card rounded-2xl border border-border p-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-5">Location</h2>
            <div className="space-y-4">
              <FormInput label="Building" field="building" value={form.building} error={errors.building} onChange={handleChange} placeholder="e.g. Main Office" />
              <FormInput label="Floor" field="floor" value={form.floor} error={errors.floor} onChange={handleChange} type="number" placeholder="e.g. 3" />
              <FormInput label="Room" field="room" value={form.room} error={errors.room} onChange={handleChange} placeholder="e.g. Room 301" />
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Purchase Info */}
          <div className="bg-card rounded-2xl border border-border p-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-5">Purchase Information</h2>
            <div className="space-y-4">
              <FormInput label="Purchase Date" field="purchaseDate" value={form.purchaseDate} error={errors.purchaseDate} onChange={handleChange} type="date" />
              <div>
                <label className="block text-xs font-medium text-slate-500 uppercase tracking-wide mb-2">
                  Price
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400">$</span>
                  <input
                    type="number"
                    value={form.price}
                    onChange={(e) => handleChange('price', e.target.value)}
                    placeholder="0.00"
                    min="0"
                    step="0.01"
                    className={`w-full pl-7 pr-4 border rounded-xl py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all ${
                      errors.price ? 'border-red-300 bg-red-50' : 'border-slate-200'
                    }`}
                  />
                </div>
                {errors.price && <p className="text-xs text-red-500 mt-1">{errors.price}</p>}
              </div>
              <FormInput label="Warranty End Date" field="warrantyEndDate" value={form.warrantyEndDate} error={errors.warrantyEndDate} onChange={handleChange} type="date" />
              {warrantyStatus === false && form.warrantyEndDate && (
                <div className="flex items-center gap-2 p-3 bg-red-50 rounded-xl">
                  <AlertTriangle className="h-4 w-4 text-red-500 flex-shrink-0" />
                  <p className="text-xs text-red-600">Warranty already expired</p>
                </div>
              )}
            </div>
          </div>

          {/* Preview */}
          <div className="bg-card rounded-2xl border border-border p-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-5">Preview</h2>
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="font-semibold text-slate-900">
                    {form.assetName || 'Asset Name'}
                  </p>
                  {form.serialNumber && (
                    <p className="text-xs text-slate-400 mt-0.5">{form.serialNumber}</p>
                  )}
                </div>
                {form.condition && <ConditionBadge condition={form.condition} />}
              </div>
              <div className="space-y-2 text-sm text-slate-500">
                {form.categoryId && (
                  <p>
                    {'Category: '}
                    {categories.find((c) => c.id.toString() === form.categoryId)?.name || 'Unknown'}
                  </p>
                )}
                {(form.building || form.room) && (
                  <p>
                    {'Location: '}
                    {[form.building, form.floor && `Floor ${form.floor}`, form.room].filter(Boolean).join(', ')}
                  </p>
                )}
                {form.price && <p>{'Price: '}{formatPrice(Number(form.price))}</p>}
                {form.warrantyEndDate && <p>{'Warranty until: '}{formatShortDate(form.warrantyEndDate)}</p>}
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}

interface FormInputProps {
  label: string;
  field: string;
  value: string;
  error?: string;
  onChange: (field: string, value: string) => void;
  type?: string;
  placeholder?: string;
  required?: boolean;
}

function FormInput({ label, field, value, error, onChange, type = 'text', placeholder, required }: FormInputProps) {
  return (
    <div>
      <label className="block text-xs font-medium text-slate-500 uppercase tracking-wide mb-2">
        {label}{required && ' *'}
      </label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(field, e.target.value)}
        placeholder={placeholder}
        className={`w-full border rounded-xl px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all ${
          error ? 'border-red-300 bg-red-50' : 'border-slate-200'
        }`}
      />
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  );
}
