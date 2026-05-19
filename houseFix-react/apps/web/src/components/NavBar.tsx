import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/auth';
import { apiFetch } from '../lib/api';
import { LogOut, User } from 'lucide-react';

const link = ({ isActive }: { isActive: boolean }) =>
  `px-3 py-2 rounded-md text-sm font-medium transition ${
    isActive
      ? 'bg-indigo-600 text-white shadow-md'
      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
  }`;

export default function NavBar() {
  const { user, clear } = useAuth();
  const nav = useNavigate();

  if (!user) return null;
  const isManager = user.role === 'manager';
  const home = isManager ? '/dashboard' : '/pos';

  async function logout() {
    try { await apiFetch('/api/auth/logout', { method: 'POST' }); } catch {}
    clear();
    nav('/login');
  }

  return (
    <nav className="bg-slate-900 border-b border-slate-800 sticky top-0 z-50 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between h-16">
        <div className="flex items-center gap-4">
          <NavLink to={home} className="flex items-center gap-2">
            <div className="bg-indigo-600 p-1.5 rounded text-white">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <span className="font-bold text-xl text-white tracking-tight">House Fix</span>
          </NavLink>
          <div className="hidden sm:flex items-center gap-2 ms-6">
            {isManager && <NavLink to="/dashboard" className={link}>Dashboard</NavLink>}
            <NavLink to="/inventory" className={link}>Inventario</NavLink>
            <NavLink to="/pos" className={link}>Punto de Venta</NavLink>
            <NavLink to="/ai" className={link}>IA · Gemini</NavLink>
            {isManager && <NavLink to="/services" className={link}>Taller</NavLink>}
            {isManager && <NavLink to="/attendance" className={link}>Asistencia</NavLink>}
            {isManager && <NavLink to="/cash-cuts" className={link}>Cortes</NavLink>}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <NavLink to="/profile" className="text-slate-300 hover:text-white text-sm inline-flex items-center gap-1">
            <User className="w-4 h-4" /> {user.name}
          </NavLink>
          <button
            onClick={logout}
            className="text-slate-400 hover:text-white text-sm inline-flex items-center gap-1"
          >
            <LogOut className="w-4 h-4" /> Salir
          </button>
        </div>
      </div>
    </nav>
  );
}
