'use client';

import { Plus, Trash2 } from 'lucide-react';
import { get, useFieldArray, useFormContext } from 'react-hook-form';

import { type CreateAppInput } from '@/http/app';

const inputClass =
  'rounded-lg border-1 border-brand bg-background px-3 py-2 text-sm text-foreground outline-none transition placeholder:text-foreground/40 focus:border-brand focus:ring-2 focus:ring-brand/20 hover:border-brand/80';

interface DownloadsFieldProps {
  name: 'downloads';
  label: string;
}

export function DownloadsField({ name, label }: DownloadsFieldProps) {
  const { control, register, formState } = useFormContext<CreateAppInput>();
  const { fields, append, remove } = useFieldArray({ control, name });
  const errors = formState.errors;
  const rootError = get(errors, name)?.message ?? get(errors, `${name}.root`)?.message;

  const fieldError = (path: string): string | undefined => get(errors, path)?.message;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-foreground">{label}</label>
        <button
          type="button"
          onClick={() => append({ os: 'macos', url: '', label: '' })}
          className="flex items-center gap-1.5 rounded-lg border border-brand bg-background px-3 py-1.5 text-xs font-medium text-foreground transition hover:bg-brand hover:text-brand-foreground"
        >
          <Plus size={12} />
          Adicionar download
        </button>
      </div>

      {fields.length === 0 && (
        <p className="text-xs text-muted-foreground">Nenhum download adicionado.</p>
      )}

      {fields.map((field, index) => {
        const urlError = fieldError(`${name}.${index}.url`);
        const labelError = fieldError(`${name}.${index}.label`);
        const osError = fieldError(`${name}.${index}.os`);
        return (
          <div key={field.id} className="flex flex-col gap-2 rounded-lg border border-border p-3">
            <div className="flex items-start gap-2">
              <select
                {...register(`${name}.${index}.os`)}
                aria-label="Sistema"
                className={inputClass}
              >
                <option value="macos">macOS</option>
                <option value="windows">Windows</option>
                <option value="linux">Linux</option>
              </select>
              <div className="flex flex-1 flex-col gap-1">
                <input
                  {...register(`${name}.${index}.url`)}
                  type="url"
                  placeholder="https://exemplo.com/app.dmg"
                  aria-label="Link de download"
                  className={inputClass}
                />
                {urlError && <p className="text-xs text-destructive">{urlError}</p>}
              </div>
              <button
                type="button"
                onClick={() => remove(index)}
                title="Remover download"
                className="rounded p-2 text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive"
              >
                <Trash2 size={15} />
              </button>
            </div>
            {osError && <p className="text-xs text-destructive">{osError}</p>}
            <input
              {...register(`${name}.${index}.label`)}
              maxLength={40}
              placeholder=".dmg, Instalador, .zip"
              aria-label="Rótulo (opcional)"
              className={inputClass}
            />
            {labelError && <p className="text-xs text-destructive">{labelError}</p>}
          </div>
        );
      })}

      {rootError && <p className="text-xs text-destructive">{String(rootError)}</p>}
    </div>
  );
}
