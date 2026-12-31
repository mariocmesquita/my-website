'use client';

import { Check, Copy } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';

interface CodeBlockProps {
  children: React.ReactNode;
  className?: string;
}

export function CodeBlock({ children, className }: CodeBlockProps) {
  const t = useTranslations('codeBlock');
  const [copied, setCopied] = useState(false);

  const language = className?.replace('language-', '') ?? 'text';
  const code = extractText(children);

  const handleCopy = () => {
    navigator.clipboard.writeText(code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className="relative flex flex-col bg-ink text-paper">
      <button
        type="button"
        onClick={handleCopy}
        className="self-end mt-2 mr-3 md:absolute md:right-3 md:top-3 md:m-0 z-10 inline-flex cursor-pointer items-center gap-1.5 bg-transparent px-1 text-[14px] text-paper/70 hover:text-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paper"
      >
        {copied ? (
          <>
            <Check size={14} aria-hidden="true" />
            {t('copied')}
          </>
        ) : (
          <>
            <Copy size={14} aria-hidden="true" />
            {t('copy')}
          </>
        )}
      </button>
      <div className="pt-1 md:pt-5">
        <SyntaxHighlighter
          language={language}
          style={vscDarkPlus}
          PreTag="div"
          customStyle={{
            margin: 0,
            background: 'transparent',
            padding: '0 22px 20px',
            fontSize: '15px',
            lineHeight: 1.6,
            overflowX: 'auto',
          }}
          codeTagProps={{ className: 'font-mono' }}
        >
          {code}
        </SyntaxHighlighter>
      </div>
    </div>
  );
}

function extractText(node: React.ReactNode): string {
  if (typeof node === 'string') return node;
  if (typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(extractText).join('');
  if (node && typeof node === 'object' && 'props' in (node as object)) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return extractText((node as any).props.children);
  }
  return '';
}
