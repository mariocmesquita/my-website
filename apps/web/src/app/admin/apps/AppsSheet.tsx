'use client';

import { useState } from 'react';

import { LocaleToggle } from '@/components/admin/LocaleToggle';
import { OtherLocaleDialog } from '@/components/admin/OtherLocaleDialog';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { type AppAdmin, type CreateAppInput } from '@/http/app';

import { AppsForm } from './AppsForm';
import { AppsTranslationForm } from './AppsTranslationForm';

interface AppsSheetProps {
  open: boolean;
  app: AppAdmin | null;
  isSubmitting: boolean;
  onSubmit: (values: CreateAppInput, onSuccess: () => void) => void;
  onOpenChange: (open: boolean) => void;
}

export function AppsSheet({ open, app, isSubmitting, onSubmit, onOpenChange }: AppsSheetProps) {
  const [locale, setLocale] = useState<'en' | 'pt'>('en');
  const [showLocaleDialog, setShowLocaleDialog] = useState(false);

  const handleEnSubmit = (values: CreateAppInput) => {
    onSubmit(values, () => setShowLocaleDialog(true));
  };

  const handleLocaleDialogConfirm = () => {
    setShowLocaleDialog(false);
    setLocale(locale === 'en' ? 'pt' : 'en');
  };

  const handleLocaleDialogDismiss = () => {
    setShowLocaleDialog(false);
    setLocale('en');
    onOpenChange(false);
  };

  return (
    <>
      <Sheet
        open={open}
        onOpenChange={(v) => {
          if (!v) setLocale('en');
          onOpenChange(v);
        }}
      >
        <SheetContent className="w-full overflow-y-auto sm:max-w-[600px]">
          <SheetHeader className="px-6 pb-4 pt-6">
            <div className="flex items-center justify-between pr-8">
              <SheetTitle className="font-spectral text-xl font-bold text-foreground">
                {app ? 'Editar app' : 'Novo app'}
              </SheetTitle>
              <LocaleToggle locale={locale} onChange={setLocale} disabled={!app || isSubmitting} />
            </div>
          </SheetHeader>
          <div className="px-6 pb-8">
            {locale === 'pt' && app ? (
              <AppsTranslationForm app={app} onSuccess={() => setShowLocaleDialog(true)} />
            ) : (
              <AppsForm
                app={app ?? undefined}
                isSubmitting={isSubmitting}
                onSubmit={handleEnSubmit}
              />
            )}
          </div>
        </SheetContent>
      </Sheet>
      <OtherLocaleDialog
        open={showLocaleDialog}
        savedLocale={locale}
        onConfirm={handleLocaleDialogConfirm}
        onDismiss={handleLocaleDialogDismiss}
      />
    </>
  );
}
