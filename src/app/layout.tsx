import type { Metadata } from 'next';
import { JetBrains_Mono, Noto_Kufi_Arabic, Noto_Sans_Arabic, Plus_Jakarta_Sans } from 'next/font/google';
import type { ReactNode } from 'react';
import { themeInitScript } from '@/hooks/use-theme';
import { Providers } from './providers';
import '@/styles/globals.css';

// Variable fonts: Plus Jakarta Sans (display + body, 400–800) and JetBrains Mono (labels, metadata).
const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-jakarta', display: 'swap' });
const jetbrains = JetBrains_Mono({ subsets: ['latin'], variable: '--font-jetbrains', display: 'swap' });
const notoArabic = Noto_Sans_Arabic({ subsets: ['arabic'], variable: '--font-arabic', display: 'swap' });
const kufiArabic = Noto_Kufi_Arabic({ subsets: ['arabic'], variable: '--font-arabic-display', display: 'swap' });

export const metadata: Metadata = {
  title: { default: 'Admin portal · Resident Services', template: '%s · Resident Services' },
  description: 'Resident Services admin portal',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      dir="ltr"
      suppressHydrationWarning
      className={`${jakarta.variable} ${jetbrains.variable} ${notoArabic.variable} ${kufiArabic.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
