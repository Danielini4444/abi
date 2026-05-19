import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '../../lib/api';
import type { ServiceCard, ServiceStatus } from '@housefix/schema';

type KanbanResponse = { columns: { pendientes: ServiceCard[]; en_proceso: ServiceCard[]; listos: ServiceCard[] } };

export function useKanban() {
  return useQuery({ queryKey: ['services-kanban'], queryFn: () => apiFetch<KanbanResponse>('/api/services') });
}

export function useService(id: number | undefined) {
  return useQuery({
    queryKey: ['service', id],
    queryFn: () => apiFetch<any>(`/api/services/${id}`),
    enabled: id != null,
  });
}

export function useUpdateStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: ServiceStatus }) =>
      apiFetch(`/api/services/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['services-kanban'] });
      qc.invalidateQueries({ queryKey: ['service'] });
    },
  });
}

export function useCreateService() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: any) => apiFetch<{ id: number }>('/api/services', { method: 'POST', body: JSON.stringify(body) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['services-kanban'] }),
  });
}
