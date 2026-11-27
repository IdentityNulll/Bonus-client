import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@shared/lib/api';
import type { ClientPortalData, PublicWarranty, Warranty } from '@shared/api/types';

/**
 * The customer site's whole API surface. Nothing here can read or write another
 * customer's data — the server derives the client from the token, and the
 * public warranty check needs the owner's own phone number.
 */

export const usePortal = () =>
  useQuery({
    queryKey: ['portal'],
    queryFn: async () => (await api.get<ClientPortalData>('/me/dashboard')).data,
  });

export function useChangePin() {
  return useMutation({
    mutationFn: async (body: { currentPin: string; newPin: string }) =>
      (await api.post('/auth/client/change-pin', body)).data,
  });
}

export const useMyWarranties = () =>
  useQuery({
    queryKey: ['warranties'],
    queryFn: async () => (await api.get<{ items: Warranty[] }>('/me/warranties')).data.items,
  });

export function useOpenClaim() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...body }: { id: string; type: string; reason: string }) =>
      (await api.post<{ warranty: Warranty }>(`/me/warranties/${id}/claims`, body)).data.warranty,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['warranties'] }),
  });
}

/** Public lookup — the online version of the paper slip. Needs no session. */
export function useWarrantyCheck() {
  return useMutation({
    mutationFn: async (body: { number: string; phone: string }) =>
      (
        await api.post<{ warranty: PublicWarranty; shop: { name: string } }>(
          '/public/warranty/check',
          body,
        )
      ).data,
  });
}
