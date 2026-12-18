import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, TOKEN_KEY } from '@shared/lib/api';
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
      (await api.post<{ ok: true; token: string }>('/auth/client/change-pin', body)).data,
    onSuccess: (data) => {
      // Changing the PIN signs out every device, this one included. The server
      // hands back a replacement so the person who just did it stays where they
      // are; without storing it the next request would 401 and bounce them to
      // the login screen holding a PIN they set ten seconds ago.
      if (data?.token) localStorage.setItem(TOKEN_KEY, data.token);
    },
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
