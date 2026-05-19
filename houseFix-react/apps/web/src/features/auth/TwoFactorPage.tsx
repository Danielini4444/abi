import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate, Navigate } from 'react-router-dom';
import { toast } from 'sonner';
import { twoFactorVerifyRequest, type TwoFactorVerifyRequest } from '@housefix/schema';
import { apiFetch } from '../../lib/api';
import { useAuth } from '../../lib/auth';
import GuestShell, { GuestLogo } from '../../components/GuestShell';

export default function TwoFactorPage() {
  const nav = useNavigate();
  const { pending2fa, user, setSession } = useAuth();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<TwoFactorVerifyRequest>({
    resolver: zodResolver(twoFactorVerifyRequest),
    defaultValues: { code: '' },
  });

  if (!pending2fa && !user) return <Navigate to="/login" replace />;

  async function onSubmit(data: TwoFactorVerifyRequest) {
    try {
      const res = await apiFetch<{ access: string; user: any }>('/api/auth/2fa/verify', {
        method: 'POST', body: JSON.stringify(data), auth: 'pending2fa',
      });
      setSession(res.access, res.user);
      nav(res.user.role === 'manager' ? '/dashboard' : '/pos');
    } catch (e: any) {
      toast.error(e.message ?? 'Código inválido');
    }
  }

  async function resend() {
    try { await apiFetch('/api/auth/2fa/resend', { method: 'POST', auth: 'pending2fa' });
      toast.success('Código reenviado');
    } catch (e: any) { toast.error(e.message ?? 'Error al reenviar'); }
  }

  return (
    <GuestShell>
      <GuestLogo />
      <h1 className="text-2xl font-bold text-slate-900">Verificación en dos pasos</h1>
      <p className="text-sm text-slate-500 mt-1">Te enviamos un código de 6 dígitos a tu correo.</p>

      <form className="mt-6 space-y-4" onSubmit={handleSubmit(onSubmit)}>
        <input
          type="text" inputMode="numeric" pattern="\d{6}" maxLength={6} autoFocus
          {...register('code')}
          className="w-full text-center tracking-[0.5em] text-2xl font-mono border border-slate-300 rounded-md p-3 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          placeholder="••••••"
        />
        {errors.code && <p className="text-xs text-red-600">{errors.code.message}</p>}
        <button type="submit" disabled={isSubmitting}
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2 rounded-md font-medium disabled:opacity-60">
          {isSubmitting ? 'Verificando…' : 'Verificar'}
        </button>
      </form>

      <div className="mt-6 text-center text-sm">
        <button onClick={resend} className="text-indigo-600 hover:text-indigo-800">
          Reenviar código
        </button>
      </div>
    </GuestShell>
  );
}
