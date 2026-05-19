import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Search, Trash2, ShoppingCart } from 'lucide-react';
import { toast } from 'sonner';
import type { PosProduct } from '@housefix/schema';
import { apiFetch } from '../../lib/api';
import { useCart } from './cartStore';

export default function POSPage() {
  const [search, setSearch] = useState('');
  const qc = useQueryClient();
  const { data: products = [], isLoading } = useQuery({
    queryKey: ['pos-products'],
    queryFn: () => apiFetch<PosProduct[]>('/api/pos/products'),
  });
  const cart = useCart();

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return products;
    return products.filter((p) =>
      p.name.toLowerCase().includes(q) || p.sku?.toLowerCase().includes(q),
    );
  }, [products, search]);

  const checkout = useMutation({
    mutationFn: () => apiFetch<{ sale_id: string; total: string; item_count: number }>('/api/pos/checkout', {
      method: 'POST',
      body: JSON.stringify({ items: cart.lines.map((l) => ({ id: l.product.id, quantity: l.quantity })) }),
    }),
    onSuccess: (res) => {
      toast.success(`Venta #${res.sale_id.slice(0, 8)} — $${res.total}`);
      cart.clear();
      qc.invalidateQueries({ queryKey: ['pos-products'] });
      qc.invalidateQueries({ queryKey: ['inventory'] });
    },
    onError: (e: any) => toast.error(e.message),
  });

  return (
    <div className="max-w-7xl mx-auto p-4 grid grid-cols-1 lg:grid-cols-3 gap-4 h-[calc(100vh-4rem)]">
      <section className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-200 flex flex-col overflow-hidden">
        <div className="p-4 border-b border-slate-200">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input autoFocus value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar producto…"
              className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-indigo-500" />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {isLoading && <p className="text-slate-500 col-span-full text-center py-10">Cargando…</p>}
          {filtered.map((p) => (
            <button key={p.id}
              onClick={() => cart.add(p)}
              className="text-left bg-slate-50 hover:bg-indigo-50 border border-slate-200 rounded-lg p-3 transition active:scale-95">
              {p.image_url ? (
                <img src={p.image_url} alt="" className="w-full h-24 object-cover rounded mb-2" />
              ) : (
                <div className="w-full h-24 bg-indigo-100 text-indigo-700 rounded mb-2 flex items-center justify-center text-2xl font-bold">
                  {p.name.charAt(0).toUpperCase()}
                </div>
              )}
              <p className="font-medium text-slate-900 text-sm truncate">{p.name}</p>
              <p className="text-indigo-600 font-mono text-sm">${p.price}</p>
              <p className="text-xs text-slate-400">Stock: {p.quantity}</p>
            </button>
          ))}
          {!isLoading && filtered.length === 0 && (
            <p className="text-slate-500 col-span-full text-center py-10">Sin productos.</p>
          )}
        </div>
      </section>

      <aside className="bg-white rounded-2xl shadow-sm border border-slate-200 flex flex-col overflow-hidden">
        <header className="p-4 border-b border-slate-200 flex items-center gap-2">
          <ShoppingCart className="w-5 h-5 text-indigo-600" />
          <h2 className="font-semibold text-slate-900">Carrito ({cart.totalItems()})</h2>
        </header>
        <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
          {cart.lines.length === 0 && (
            <p className="text-slate-400 text-sm text-center p-6">Agrega productos para empezar.</p>
          )}
          {cart.lines.map((l) => (
            <div key={l.product.id} className="flex items-center justify-between gap-2 p-3">
              <div className="flex-1 min-w-0">
                <p className="font-medium text-slate-900 text-sm truncate">{l.product.name}</p>
                <p className="text-xs text-slate-500">{l.quantity} × ${l.product.price}</p>
              </div>
              <p className="font-mono text-sm">${(Number(l.product.price) * l.quantity).toFixed(2)}</p>
              <button onClick={() => cart.remove(l.product.id)} className="text-slate-400 hover:text-red-600">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
        <footer className="border-t border-slate-200 p-4 space-y-3 bg-slate-50">
          <div className="flex justify-between text-lg font-bold">
            <span>Total</span>
            <span className="font-mono">${cart.totalAmount().toFixed(2)}</span>
          </div>
          <button
            disabled={cart.lines.length === 0 || checkout.isPending}
            onClick={() => checkout.mutate()}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-md font-semibold disabled:opacity-50">
            {checkout.isPending ? 'Procesando…' : 'Completar venta'}
          </button>
        </footer>
      </aside>
    </div>
  );
}
