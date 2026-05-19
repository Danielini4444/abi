import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Sparkles, Loader2, Copy } from 'lucide-react';
import { toast } from 'sonner';
import { apiFetch } from '../../lib/api';

export default function AiPage() {
  const [prompt, setPrompt] = useState('');
  const ask = useMutation({
    mutationFn: (p: string) => apiFetch<{ model: string; answer: string }>('/api/ai/ask', {
      method: 'POST', body: JSON.stringify({ prompt: p }),
    }),
    onError: (e: any) => toast.error(e.message),
  });

  function copy() {
    if (!ask.data?.answer) return;
    navigator.clipboard.writeText(ask.data.answer);
    toast.success('Copiado');
  }

  return (
    <div className="max-w-3xl mx-auto p-6">
      <header className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg mb-4">
          <Sparkles className="w-7 h-7 text-white" />
        </div>
        <h1 className="text-3xl font-bold text-slate-900">Asistente IA</h1>
        <p className="text-slate-600 mt-1">Powered by Google Gemini</p>
      </header>

      <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
        <label className="block text-sm font-medium text-slate-700 mb-2">Tu pregunta</label>
        <textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} rows={4} maxLength={4000}
          placeholder="Ej: ¿Cómo se cambia la pantalla de un iPhone 11?"
          onKeyDown={(e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && prompt.trim()) ask.mutate(prompt.trim());
          }}
          className="w-full border border-slate-300 rounded-xl p-4 focus:ring-2 focus:ring-indigo-500" />
        <div className="mt-4 flex justify-between items-center">
          <span className="text-xs text-slate-500">
            <kbd className="px-1.5 py-0.5 bg-slate-100 border rounded text-[10px] font-mono">Ctrl</kbd>+
            <kbd className="px-1.5 py-0.5 bg-slate-100 border rounded text-[10px] font-mono">Enter</kbd>
          </span>
          <button onClick={() => prompt.trim() && ask.mutate(prompt.trim())} disabled={ask.isPending || !prompt.trim()}
            className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700
                       text-white font-medium px-6 py-2.5 rounded-xl shadow-md disabled:opacity-50 inline-flex items-center gap-2">
            {ask.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            {ask.isPending ? 'Pensando…' : 'Preguntar'}
          </button>
        </div>
      </section>

      {ask.data && (
        <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 mt-6 animate-in">
          <div className="flex justify-between items-start mb-3">
            <div>
              <p className="text-sm font-semibold text-slate-800">Respuesta</p>
              <p className="text-[11px] text-slate-400 font-mono">{ask.data.model}</p>
            </div>
            <button onClick={copy} className="text-xs text-slate-500 hover:text-indigo-700 inline-flex items-center gap-1">
              <Copy className="w-4 h-4" /> Copiar
            </button>
          </div>
          <div className="whitespace-pre-wrap text-slate-800 leading-relaxed">{ask.data.answer}</div>
        </section>
      )}
    </div>
  );
}
