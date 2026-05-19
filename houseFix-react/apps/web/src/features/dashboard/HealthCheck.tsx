import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '../../lib/api.js';
import { Link } from 'react-router-dom';

type Health = { ok: boolean; time: string };

export default function HealthCheck() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['health'],
    queryFn: () => apiFetch<Health>('/api/health'),
  });

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="bg-white rounded-2xl shadow-md border border-slate-200 p-8 max-w-md w-full">
        <h1 className="text-xl font-bold text-slate-900">API health</h1>
        <p className="text-slate-500 text-sm mt-1">Phase 0 connectivity check.</p>

        <div className="mt-4 p-4 rounded-lg bg-slate-50 border border-slate-200 font-mono text-sm">
          {isLoading && 'Loading…'}
          {error && (
            <span className="text-red-600">Error: {(error as Error).message}</span>
          )}
          {data && (
            <pre className="text-emerald-700">{JSON.stringify(data, null, 2)}</pre>
          )}
        </div>

        <p className="mt-6">
          <Link to="/login" className="text-indigo-600 hover:text-indigo-800 text-sm">
            ← back to login
          </Link>
        </p>
      </div>
    </div>
  );
}
