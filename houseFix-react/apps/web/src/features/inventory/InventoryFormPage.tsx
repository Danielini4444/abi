import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { toast } from 'sonner';
import { ArrowLeft } from 'lucide-react';
import { useCreateItem, useUpdateItem, useInventoryItem } from './api';

export default function InventoryFormPage() {
  const { id } = useParams<{ id: string }>();
  const isEdit = !!id;
  const nav = useNavigate();
  const create = useCreateItem();
  const update = useUpdateItem(Number(id));
  const { data: existing } = useInventoryItem(isEdit ? Number(id) : undefined);

  const [form, setForm] = useState({ name: '', sku: '', description: '', price: '', buy_price: '', quantity: '', min_stock: '5' });
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  useEffect(() => {
    if (existing) {
      setForm({
        name: existing.name,
        sku: existing.sku ?? '',
        description: existing.description ?? '',
        price: existing.price,
        buy_price: existing.buy_price ?? '0.00',
        quantity: String(existing.quantity),
        min_stock: String(existing.min_stock),
      });
      setPreview(existing.image_url);
    }
  }, [existing]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    if (image) fd.append('image', image);
    try {
      if (isEdit) await update.mutateAsync(fd);
      else await create.mutateAsync(fd);
      toast.success(isEdit ? 'Producto actualizado' : 'Producto creado');
      nav('/inventory');
    } catch (e: any) { toast.error(e.message); }
  }

  return (
    <div className="max-w-2xl mx-auto p-6">
      <Link to="/inventory" className="text-slate-600 hover:text-indigo-700 text-sm inline-flex items-center gap-1 mb-4">
        <ArrowLeft className="w-4 h-4" /> Volver al inventario
      </Link>
      <h1 className="text-2xl font-bold text-slate-900 mb-6">{isEdit ? 'Editar producto' : 'Nuevo producto'}</h1>

      <form onSubmit={onSubmit} className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <label className="block text-sm font-medium text-slate-700 mb-1">Nombre *</label>
            <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full border border-slate-300 rounded-md p-2 focus:ring-2 focus:ring-indigo-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">SKU</label>
            <input value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })}
              className="w-full border border-slate-300 rounded-md p-2 focus:ring-2 focus:ring-indigo-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Precio venta *</label>
            <input required type="number" step="0.01" min="0" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })}
              className="w-full border border-slate-300 rounded-md p-2 focus:ring-2 focus:ring-indigo-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Precio compra</label>
            <input type="number" step="0.01" min="0" value={form.buy_price} onChange={(e) => setForm({ ...form, buy_price: e.target.value })}
              className="w-full border border-slate-300 rounded-md p-2 focus:ring-2 focus:ring-indigo-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Cantidad *</label>
            <input required type="number" min="0" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })}
              className="w-full border border-slate-300 rounded-md p-2 focus:ring-2 focus:ring-indigo-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Stock mínimo</label>
            <input type="number" min="1" value={form.min_stock} onChange={(e) => setForm({ ...form, min_stock: e.target.value })}
              className="w-full border border-slate-300 rounded-md p-2 focus:ring-2 focus:ring-indigo-500" />
          </div>
          <div className="col-span-2">
            <label className="block text-sm font-medium text-slate-700 mb-1">Descripción</label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={3} className="w-full border border-slate-300 rounded-md p-2 focus:ring-2 focus:ring-indigo-500" />
          </div>
          <div className="col-span-2">
            <label className="block text-sm font-medium text-slate-700 mb-1">Imagen</label>
            <input type="file" accept="image/jpeg,image/png,image/webp"
              onChange={(e) => {
                const f = e.target.files?.[0] ?? null;
                setImage(f);
                if (f) setPreview(URL.createObjectURL(f));
              }}
              className="text-sm" />
            {preview && <img src={preview} alt="preview" className="mt-2 w-32 h-32 object-cover rounded border" />}
          </div>
        </div>
        <div className="flex justify-end gap-2 pt-4 border-t">
          <Link to="/inventory" className="px-4 py-2 text-slate-700 hover:bg-slate-100 rounded-md">Cancelar</Link>
          <button type="submit" disabled={create.isPending || update.isPending}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md font-medium disabled:opacity-60">
            {create.isPending || update.isPending ? 'Guardando…' : 'Guardar'}
          </button>
        </div>
      </form>
    </div>
  );
}
