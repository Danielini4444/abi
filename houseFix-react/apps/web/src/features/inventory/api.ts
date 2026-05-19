import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '../../lib/api';
import type { InventoryItem } from '@housefix/schema';
import { useAuth } from '../../lib/auth';

type ListResponse = { data: InventoryItem[]; page: number; per_page: number; total: number; last_page: number };

export function useInventoryList(q: string, page: number) {
  return useQuery({
    queryKey: ['inventory', q, page],
    queryFn: () => apiFetch<ListResponse>(`/api/inventory?q=${encodeURIComponent(q)}&page=${page}`),
  });
}

export function useInventoryItem(id: number | undefined) {
  return useQuery({
    queryKey: ['inventory', id],
    queryFn: () => apiFetch<InventoryItem>(`/api/inventory/${id}`),
    enabled: id != null,
  });
}

async function postForm(path: string, form: FormData, method: 'POST' | 'PATCH') {
  const access = useAuth.getState().access;
  const res = await fetch(path, {
    method,
    body: form,
    headers: access ? { Authorization: `Bearer ${access}` } : {},
    credentials: 'include',
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? `HTTP ${res.status}`);
  return data;
}

export function useCreateItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (form: FormData) => postForm('/api/inventory', form, 'POST'),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['inventory'] }),
  });
}

export function useUpdateItem(id: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (form: FormData) => postForm(`/api/inventory/${id}`, form, 'PATCH'),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['inventory'] }),
  });
}

export function useDeleteItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => apiFetch(`/api/inventory/${id}`, { method: 'DELETE' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['inventory'] }),
  });
}
