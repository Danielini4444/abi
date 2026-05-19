import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Download, Check, Clock, X } from 'lucide-react';
import { toast } from 'sonner';
import { apiFetch } from '../../lib/api';
import { useAuth } from '../../lib/auth';

type Row = { id: number; name: string; email: string; today_record: { status: string; check_in: string } | null };

export default function AttendancePage() {
  const qc = useQueryClient();
  const { data = [], isLoading } = useQuery({
    queryKey: ['attendance-today'],
    queryFn: () => apiFetch<Row[]>('/api/attendance/today'),
  });

  const mark = useMutation({
    mutationFn: ({ user_id, status }: { user_id: number; status: string }) =>
      apiFetch('/api/attendance', { method: 'POST', body: JSON.stringify({ user_id, status }) }),
    onSuccess: () => { toast.success('Asistencia registrada'); qc.invalidateQueries({ queryKey: ['attendance-today'] }); },
    onError: (e: any) => toast.error(e.message),
  });

  async function downloadCSV() {
    const access = useAuth.getState().access;
    const res = await fetch('/api/attendance/export.csv', { headers: { Authorization: `Bearer ${access}` }, credentials: 'include' });
    if (!res.ok) { toast.error('Error al descargar'); return; }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'asistencia.csv'; a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="max-w-7xl mx-auto p-6">
      <header className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Asistencia</h1>
          <p className="text-slate-500 text-sm">Registro diario del personal</p>
        </div>
        <button onClick={downloadCSV}
          className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-md font-medium inline-flex items-center gap-2 text-sm">
          <Download className="w-4 h-4" /> Reporte CSV (7 días)
        </button>
      </header>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-700">
            <tr>
              <th className="px-4 py-3 text-left">Colaborador</th>
              <th className="px-4 py-3 text-left">Estado hoy</th>
              <th className="px-4 py-3 w-px">Acción</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && <tr><td colSpan={3} className="p-6 text-center text-slate-500">Cargando…</td></tr>}
            {data.map((emp) => (
              <tr key={emp.id} className="border-t border-slate-100">
                <td className="px-4 py-3">
                  <div className="font-medium text-slate-900">{emp.name}</div>
                  <div className="text-xs text-slate-500">{emp.email}</div>
                </td>
                <td className="px-4 py-3">
                  {emp.today_record ? (
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      emp.today_record.status === 'a_tiempo' ? 'bg-emerald-100 text-emerald-700' :
                      emp.today_record.status === 'retardo' ? 'bg-amber-100 text-amber-700' :
                      'bg-red-100 text-red-700'
                    }`}>
                      {emp.today_record.status === 'a_tiempo' ? 'A tiempo' :
                       emp.today_record.status === 'retardo' ? 'Retardo' : 'Falta'}
                      {' · ' + new Date(emp.today_record.check_in).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  ) : (
                    <span className="text-slate-400 text-xs">Sin registrar</span>
                  )}
                </td>
                <td className="px-4 py-3">
                  {!emp.today_record && (
                    <div className="flex gap-1">
                      <button onClick={() => mark.mutate({ user_id: emp.id, status: 'a_tiempo' })}
                        title="A tiempo" className="p-1.5 rounded hover:bg-emerald-100 text-emerald-700">
                        <Check className="w-4 h-4" />
                      </button>
                      <button onClick={() => mark.mutate({ user_id: emp.id, status: 'retardo' })}
                        title="Retardo" className="p-1.5 rounded hover:bg-amber-100 text-amber-700">
                        <Clock className="w-4 h-4" />
                      </button>
                      <button onClick={() => mark.mutate({ user_id: emp.id, status: 'falta' })}
                        title="Falta" className="p-1.5 rounded hover:bg-red-100 text-red-700">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
