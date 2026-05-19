import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'sonner';
import { z } from 'zod';
import { ArrowLeft } from 'lucide-react';
import { serviceCreateRequest } from '@housefix/schema';
import { useCreateService } from './api';

type Form = z.infer<typeof serviceCreateRequest>;

export default function ServiceCreatePage() {
  const nav = useNavigate();
  const create = useCreateService();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<Form>({
    resolver: zodResolver(serviceCreateRequest),
    defaultValues: {
      client_name: '', client_phone: '', client_email: '',
      device_type: 'Celular', brand_model: '', issue_description: '',
    },
  });

  async function onSubmit(data: Form) {
    try { const res = await create.mutateAsync(data); toast.success(`Servicio #${res.id} creado`); nav('/services'); }
    catch (e: any) { toast.error(e.message); }
  }

  return (
    <div className="max-w-2xl mx-auto p-6">
      <Link to="/services" className="text-slate-600 hover:text-indigo-700 text-sm inline-flex items-center gap-1 mb-4">
        <ArrowLeft className="w-4 h-4" /> Volver al taller
      </Link>
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Nuevo servicio</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-5">
        <fieldset className="space-y-3">
          <legend className="font-semibold text-slate-800">Cliente</legend>
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="block text-sm text-slate-700 mb-1">Nombre *</label>
              <input {...register('client_name')} className="w-full border border-slate-300 rounded-md p-2 focus:ring-2 focus:ring-indigo-500" />
              {errors.client_name && <p className="text-xs text-red-600 mt-1">{errors.client_name.message}</p>}
            </div>
            <div>
              <label className="block text-sm text-slate-700 mb-1">Teléfono *</label>
              <input {...register('client_phone')} className="w-full border border-slate-300 rounded-md p-2 focus:ring-2 focus:ring-indigo-500" />
              {errors.client_phone && <p className="text-xs text-red-600 mt-1">{errors.client_phone.message}</p>}
            </div>
            <div>
              <label className="block text-sm text-slate-700 mb-1">Correo</label>
              <input type="email" {...register('client_email')} className="w-full border border-slate-300 rounded-md p-2 focus:ring-2 focus:ring-indigo-500" />
            </div>
          </div>
        </fieldset>

        <fieldset className="space-y-3">
          <legend className="font-semibold text-slate-800">Equipo</legend>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-slate-700 mb-1">Tipo *</label>
              <select {...register('device_type')} className="w-full border border-slate-300 rounded-md p-2 focus:ring-2 focus:ring-indigo-500">
                <option>Celular</option><option>Tablet</option><option>Laptop</option>
                <option>Computadora</option><option>Otro</option>
              </select>
            </div>
            <div>
              <label className="block text-sm text-slate-700 mb-1">Marca/Modelo *</label>
              <input {...register('brand_model')} className="w-full border border-slate-300 rounded-md p-2 focus:ring-2 focus:ring-indigo-500" />
            </div>
            <div className="col-span-2">
              <label className="block text-sm text-slate-700 mb-1">Descripción del problema *</label>
              <textarea rows={4} {...register('issue_description')} className="w-full border border-slate-300 rounded-md p-2 focus:ring-2 focus:ring-indigo-500" />
            </div>
          </div>
        </fieldset>

        <div className="flex justify-end gap-2 pt-4 border-t">
          <Link to="/services" className="px-4 py-2 text-slate-700 hover:bg-slate-100 rounded-md">Cancelar</Link>
          <button type="submit" disabled={isSubmitting}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md font-medium disabled:opacity-60">
            {isSubmitting ? 'Guardando…' : 'Registrar servicio'}
          </button>
        </div>
      </form>
    </div>
  );
}
