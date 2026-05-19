import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { z } from 'zod';
import { ArrowLeft } from 'lucide-react';
import { employeeCreateRequest } from '@housefix/schema';
import { apiFetch } from '../../lib/api';

type Form = z.infer<typeof employeeCreateRequest>;

export default function EmployeeCreatePage() {
  const nav = useNavigate();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<Form>({
    resolver: zodResolver(employeeCreateRequest),
    defaultValues: { name: '', email: '', password: '' },
  });

  async function onSubmit(data: Form) {
    try {
      await apiFetch('/api/employees', { method: 'POST', body: JSON.stringify(data) });
      toast.success('Empleado registrado');
      nav('/dashboard');
    } catch (e: any) { toast.error(e.message); }
  }

  return (
    <div className="max-w-md mx-auto p-6">
      <Link to="/dashboard" className="text-slate-600 hover:text-indigo-700 text-sm inline-flex items-center gap-1 mb-4">
        <ArrowLeft className="w-4 h-4" /> Volver
      </Link>
      <h1 className="text-2xl font-bold text-slate-900 mb-2">Nuevo empleado</h1>
      <p className="text-sm text-slate-500 mb-6">Personal operativo (caja, inventario).</p>

      <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Nombre completo</label>
          <input {...register('name')} className="w-full border border-slate-300 rounded-md p-2 focus:ring-2 focus:ring-indigo-500" />
          {errors.name && <p className="text-xs text-red-600 mt-1">{errors.name.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Correo</label>
          <input type="email" {...register('email')} className="w-full border border-slate-300 rounded-md p-2 focus:ring-2 focus:ring-indigo-500" />
          {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Contraseña inicial</label>
          <input type="password" {...register('password')} className="w-full border border-slate-300 rounded-md p-2 focus:ring-2 focus:ring-indigo-500" />
          {errors.password && <p className="text-xs text-red-600 mt-1">{errors.password.message}</p>}
        </div>
        <button type="submit" disabled={isSubmitting}
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2 rounded-md font-medium disabled:opacity-60">
          {isSubmitting ? 'Guardando…' : 'Registrar'}
        </button>
      </form>
    </div>
  );
}
