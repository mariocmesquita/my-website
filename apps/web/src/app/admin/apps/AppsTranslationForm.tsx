'use client';

import { UpsertAppTranslationSchema } from '@my-website/schemas/app';
import { useEffect } from 'react';
import { Controller, FormProvider } from 'react-hook-form';

import { FormButton } from '@/components/form/FormButton';
import { FormField } from '@/components/form/FormField';
import { FormTextarea } from '@/components/form/FormTextarea';
import { useAppTranslation, useUpsertAppTranslation } from '@/hooks/useApps';
import { useZodForm } from '@/hooks/useZodForm';
import { type AppAdmin, type UpsertAppTranslationInput } from '@/http/app';

interface AppsTranslationFormProps {
  app: AppAdmin;
  onSuccess: () => void;
}

const inputClass =
  'rounded-lg border-1 border-brand bg-background px-3 py-2 text-sm text-foreground outline-none transition placeholder:text-foreground/40 focus:border-brand focus:ring-2 focus:ring-brand/20 hover:border-brand/80';

function alignFeatures(app: AppAdmin, translated?: { title: string; description: string }[]) {
  return app.features.map((_, i) => ({
    title: translated?.[i]?.title ?? '',
    description: translated?.[i]?.description ?? '',
  }));
}

function alignChangelog(app: AppAdmin, translated?: { version: string; items: string[] }[]) {
  return app.changelog.map((entry) => ({
    version: entry.version,
    items: translated?.find((t) => t.version === entry.version)?.items ?? [],
  }));
}

export function AppsTranslationForm({ app, onSuccess }: AppsTranslationFormProps) {
  const { data: translation, isLoading } = useAppTranslation(app.id, 'pt');
  const { mutate: upsert, isPending } = useUpsertAppTranslation();

  const methods = useZodForm<UpsertAppTranslationInput>(UpsertAppTranslationSchema, {
    defaultValues: {
      tagline: '',
      description: '',
      platform: '',
      requirements: '',
      features: alignFeatures(app),
      changelog: alignChangelog(app),
    },
    mode: 'onChange',
  });

  useEffect(() => {
    methods.reset({
      tagline: translation?.tagline ?? '',
      description: translation?.description ?? '',
      platform: translation?.platform ?? '',
      requirements: translation?.requirements ?? '',
      features: alignFeatures(app, translation?.features),
      changelog: alignChangelog(app, translation?.changelog),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [translation, app]);

  const handleSubmit = (values: UpsertAppTranslationInput) => {
    const data: UpsertAppTranslationInput = {
      ...values,
      features: alignFeatures(app, values.features),
      changelog: app.changelog.map((entry, i) => ({
        version: entry.version,
        items: (values.changelog[i]?.items ?? []).filter((item) => item.trim() !== ''),
      })),
    };
    upsert({ id: app.id, locale: 'pt', data }, { onSuccess });
  };

  if (isLoading) {
    return <p className="text-sm text-muted-foreground">Carregando tradução...</p>;
  }

  return (
    <FormProvider {...methods}>
      <p className="mb-4 text-xs text-muted-foreground">
        Campos em <strong>Português</strong>. Nome, versão, links, datas e imagens são
        compartilhados entre idiomas.
      </p>
      <form
        onSubmit={methods.handleSubmit(handleSubmit)}
        className="flex flex-col gap-4"
        noValidate
      >
        <FormField
          name="tagline"
          label="Tagline"
          placeholder="Frase curta em português (máx. 200 caracteres)"
          maxLength={200}
        />
        <FormTextarea
          name="description"
          label="Descrição"
          hint="Separe parágrafos com uma linha em branco"
          rows={8}
        />
        <FormField name="platform" label="Plataforma" maxLength={50} />
        <FormField name="requirements" label="Requisitos" maxLength={200} />

        {app.features.length > 0 && (
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-foreground">Features</label>
            {app.features.map((feature, index) => (
              <div key={index} className="flex flex-col gap-2 rounded-lg border border-border p-3">
                <p className="text-xs text-muted-foreground">
                  Original (EN): <strong>{feature.title}</strong> — {feature.description}
                </p>
                <input
                  {...methods.register(`features.${index}.title`)}
                  placeholder="Título"
                  aria-label={`Título da feature ${index + 1}`}
                  className={inputClass}
                />
                <textarea
                  {...methods.register(`features.${index}.description`)}
                  rows={2}
                  placeholder="Descrição"
                  aria-label={`Descrição da feature ${index + 1}`}
                  className={`${inputClass} resize-y`}
                />
              </div>
            ))}
          </div>
        )}

        {app.changelog.length > 0 && (
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-foreground">Changelog</label>
            {app.changelog.map((entry, index) => (
              <div
                key={entry.version}
                className="flex flex-col gap-2 rounded-lg border border-border p-3"
              >
                <p className="text-xs text-muted-foreground">
                  Versão <strong>{entry.version}</strong> · {entry.date}
                </p>
                <Controller
                  control={methods.control}
                  name={`changelog.${index}.items`}
                  render={({ field }) => (
                    <textarea
                      value={(field.value ?? []).join('\n')}
                      onChange={(e) => field.onChange(e.target.value.split('\n'))}
                      onBlur={field.onBlur}
                      rows={4}
                      placeholder="Um item por linha"
                      aria-label={`Itens da versão ${entry.version}`}
                      className={`${inputClass} min-h-20 resize-y`}
                    />
                  )}
                />
                <details className="text-xs text-muted-foreground">
                  <summary className="cursor-pointer">Original (EN)</summary>
                  <ul className="mt-1 list-disc pl-4">
                    {entry.items.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </details>
              </div>
            ))}
          </div>
        )}

        <div className="pt-2">
          <FormButton disabled={isPending} loadingText="Salvando...">
            Salvar tradução
          </FormButton>
        </div>
      </form>
    </FormProvider>
  );
}
