'use client';

import { useState } from 'react';

import { useAppsAdmin, useCreateApp, useDeleteApp, useUpdateApp } from '@/hooks/useApps';
import { type AppAdmin, type CreateAppInput } from '@/http/app';

import { AppsSheet } from './AppsSheet';
import { AppsTable } from './AppsTable';

type SheetState = { open: boolean; app: AppAdmin | null };

export function AppsPageClient() {
  const { data: apps = [], isLoading, isError } = useAppsAdmin();
  const { mutate: createApp, isPending: isCreating } = useCreateApp();
  const { mutate: updateApp, isPending: isUpdating } = useUpdateApp();
  const { mutate: deleteApp } = useDeleteApp();

  const [sheet, setSheet] = useState<SheetState>({ open: false, app: null });
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const openNew = () => setSheet({ open: true, app: null });
  const openEdit = (app: AppAdmin) => setSheet({ open: true, app });
  const closeSheet = () => setSheet({ open: false, app: null });

  const handleSubmit = (values: CreateAppInput, onSuccess: () => void) => {
    if (sheet.app) {
      updateApp(
        { id: sheet.app.id, data: values },
        {
          onSuccess: (updated) => {
            setSheet({ open: true, app: updated });
            onSuccess();
          },
        },
      );
    } else {
      createApp(values, {
        onSuccess: (created) => {
          setSheet({ open: true, app: created });
          onSuccess();
        },
      });
    }
  };

  const handleDelete = (id: string) => {
    setDeletingId(id);
    deleteApp(id, { onSettled: () => setDeletingId(null) });
  };

  if (isLoading) {
    return <p className="text-sm text-muted-foreground">Carregando apps...</p>;
  }

  if (isError) {
    return (
      <p className="text-sm text-destructive">
        Erro ao carregar os apps. Tente recarregar a página.
      </p>
    );
  }

  return (
    <>
      <AppsTable
        apps={apps}
        deletingId={deletingId}
        onNew={openNew}
        onEdit={openEdit}
        onDelete={handleDelete}
      />
      <AppsSheet
        open={sheet.open}
        app={sheet.app}
        isSubmitting={isCreating || isUpdating}
        onSubmit={handleSubmit}
        onOpenChange={(open) => !open && closeSheet()}
      />
    </>
  );
}
