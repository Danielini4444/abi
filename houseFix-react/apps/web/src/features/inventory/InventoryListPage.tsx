import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Trash2, Edit, Search } from 'lucide-react';
import { toast } from 'sonner';
import { useInventoryList, useDeleteItem } from './api';

export default function InventoryListPage() {
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const { data, isLoading } = useInventoryList(q, page);
  const del = useDeleteItem();

  async function confirmDelete(id: number, name: string) {
    if (!confirm(`¿Eliminar "${name}" del catálogo?`)) return;
    try { await del.mutateAsync(id); toast.success('Producto eliminado'); }
    catch (e: any) { toast.error(e.message); }
  }

  return (
    <div className="max-w-7xl mx-auto p-6">
      <header className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Inventario</h1>
          <p className="text-slate-500 text-sm">{data?.total ?? 0} productos activos</p>
        </div>
        <Link to="/inventory/new"
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md font-medium inline-flex items-center gap-2">
          <Plus className="w-4 h-4" /> Nuevo
        </Link>
      </header>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-200">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }}
              placeholder="Buscar por nombre, SKU o descripción…"
              className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-md text-sm focus:ring-2 focus:ring-indigo-500" />
          </div>
        </div>
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-slate-700 text-xs uppercase tracking-wide">
            <tr>
              <th className="px-4 py-3 text-left">Producto</th>
              <th className="px-4 py-3 text-left">SKU</th>
              <th className="px-4 py-3 text-right">Precio</th>
              <th className="px-4 py-3 text-right">Stock</th>
              <th className="px-4 py-3 w-px"></th>
            </tr>
          </thead>
          <tbody>
            {isLoading && <tr><td colSpan={5} className="px-4 py-10 text-center text-slate-500">Cargando…</td></tr>}
            {data?.data.map((it) => {
              const low = it.quantity <= it.min_stock;
              const out = it.quantity === 0;
              return (
                <tr key={it.id} className="border-t border-slate-100 hover:bg-slate-50">
                  <td className="px-4 py-3 flex items-center gap-3">
                    {it.image_url ? (
                      <img src={it.image_url} alt="" className="w-10 h-10 rounded object-cover" />
                    ) : (
                      <div className="w-10 h-10 rounded bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center">
                        {it.name.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div>
                      <div className="font-medium text-slate-900">{it.name}</div>
                      {it.description && <div className="text-xs text-slate-500 truncate max-w-md">{it.description}</div>}
                    </div>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-500">{it.sku ?? '—'}</td>
                  <td className="px-4 py-3 text-right font-mono">${it.price}</td>
                  <td className="px-4 py-3 text-right">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                      out ? 'bg-red-100 text-red-700' :
                      low ? 'bg-amber-100 text-amber-700' :
                      'bg-emerald-100 text-emerald-700'}`}>
                      {it.quantity} {out ? '· Agotado' : low ? '· Bajo' : ''}
                    </span>
                  </td>
                  <td className="px-4 py-3 flex gap-2">
                    <Link to={`/inventory/${it.id}/edit`} className="text-slate-600 hover:text-indigo-600">
                      <Edit className="w-4 h-4" />
                    </Link>
                    <button onClick={() => confirmDelete(it.id, it.name)} className="text-slate-600 hover:text-red-600">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              );
            })}
            {data && data.data.length === 0 && <tr><td colSpan={5} className="px-4 py-10 text-center text-slate-500">Sin productos.</td></tr>}
          </tbody>
        </table>
        {data && data.last_page > 1 && (
          <div className="p-4 flex justify-between items-center text-sm border-t border-slate-200">
            <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}
              className="px-3 py-1 border rounded disabled:opacity-50">← Anterior</button>
            <span>Página {page} de {data.last_page}</span>
            <button onClick={() => setPage((p) => Math.min(data.last_page, p + 1))} disabled={page === data.last_page}
              className="px-3 py-1 border rounded disabled:opacity-50">Siguiente →</button>
          </div>
        )}
      </div>
    </div>
  );
}
