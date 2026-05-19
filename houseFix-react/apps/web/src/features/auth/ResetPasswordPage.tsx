import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { z } from 'zod';
import { resetPasswordRequest } from '@housefix/schema';
import { apiFetch } from '../../lib/api';
import GuestShell, { GuestLogo } from '../../components/GuestShell';

type Form = z.infer<typeof resetPasswordRequest>;

export default function ResetPasswordPage() {
  const [params] = useSearchParams();
  const nav = useNavigate();
  const token = params.get('token') ?? '';

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<Form>({
    resolver: zodResolver(resetPasswordRequest),
    defaultValues: { token, password: '' },
  });

  async function onSubmit(data: Form) {
    try {
      await apiFetch('/api/auth/reset', { method: 'POST', body: JSON.stringify(data), auth: 'none' });
      toast.success('Contraseña actualizada — inicia sesión.');
      nav('/login');
    } catch (e: any) { toast.error(e.message ?? 'Error'); }
  }

  if (!token) {
    return (
      <GuestShell>
        <GuestLogo />
        <p className="text-red-700">Token de restablecimiento faltante.</p>
      </GuestShell>
    );
  }

  return (
    <GuestShell>
      <GuestLogo />
      <h1 className="text-2xl font-bold text-slate-900">Nueva contraseña</h1>
      <form className="mt-6 space-y-4" onSubmit={handleSubmit(onSubmit)}>
        <input type="hidden" {...register('token')} value={token} />
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Nueva contraseña</label>
          <input type="password" autoComplete="new-password" {...register('password')}
            className="w-full border border-slate-300 rounded-md p-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" />
          {errors.password && <p className="text-xs text-red-600 mt-1">{errors.password.message}</p>}
        </div>
        <button type="submit" disabled={isSubmitting}
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2 rounded-md font-medium disabled:opacity-60">
          {isSubmitting ? 'Guardando…' : 'Guardar'}
        </button>
      </form>
    </GuestShell>
  );
}
