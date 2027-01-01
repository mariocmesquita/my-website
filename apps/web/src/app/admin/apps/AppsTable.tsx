'use client';

import { Pencil, Plus, Trash2 } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { DeleteConfirmDialog } from '@/components/ui/delete-confirm-dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { type AppAdmin } from '@/http/app';

interface AppsTableProps {
  apps: AppAdmin[];
  deletingId: string | null;
  onNew: () => void;
  onEdit: (app: AppAdmin) => void;
  onDelete: (id: string) => void;
}

export function AppsTable({ apps, deletingId, onNew, onEdit, onDelete }: AppsTableProps) {
  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {apps.length} {apps.length === 1 ? 'app' : 'apps'}
        </p>
        <button
          onClick={onNew}
          className="flex items-center gap-2 rounded-lg bg-brand px-4 py-2 text-sm font-medium text-brand-foreground transition hover:opacity-90"
        >
          <Plus size={16} />
          Novo app
        </button>
      </div>

      <div className="overflow-hidden rounded-lg border border-border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead className="hidden md:table-cell">Plataforma</TableHead>
              <TableHead>Versão</TableHead>
              <TableHead>Destaque</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-12 text-center">PT</TableHead>
              <TableHead className="w-24 text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {apps.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="py-8 text-center text-muted-foreground">
                  Nenhum app cadastrado.
                </TableCell>
              </TableRow>
            ) : (
              apps.map((app) => (
                <TableRow key={app.id}>
                  <TableCell className="font-medium">{app.name}</TableCell>
                  <TableCell className="hidden text-sm text-muted-foreground md:table-cell">
                    {app.platform}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{app.version}</TableCell>
                  <TableCell>
                    {app.featured ? <Badge variant="default">Destaque</Badge> : null}
                  </TableCell>
                  <TableCell>
                    <Badge variant={app.published ? 'default' : 'secondary'}>
                      {app.published ? 'Publicado' : 'Rascunho'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-center text-base">
                    {app.translated ? (
                      <span className="text-green-600">✓</span>
                    ) : (
                      <span className="text-red-500">✗</span>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => onEdit(app)}
                        className="rounded p-1.5 text-muted-foreground transition hover:bg-muted hover:text-foreground"
                        title="Editar"
                      >
                        <Pencil size={15} />
                      </button>
                      <DeleteConfirmDialog onConfirm={() => onDelete(app.id)}>
                        <button
                          disabled={deletingId === app.id}
                          className="rounded p-1.5 text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive disabled:opacity-50"
                          title="Remover"
                        >
                          <Trash2 size={15} />
                        </button>
                      </DeleteConfirmDialog>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
