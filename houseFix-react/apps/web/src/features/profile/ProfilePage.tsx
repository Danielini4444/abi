import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { z } from 'zod';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import {
  updateProfileRequest, changePasswordRequest, deleteAccountRequest,
} from '@housefix/schema';
import { apiFetch } from '../../lib/api';
import { useAuth } from '../../lib/auth';

type UpdateForm = z.infer<typeof updateProfileRequest>;
type PwForm = z.infer<typeof changePasswordRequest>;
type DelForm = z.infer<typeof deleteAccountRequest>;

export default function ProfilePage() {
  const { user, clear } = useAuth();
  const nav = useNavigate();
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const updateForm = useForm<UpdateForm>({
    resolver: zodResolver(updateProfileRequest),
    defaultValues: { name: user?.name ?? '', email: user?.email ?? '' },
  });
  const pwForm = useForm<PwForm>({
    resolver: zodResolver(changePasswordRequest),
    defaultValues: { current_password: '', password: '' },
  });
  const delForm = useForm<DelForm>({
    resolver: zodResolver(deleteAccountRequest),
    defaultValues: { password: '' },
  });

  async function doUpdate(d: UpdateForm) {
    try { await apiFetch('/api/profile', { method: 'PATCH', body: JSON.stringify(d) });
      toast.success('Perfil actualizado'); } catch (e: any) { toast.error(e.message); }
  }
  async function doChangePw(d: PwForm) {
    try { await apiFetch('/api/profile/password', { method: 'PUT', body: JSON.stringify(d) });
      toast.success('Contraseña cambiada — vuelve a iniciar sesión.');
      clear(); nav('/login');
    } catch (e: any) { toast.error(e.message); }
  }
  async function doDelete(d: DelForm) {
    try { await apiFetch('/api/profile', { method: 'DELETE', body: JSON.stringify(d) });
      toast.success('Cuenta eliminada');
      clear(); nav('/login');
    } catch (e: any) { toast.error(e.message); }
  }

  if (!user) return null;

  return (
    <div className="max-w-3xl mx-auto p-6 space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-slate-900">Mi perfil</h1>
        <p className="text-slate-500 text-sm">Administra tu cuenta y credenciales.</p>
      </header>

      <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
        <h2 className="font-semibold text-slate-800 mb-4">Información personal</h2>
        <form className="space-y-3" onSubmit={updateForm.handleSubmit(doUpdate)}>
          <div>
            <label className="text-sm text-slate-700 block mb-1">Nombre</label>
            <input {...updateForm.register('name')}
              className="w-full border border-slate-300 rounded-md p-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" />
          </div>
          <div>
            <label className="text-sm text-slate-700 block mb-1">Correo</label>
            <input type="email" {...updateForm.register('email')}
              className="w-full border border-slate-300 rounded-md p-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" />
          </div>
          <button type="submit" disabled={updateForm.formState.isSubmitting}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm font-medium disabled:opacity-60">
            Guardar
          </button>
        </form>
      </section>

      <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
        <h2 className="font-semibold text-slate-800 mb-4">Cambiar contraseña</h2>
        <form className="space-y-3" onSubmit={pwForm.handleSubmit(doChangePw)}>
          <div>
            <label className="text-sm text-slate-700 block mb-1">Contraseña actual</label>
            <input type="password" {...pwForm.register('current_password')}
              className="w-full border border-slate-300 rounded-md p-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" />
          </div>
          <div>
            <label className="text-sm text-slate-700 block mb-1">Nueva contraseña</label>
            <input type="password" {...pwForm.register('password')}
              className="w-full border border-slate-300 rounded-md p-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" />
            {pwForm.formState.errors.password && <p className="text-xs text-red-600 mt-1">{pwForm.formState.errors.password.message}</p>}
          </div>
          <button type="submit" disabled={pwForm.formState.isSubmitting}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm font-medium disabled:opacity-60">
            Cambiar contraseña
          </button>
        </form>
      </section>

      <section className="bg-white rounded-2xl shadow-sm border border-red-200 p-6">
        <h2 className="font-semibold text-red-700 mb-2">Eliminar cuenta</h2>
        <p className="text-slate-600 text-sm mb-4">Esta acción es irreversible.</p>
        {!confirmingDelete ? (
          <button onClick={() => setConfirmingDelete(true)}
            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md text-sm font-medium">
            Eliminar mi cuenta
          </button>
        ) : (
          <form className="space-y-3" onSubmit={delForm.handleSubmit(doDelete)}>
            <input type="password" placeholder="Confirma con tu contraseña"
              {...delForm.register('password')}
              className="w-full border border-red-300 rounded-md p-2 focus:ring-2 focus:ring-red-500 focus:border-red-500" />
            <div className="flex gap-2">
              <button type="submit" disabled={delForm.formState.isSubmitting}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md text-sm font-medium disabled:opacity-60">
                Eliminar definitivamente
              </button>
              <button type="button" onClick={() => setConfirmingDelete(false)}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-md text-sm">
                Cancelar
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
