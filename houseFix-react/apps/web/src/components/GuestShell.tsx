import type { PropsWithChildren } from 'react';

export default function GuestShell({ children }: PropsWithChildren) {
  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 opacity-20"
        style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.15) 1px, transparent 0)', backgroundSize: '20px 20px' }} />
      <div className="relative w-full max-w-md">
        <div className="h-1.5 rounded-t-2xl bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500" />
        <div className="bg-white rounded-b-2xl shadow-2xl p-8">
          {children}
        </div>
        <p className="text-center text-xs text-slate-500 mt-4">
          © {new Date().getFullYear()} House Fix
        </p>
      </div>
    </div>
  );
}

export function GuestLogo() {
  return (
    <div className="flex items-center gap-2 mb-6">
      <div className="bg-indigo-600 p-1.5 rounded text-white">
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      </div>
      <span className="font-bold text-xl text-slate-900 tracking-tight">House Fix</span>
    </div>
  );
}
