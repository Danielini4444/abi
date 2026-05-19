import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { z } from 'zod';
import { forgotPasswordRequest } from '@housefix/schema';
import { apiFetch } from '../../lib/api';
import GuestShell, { GuestLogo } from '../../components/GuestShell';

type Form = z.infer<typeof forgotPasswordRequest>;

export default function ForgotPasswordPage() {
  const { register, handleSubmit, formState: { errors, isSubmitting, isSubmitSuccessful } } =
    useForm<Form>({ resolver: zodResolver(forgotPasswordRequest), defaultValues: { email: '' } });

  async function onSubmit(data: Form) {
    try {
      await apiFetch('/api/auth/forgot', { method: 'POST', body: JSON.stringify(data), auth: 'none' });
      toast.success('Si el correo existe, recibirás un enlace.');
    } catch (e: any) { toast.error(e.message ?? 'Error'); }
  }

  return (
    <GuestShell>
      <GuestLogo />
      <h1 className="text-2xl font-bold text-slate-900">Recuperar contraseña</h1>
      <p className="text-sm text-slate-500 mt-1">Te enviaremos un enlace a tu correo.</p>

      {isSubmitSuccessful ? (
        <div className="mt-6 p-4 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">
          Si el correo existe en nuestro sistema, recibirás un enlace para restablecer tu contraseña.
        </div>
      ) : (
        <form className="mt-6 space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Correo</label>
            <input type="email" {...register('email')}
              className="w-full border border-slate-300 rounded-md p-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" />
            {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email.message}</p>}
          </div>
          <button type="submit" disabled={isSubmitting}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2 rounded-md font-medium disabled:opacity-60">
            {isSubmitting ? 'Enviando…' : 'Enviar enlace'}
          </button>
        </form>
      )}

      <div className="mt-6 text-center text-sm">
        <Link to="/login" className="text-indigo-600 hover:text-indigo-800">← Volver al inicio</Link>
      </div>
    </GuestShell>
  );
}
