import { useAuth } from '../../lib/auth';

export default function DashboardPage() {
  const { user } = useAuth();
  return (
    <div className="max-w-7xl mx-auto p-8">
      <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
      <p className="text-slate-600 mt-2">Hola, {user?.name}. Phase 7 conecta los KPIs reales.</p>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-6">
        {['Ventas hoy', 'Ingresos', 'Stock bajo', 'Personal'].map((label) => (
          <div key={label} className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
            <p className="text-xs uppercase tracking-wide text-slate-500">{label}</p>
            <p className="text-3xl font-bold text-slate-900 mt-2">—</p>
          </div>
        ))}
      </div>
    </div>
  );
}
