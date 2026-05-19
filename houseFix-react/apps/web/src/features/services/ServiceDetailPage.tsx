import { useParams, Link } from 'react-router-dom';
import { useRef } from 'react';
import { useReactToPrint } from 'react-to-print';
import { ArrowLeft, Printer } from 'lucide-react';
import { useService } from './api';
import { SERVICE_STATUS_LABELS } from '@housefix/schema';

export default function ServiceDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data, isLoading } = useService(Number(id));
  const printRef = useRef<HTMLDivElement>(null);
  const handlePrint = useReactToPrint({ contentRef: printRef, documentTitle: `servicio-${id}` });

  if (isLoading) return <div className="p-8">Cargando…</div>;
  if (!data) return <div className="p-8">No encontrado.</div>;

  return (
    <div className="max-w-3xl mx-auto p-6">
      <div className="flex items-center justify-between mb-4">
        <Link to="/services" className="text-slate-600 hover:text-indigo-700 text-sm inline-flex items-center gap-1">
          <ArrowLeft className="w-4 h-4" /> Volver
        </Link>
        <button onClick={() => handlePrint()}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm font-medium inline-flex items-center gap-2">
          <Printer className="w-4 h-4" /> Imprimir / PDF
        </button>
      </div>

      <div ref={printRef} className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
        <header className="flex justify-between items-start pb-4 border-b">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Servicio #{data.id}</h1>
            <p className="text-sm text-slate-500 mt-1">
              Recibido: {data.received_date ? new Date(data.received_date).toLocaleString('es-MX') : '—'}
            </p>
          </div>
          <span className="px-3 py-1 rounded-full bg-indigo-100 text-indigo-700 text-xs font-semibold">
            {SERVICE_STATUS_LABELS[data.status as keyof typeof SERVICE_STATUS_LABELS]}
          </span>
        </header>

        <section className="mt-6 grid grid-cols-2 gap-6">
          <div>
            <h2 className="text-xs uppercase tracking-wide text-slate-500 mb-2">Cliente</h2>
            <p className="font-semibold text-slate-900">{data.client?.name ?? '—'}</p>
            <p className="text-sm text-slate-600">{data.client?.phone ?? ''}</p>
          </div>
          <div>
            <h2 className="text-xs uppercase tracking-wide text-slate-500 mb-2">Técnico</h2>
            <p className="font-semibold text-slate-900">{data.technician?.name ?? '—'}</p>
          </div>
          <div>
            <h2 className="text-xs uppercase tracking-wide text-slate-500 mb-2">Equipo</h2>
            <p className="font-semibold text-slate-900">{data.device_type}</p>
            <p className="text-sm text-slate-600">{data.brand_model}</p>
          </div>
          <div>
            <h2 className="text-xs uppercase tracking-wide text-slate-500 mb-2">Costo total</h2>
            <p className="font-mono text-xl">${data.total_cost}</p>
          </div>
        </section>

        <section className="mt-6">
          <h2 className="text-xs uppercase tracking-wide text-slate-500 mb-2">Descripción del problema</h2>
          <p className="text-slate-800 whitespace-pre-wrap">{data.issue_description}</p>
        </section>

        {data.diagnosis && (
          <section className="mt-6">
            <h2 className="text-xs uppercase tracking-wide text-slate-500 mb-2">Diagnóstico</h2>
            <p className="text-slate-800 whitespace-pre-wrap">{data.diagnosis}</p>
          </section>
        )}
      </div>
    </div>
  );
}
