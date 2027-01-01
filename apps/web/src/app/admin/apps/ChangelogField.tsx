'use client';

import { Plus, Trash2 } from 'lucide-react';
import { Controller, get, useFieldArray, useFormContext } from 'react-hook-form';

import { type CreateAppInput } from '@/http/app';

const inputClass =
  'rounded-lg border-1 border-brand bg-background px-3 py-2 text-sm text-foreground outline-none transition placeholder:text-foreground/40 focus:border-brand focus:ring-2 focus:ring-brand/20 hover:border-brand/80';

interface ChangelogFieldProps {
  name: 'changelog';
  label: string;
}

export function ChangelogField({ name, label }: ChangelogFieldProps) {
  const { control, register, formState } = useFormContext<CreateAppInput>();
  const { fields, prepend, remove } = useFieldArray({ control, name });
  const errors = formState.errors;
  const rootError = get(errors, name)?.message ?? get(errors, `${name}.root`)?.message;

  const fieldError = (path: string): string | undefined => get(errors, path)?.message;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-foreground">{label}</label>
        <button
          type="button"
          onClick={() => prepend({ version: '', date: '', items: [''] })}
          className="flex items-center gap-1.5 rounded-lg border border-brand bg-background px-3 py-1.5 text-xs font-medium text-foreground transition hover:bg-brand hover:text-brand-foreground"
        >
          <Plus size={12} />
          Adicionar versão
        </button>
      </div>

      {fields.length === 0 && (
        <p className="text-xs text-muted-foreground">Nenhuma versão no changelog.</p>
      )}

      {fields.map((field, index) => {
        const versionError = fieldError(`${name}.${index}.version`);
        const dateError = fieldError(`${name}.${index}.date`);
        const itemsError = fieldError(`${name}.${index}.items`);
        return (
          <div key={field.id} className="flex flex-col gap-2 rounded-lg border border-border p-3">
            <div className="flex items-start gap-2">
              <div className="flex flex-1 flex-col gap-1">
                <input
                  {...register(`${name}.${index}.version`)}
                  placeholder="Versão (ex: 1.2.0)"
                  aria-label="Versão"
                  className={inputClass}
                />
                {versionError && <p className="text-xs text-destructive">{versionError}</p>}
              </div>
              <div className="flex flex-1 flex-col gap-1">
                <input
                  {...register(`${name}.${index}.date`)}
                  type="date"
                  aria-label="Data"
                  className={inputClass}
                />
                {dateError && <p className="text-xs text-destructive">{dateError}</p>}
              </div>
              <button
                type="button"
                onClick={() => remove(index)}
                title="Remover versão"
                className="rounded p-2 text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive"
              >
                <Trash2 size={15} />
              </button>
            </div>
            <Controller
              control={control}
              name={`${name}.${index}.items`}
              render={({ field: itemsField }) => (
                <textarea
                  value={(itemsField.value ?? []).join('\n')}
                  onChange={(e) => itemsField.onChange(e.target.value.split('\n'))}
                  onBlur={itemsField.onBlur}
                  rows={4}
                  aria-label="Itens"
                  placeholder="Um item por linha"
                  className={`${inputClass} min-h-20 resize-y`}
                />
              )}
            />
            {itemsError && <p className="text-xs text-destructive">{itemsError}</p>}
          </div>
        );
      })}

      {rootError && <p className="text-xs text-destructive">{String(rootError)}</p>}
    </div>
  );
}
