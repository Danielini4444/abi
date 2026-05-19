import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { loginRequest, type LoginRequest, type LoginResponse } from '@housefix/schema';
import { apiFetch } from '../../lib/api';
import { useAuth } from '../../lib/auth';
import GuestShell, { GuestLogo } from '../../components/GuestShell';

export default function LoginPage() {
  const nav = useNavigate();
  const setSession = useAuth((s) => s.setSession);
  const setPending = useAuth((s) => s.setPending2FA);

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginRequest>({
    resolver: zodResolver(loginRequest),
    defaultValues: { email: '', password: '' },
  });

  async function onSubmit(data: LoginRequest) {
    try {
      const res = await apiFetch<LoginResponse>('/api/auth/login', {
        method: 'POST', body: JSON.stringify(data), auth: 'none',
      });
      if (res.kind === 'pending2fa') {
        setPending(res.pending2fa);
        toast.success('Código enviado a tu correo');
        nav('/verify');
      } else {
        setSession(res.access, res.user);
        nav(res.user.role === 'manager' ? '/dashboard' : '/pos');
      }
    } catch (e: any) {
      toast.error(e.message ?? 'Error de inicio de sesión');
    }
  }

  return (
    <GuestShell>
      <GuestLogo />
      <h1 className="text-2xl font-bold text-slate-900">Iniciar sesión</h1>
      <p className="text-sm text-slate-500 mt-1">Ingresa con tu cuenta del taller.</p>

      <form className="mt-6 space-y-4" onSubmit={handleSubmit(onSubmit)}>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Correo</label>
          <input
            type="email" autoComplete="email"
            {...register('email')}
            className="w-full border border-slate-300 rounded-md p-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          />
          {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Contraseña</label>
          <input
            type="password" autoComplete="current-password"
            {...register('password')}
            className="w-full border border-slate-300 rounded-md p-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          />
          {errors.password && <p className="text-xs text-red-600 mt-1">{errors.password.message}</p>}
        </div>
        <button
          type="submit" disabled={isSubmitting}
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2 rounded-md font-medium disabled:opacity-60"
        >
          {isSubmitting ? 'Entrando…' : 'Entrar'}
        </button>
      </form>

      <div className="mt-6 text-center text-sm">
        <Link to="/forgot" className="text-indigo-600 hover:text-indigo-800">
          ¿Olvidaste tu contraseña?
        </Link>
      </div>
    </GuestShell>
  );
}
