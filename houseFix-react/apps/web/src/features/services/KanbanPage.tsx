import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { SERVICE_STATUS_LABELS, type ServiceCard, type ServiceStatus } from '@housefix/schema';
import { useKanban, useUpdateStatus } from './api';
import { toast } from 'sonner';

const NEXT: Partial<Record<ServiceStatus, ServiceStatus>> = {
  recibido: 'revision',
  revision: 'reparado',
  espera_refaccion: 'reparado',
  reparado: 'entregado',
};

const COL_META = {
  pendientes: { title: 'Por revisar', tone: 'bg-slate-100 text-slate-700 border-slate-200' },
  en_proceso: { title: 'En reparación', tone: 'bg-blue-50 text-blue-700 border-blue-200' },
  listos: { title: 'Listos para entrega', tone: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
} as const;

function Card({ card }: { card: ServiceCard }) {
  const update = useUpdateStatus();
  const next = NEXT[card.status];

  async function advance() {
    if (!next) return;
    try { await update.mutateAsync({ id: card.id, status: next }); toast.success('Estado actualizado'); }
    catch (e: any) { toast.error(e.message); }
  }

  return (
    <div className="bg-white rounded-lg border border-slate-200 p-3 shadow-sm hover:shadow-md transition">
      <div className="flex justify-between items-start mb-2">
        <Link to={`/services/${card.id}`} className="text-sm font-bold text-slate-900 hover:text-indigo-700">
          #{card.id} · {card.device_type}
        </Link>
      </div>
      <p className="text-xs text-slate-600 line-clamp-2 mb-2">{card.brand_model}</p>
      <p className="text-xs text-slate-500 line-clamp-2 italic">"{card.issue_description}"</p>
      <div className="mt-3 pt-3 border-t border-slate-100 flex justify-between items-center text-xs">
        <span className="text-slate-600">{card.client?.name ?? 'Sin cliente'}</span>
        {next && (
          <button onClick={advance} disabled={update.isPending}
            className="text-indigo-600 hover:text-indigo-800 font-medium">
            → {SERVICE_STATUS_LABELS[next]}
          </button>
        )}
      </div>
    </div>
  );
}

export default function KanbanPage() {
  const { data, isLoading } = useKanban();

  return (
    <div className="max-w-7xl mx-auto p-6">
      <header className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Taller</h1>
          <p className="text-slate-500 text-sm">Tablero de servicios activos</p>
        </div>
        <Link to="/services/new"
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md font-medium inline-flex items-center gap-2">
          <Plus className="w-4 h-4" /> Nuevo servicio
        </Link>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {(['pendientes', 'en_proceso', 'listos'] as const).map((col) => {
          const cards = data?.columns[col] ?? [];
          const meta = COL_META[col];
          return (
            <div key={col} className={`rounded-lg border ${meta.tone} p-3 min-h-[60vh]`}>
              <div className="flex justify-between items-center mb-3">
                <h2 className="font-semibold">{meta.title}</h2>
                <span className="text-xs bg-white px-2 py-0.5 rounded-full">{cards.length}</span>
              </div>
              <div className="space-y-2">
                {isLoading && <p className="text-xs text-slate-400 text-center py-4">Cargando…</p>}
                {cards.map((c) => <Card key={c.id} card={c} />)}
                {!isLoading && cards.length === 0 && <p className="text-xs text-slate-400 text-center py-4">Vacío</p>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
