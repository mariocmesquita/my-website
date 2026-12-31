'use client';

import { Check, ChevronDown, Search } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { type RefObject } from 'react';

import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

interface FilterPopoverProps {
  label: string;
  count: number;
  searchRef: RefObject<HTMLInputElement | null>;
  searchValue: string;
  onSearchChange: (v: string) => void;
  options: string[];
  selected: string[];
  onToggle: (v: string) => void;
  onClear: () => void;
  onOpenChange: (open: boolean) => void;
}

export function FilterPopover({
  label,
  count,
  searchRef,
  searchValue,
  onSearchChange,
  options,
  selected,
  onToggle,
  onClear,
  onOpenChange,
}: FilterPopoverProps) {
  const t = useTranslations('filter');

  return (
    <Popover onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="field gap-2 text-ink cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
          {count > 0 ? (
            <>
              <span className="inline-flex items-center justify-center min-w-5 h-5 px-1 bg-ink text-paper text-[12px] font-bold">
                {count}
              </span>
              {label}
            </>
          ) : (
            label
          )}
          <ChevronDown className="w-4 h-4" aria-hidden="true" />
        </button>
      </PopoverTrigger>
      <PopoverContent
        className="w-56 p-0 rounded-none border border-ink bg-surf text-ink font-satoshi shadow-none"
        align="start"
      >
        <div className="p-2 border-b border-hair">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-mut pointer-events-none" />
            <input
              ref={searchRef}
              type="text"
              placeholder={t('placeholder')}
              value={searchValue}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full h-9 pl-8 pr-3 bg-paper border border-hair text-[15px] text-ink placeholder:text-mut focus-visible:outline-2 focus-visible:outline-ink"
            />
          </div>
        </div>
        <div className="max-h-52 overflow-y-auto py-1">
          {options.length === 0 ? (
            <p className="px-3 py-2 text-[15px] text-mut">{t('noOptions')}</p>
          ) : (
            options.map((opt) => {
              const active = selected.includes(opt);
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => onToggle(opt)}
                  className={`flex items-center justify-between w-full px-3 py-2 text-[15px] text-ink cursor-pointer hover:bg-tint focus-visible:bg-tint focus-visible:outline-none ${active ? 'bg-tint' : ''}`}
                >
                  <span>{opt}</span>
                  {active && <Check className="w-4 h-4 text-ink" aria-hidden="true" />}
                </button>
              );
            })
          )}
        </div>
        {selected.length > 0 && (
          <div className="border-t border-hair p-2">
            <button
              type="button"
              onClick={onClear}
              className="w-full text-center text-[15px] text-mut underline cursor-pointer hover:text-ink py-0.5"
            >
              {t('clearSelection')}
            </button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}
