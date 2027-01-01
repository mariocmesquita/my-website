'use client';

import { ImageUploadField } from '@/components/form/ImageUploadField';
import { uploadAppFile } from '@/http/app';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

interface AppIconFieldProps {
  name: string;
  label: string;
}

export function AppIconField({ name, label }: AppIconFieldProps) {
  return (
    <ImageUploadField
      name={name}
      label={label}
      uploadFn={(token, file) => uploadAppFile(token, file, 'icon')}
      accept="image/jpeg,image/png,image/webp"
      allowedTypes={ALLOWED_TYPES}
      typeErrorMessage="Formato inválido. Use JPG, PNG ou WebP."
      hint="1:1 · mín. 512×512px · JPG, PNG ou WebP · máx. 5MB"
      selectLabel="Clique para selecionar o ícone"
    />
  );
}
