'use client';

import { type AppDownload, type AppOs } from '@my-website/schemas/app';
import { useTranslations } from 'next-intl';
import { useSyncExternalStore } from 'react';

interface DownloadButtonProps {
  downloads: AppDownload[];
  variant: 'button' | 'full';
  className?: string;
}

const OS_NAMES: Record<AppOs, string> = {
  macos: 'macOS',
  windows: 'Windows',
  linux: 'Linux',
};

type NavigatorWithUAData = Navigator & { userAgentData?: { platform?: string } };

export function detectOs(): AppOs | null {
  if (typeof navigator === 'undefined') return null;
  const nav = navigator as NavigatorWithUAData;
  const raw = nav.userAgentData?.platform || navigator.userAgent || navigator.platform || '';
  const fallback = `${navigator.userAgent} ${navigator.platform}`;
  const text = `${raw} ${fallback}`.toLowerCase();

  if (/iphone|ipad|ipod|android/.test(text)) return null;
  if (text.includes('mac')) return navigator.maxTouchPoints > 1 ? null : 'macos';
  if (/\bwin/.test(text)) return 'windows';
  if (text.includes('linux') || text.includes('x11') || text.includes('cros')) return 'linux';
  return null;
}

const subscribeNoop = () => () => {};
const getServerOs = (): AppOs | null => null;

export function DownloadButton({ downloads, variant, className }: DownloadButtonProps) {
  const t = useTranslations('apps');
  const os = useSyncExternalStore(subscribeNoop, detectOs, getServerOs);

  const primary = (os && downloads.find((d) => d.os === os)) || downloads[0];
  if (!primary) return null;

  return (
    <>
      <a className={`btn btn-acc${className ? ` ${className}` : ''}`} href={primary.url}>
        {t('downloadFor', { platform: OS_NAMES[primary.os] })}
      </a>
      {variant === 'full' && downloads.length > 1 && (
        <div className="flex flex-col">
          <span className="pb-2 text-mut text-[15px]">{t('allDownloads')}</span>
          {downloads.map((download) => (
            <a
              key={download.url}
              href={download.url}
              className="flex justify-between gap-3 py-[10px] border-t border-hair text-[15px] no-underline"
            >
              <span className="underline underline-offset-4">{OS_NAMES[download.os]}</span>
              {download.label && <span className="text-mut">{download.label}</span>}
            </a>
          ))}
        </div>
      )}
    </>
  );
}
