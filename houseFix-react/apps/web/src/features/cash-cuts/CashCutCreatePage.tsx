import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { ArrowLeft } from 'lucide-react';
import { apiFetch } from '../../lib/api';

export default function CashCutCreatePage() {
  const nav = useNavigate();
  const qc = useQueryClient();
  const { data } = useQuery({
    queryKey: ['today-sales'],
    queryFn: () => apiFetch<{ sales_today: string }>('/api/cash-cuts/today-sales'),
  });
  const sales = Number(data?.sales_today ?? 0);
  const [expenses, setExpenses] = useState('0');
  const [counted, setCounted] = useState('0');
  const [notes, setNotes] = useState('');

  const expected = sales - Number(expenses || 0);
  const difference = Number(counted || 0) - expected;

  const save = useMutation({
    mutationFn: () => apiFetch('/api/cash-cuts', {
      method: 'POST',
      body: JSON.stringify({ expenses_amount: Number(expenses), counted_amount: Number(counted), notes: notes || undefined }),
    }),
    onSuccess: () => {
      toast.success('Corte de caja registrado');
      qc.invalidateQueries({ queryKey: ['cash-cuts'] });
      nav('/cash-cuts');
    },
    onError: (e: any) => toast.error(e.message),
  });

  return (
    <div className="max-w-2xl mx-auto p-6">
      <Link to="/cash-cuts" className="text-slate-600 hover:text-indigo-700 text-sm inline-flex items-center gap-1 mb-4">
        <ArrowLeft className="w-4 h-4" /> Volver
      </Link>
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Nuevo corte de caja</h1>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-slate-50 rounded-lg p-4">
            <p className="text-xs uppercase tracking-wide text-slate-500">Ventas del sistema</p>
            <p className="text-2xl font-bold font-mono">${sales.toFixed(2)}</p>
          </div>
          <div className="bg-slate-50 rounded-lg p-4">
            <p className="text-xs uppercase tracking-wide text-slate-500">Esperado en caja</p>
            <p className="text-2xl font-bold font-mono">${expected.toFixed(2)}</p>
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Gastos / Anticipos</label>
          <input type="number" step="0.01" value={expenses} onChange={(e) => setExpenses(e.target.value)}
            className="w-full border border-slate-300 rounded-md p-2 font-mono focus:ring-2 focus:ring-indigo-500" />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Efectivo contado *</label>
          <input type="number" step="0.01" value={counted} onChange={(e) => setCounted(e.target.value)}
            className="w-full border border-slate-300 rounded-md p-2 text-2xl font-mono focus:ring-2 focus:ring-indigo-500" />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Notas</label>
          <textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)}
            className="w-full border border-slate-300 rounded-md p-2 focus:ring-2 focus:ring-indigo-500" />
        </div>
        <div className={`p-4 rounded-lg ${difference === 0 ? 'bg-blue-50' : difference > 0 ? 'bg-emerald-50' : 'bg-red-50'}`}>
          <p className="text-xs uppercase tracking-wide text-slate-500">Diferencia</p>
          <p className="text-3xl font-bold font-mono">${difference.toFixed(2)}</p>
        </div>
        <button onClick={() => save.mutate()} disabled={save.isPending}
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-md font-semibold disabled:opacity-50">
          {save.isPending ? 'Guardando…' : 'Cerrar caja'}
        </button>
      </div>
    </div>
  );
}
