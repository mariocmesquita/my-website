'use client';

import { CreateAppSchema } from '@my-website/schemas/app';
import { useEffect } from 'react';
import { FormProvider } from 'react-hook-form';

import { FormButton } from '@/components/form/FormButton';
import { FormField } from '@/components/form/FormField';
import { FormSwitch } from '@/components/form/FormSwitch';
import { FormTextarea } from '@/components/form/FormTextarea';
import { ScreenshotsField } from '@/components/form/ScreenshotsField';
import { useZodForm } from '@/hooks/useZodForm';
import { type AppAdmin, type CreateAppInput, uploadAppFile } from '@/http/app';

import { AppIconField } from './AppIconField';
import { ChangelogField } from './ChangelogField';
import { FeaturesField } from './FeaturesField';

interface AppsFormProps {
  app?: AppAdmin;
  isSubmitting: boolean;
  onSubmit: (values: CreateAppInput) => void;
}

function toFormValues(app?: AppAdmin): CreateAppInput {
  return {
    name: app?.name ?? '',
    slug: app?.slug ?? '',
    tagline: app?.tagline ?? '',
    description: app?.description ?? '',
    platform: app?.platform ?? '',
    version: app?.version ?? '',
    size: app?.size ?? '',
    requirements: app?.requirements ?? '',
    downloadUrl: app?.downloadUrl ?? '',
    githubUrl: app?.githubUrl ?? '',
    relatedPostSlug: app?.relatedPostSlug ?? '',
    icon: app?.icon ?? null,
    screenshots: app?.screenshots ?? [],
    features: app?.features ?? [],
    changelog: app?.changelog ?? [],
    featured: app?.featured ?? false,
    published: app?.published ?? false,
  };
}

export function AppsForm({ app, isSubmitting, onSubmit }: AppsFormProps) {
  const methods = useZodForm<CreateAppInput>(CreateAppSchema, {
    defaultValues: toFormValues(app),
    mode: 'onChange',
  });

  useEffect(() => {
    methods.reset(toFormValues(app));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [app]);

  return (
    <FormProvider {...methods}>
      <form onSubmit={methods.handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
        <FormField name="name" label="Nome" placeholder="Ex: Meu App" maxLength={100} />

        <FormField
          name="slug"
          label="Slug"
          hint="Deixe vazio para gerar a partir do nome"
          placeholder="meu-app"
          maxLength={100}
        />

        <FormField
          name="tagline"
          label="Tagline"
          placeholder="Frase curta de apresentação (máx. 200 caracteres)"
          maxLength={200}
        />

        <FormField name="platform" label="Plataforma" placeholder="Ex: Android" maxLength={50} />

        <FormField name="version" label="Versão" placeholder="Ex: 1.0.0" maxLength={30} />

        <FormField name="size" label="Tamanho" placeholder="Ex: 24 MB" maxLength={30} />

        <FormField
          name="requirements"
          label="Requisitos"
          placeholder="Ex: Android 8.0 ou superior"
          maxLength={200}
        />

        <FormField
          name="downloadUrl"
          label="Link de download"
          placeholder="https://exemplo.com/app.apk"
          type="url"
        />

        <FormField
          name="githubUrl"
          label="Link do GitHub"
          placeholder="https://github.com/usuario/repositorio"
          type="url"
        />

        <FormField
          name="relatedPostSlug"
          label="Slug do post relacionado"
          placeholder="slug-do-post"
          maxLength={200}
        />

        <FormTextarea
          name="description"
          label="Descrição"
          hint="Separe parágrafos com uma linha em branco"
          placeholder={'Primeiro parágrafo...\n\nSegundo parágrafo...'}
          rows={8}
        />

        <AppIconField name="icon" label="Ícone" />

        <ScreenshotsField
          name="screenshots"
          label="Screenshots"
          uploadFn={(token, file) => uploadAppFile(token, file, 'screenshot')}
        />

        <FeaturesField name="features" label="Features" />

        <ChangelogField name="changelog" label="Changelog" />

        <FormSwitch name="featured" label="Destaque" hint="Remove o destaque do app atual" />

        <FormSwitch name="published" label="Publicado" />

        <div className="pt-2">
          <FormButton disabled={isSubmitting} loadingText="Salvando...">
            {app ? 'Salvar alterações' : 'Criar app'}
          </FormButton>
        </div>
      </form>
    </FormProvider>
  );
}
