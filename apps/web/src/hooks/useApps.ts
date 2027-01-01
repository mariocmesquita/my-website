import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import {
  type AppAdmin,
  type AppTranslation,
  createApp,
  type CreateAppInput,
  deleteApp,
  getAppsAdmin,
  getAppTranslation,
  updateApp,
  type UpdateAppInput,
  upsertAppTranslation,
  type UpsertAppTranslationInput,
} from '@/http/app';
import { useAuth } from '@/server/firebase';

export const APPS_QUERY_KEY = ['apps', 'admin'] as const;

export function useAppsAdmin() {
  const { getToken } = useAuth();
  return useQuery({
    queryKey: APPS_QUERY_KEY,
    queryFn: async () => {
      const token = await getToken();
      return getAppsAdmin(token);
    },
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
}

export function useCreateApp() {
  const { getToken } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateAppInput): Promise<AppAdmin> => {
      const token = await getToken();
      return createApp(token, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: APPS_QUERY_KEY });
      toast.success('App criado com sucesso!');
    },
    onError: (error: Error) => {
      toast.error(error.message ?? 'Erro ao criar app.');
    },
  });
}

export function useUpdateApp() {
  const { getToken } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: UpdateAppInput }): Promise<AppAdmin> => {
      const token = await getToken();
      return updateApp(token, id, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: APPS_QUERY_KEY });
      toast.success('App atualizado com sucesso!');
    },
    onError: (error: Error) => {
      toast.error(error.message ?? 'Erro ao atualizar app.');
    },
  });
}

export function useDeleteApp() {
  const { getToken } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string): Promise<void> => {
      const token = await getToken();
      return deleteApp(token, id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: APPS_QUERY_KEY });
      toast.success('App removido com sucesso!');
    },
    onError: (error: Error) => {
      toast.error(error.message ?? 'Erro ao remover app.');
    },
  });
}

export function useAppTranslation(id: string, locale: string) {
  const { getToken } = useAuth();

  return useQuery({
    queryKey: ['apps', id, 'translation', locale],
    queryFn: async (): Promise<AppTranslation | null> => {
      const token = await getToken();
      return getAppTranslation(token, id, locale);
    },
    enabled: !!id && locale !== 'en',
    staleTime: 5 * 60 * 1000,
  });
}

export function useUpsertAppTranslation() {
  const { getToken } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      locale,
      data,
    }: {
      id: string;
      locale: string;
      data: UpsertAppTranslationInput;
    }): Promise<AppTranslation> => {
      const token = await getToken();
      return upsertAppTranslation(token, id, locale, data);
    },
    onSuccess: (updated, { id, locale }) => {
      queryClient.setQueryData(['apps', id, 'translation', locale], updated);
      queryClient.invalidateQueries({ queryKey: APPS_QUERY_KEY });
      toast.success('Tradução salva com sucesso!');
    },
    onError: (error: Error) => {
      toast.error(error.message ?? 'Erro ao salvar tradução.');
    },
  });
}
