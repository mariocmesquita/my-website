import './globals.css';

import type { Metadata } from 'next';
import { Geist, Geist_Mono, Oxanium, Spectral } from 'next/font/google';
import localFont from 'next/font/local';
import { getLocale } from 'next-intl/server';

import { Providers } from './providers';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

const spectral = Spectral({
  variable: '--font-spectral',
  subsets: ['latin'],
  weight: ['400', '700'],
});

const satoshi = localFont({
  src: [
    { path: './fonts/satoshi-400.woff2', weight: '400', style: 'normal' },
    { path: './fonts/satoshi-500.woff2', weight: '500', style: 'normal' },
    { path: './fonts/satoshi-700.woff2', weight: '700', style: 'normal' },
  ],
  variable: '--font-satoshi',
  display: 'swap',
});

const oxanium = Oxanium({
  weight: '600',
  subsets: ['latin'],
  variable: '--font-oxanium',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Mário Mesquita',
  description: 'Senior Full Stack Engineer. TypeScript, Node.js, React.',
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getLocale();

  return (
    <html lang={locale} className="scroll-smooth">
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${spectral.variable} ${satoshi.variable} ${oxanium.variable} antialiased`}
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
