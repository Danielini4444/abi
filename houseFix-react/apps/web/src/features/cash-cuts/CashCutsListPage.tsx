import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { apiFetch } from '../../lib/api';

type Row = {
  id: number; sales_amount: string; expenses_amount: string;
  expected_amount: string; counted_amount: string; difference: string;
  notes: string | null; user: { id: number; name: string } | null; created_at: string;
};

export default function CashCutsListPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['cash-cuts'],
    queryFn: () => apiFetch<{ data: Row[] }>('/api/cash-cuts'),
  });

  function diffColor(d: string) {
    const n = Number(d);
    if (n === 0) return 'bg-blue-100 text-blue-700';
    return n > 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700';
  }

  return (
    <div className="max-w-7xl mx-auto p-6">
      <header className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Cortes de caja</h1>
          <p className="text-slate-500 text-sm">Historial de reconciliaciones</p>
        </div>
        <Link to="/cash-cuts/new"
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md font-medium inline-flex items-center gap-2">
          <Plus className="w-4 h-4" /> Nuevo corte
        </Link>
      </header>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-700">
            <tr>
              <th className="px-4 py-3 text-left">Fecha</th>
              <th className="px-4 py-3 text-left">Responsable</th>
              <th className="px-4 py-3 text-right">Venta</th>
              <th className="px-4 py-3 text-right">Gastos</th>
              <th className="px-4 py-3 text-right">Contado</th>
              <th className="px-4 py-3 text-right">Diferencia</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && <tr><td colSpan={6} className="p-6 text-center text-slate-500">Cargando…</td></tr>}
            {data?.data.map((r) => (
              <tr key={r.id} className="border-t border-slate-100">
                <td className="px-4 py-3">{new Date(r.created_at).toLocaleString('es-MX')}</td>
                <td className="px-4 py-3">{r.user?.name ?? '—'}</td>
                <td className="px-4 py-3 text-right font-mono">${r.sales_amount}</td>
                <td className="px-4 py-3 text-right font-mono">${r.expenses_amount}</td>
                <td className="px-4 py-3 text-right font-mono">${r.counted_amount}</td>
                <td className="px-4 py-3 text-right">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-mono ${diffColor(r.difference)}`}>
                    ${r.difference}
                  </span>
                </td>
              </tr>
            ))}
            {data?.data.length === 0 && (
              <tr><td colSpan={6} className="p-6 text-center text-slate-400">Sin cortes registrados.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
