import type { Metadata } from 'next';
import { Bricolage_Grotesque, DM_Sans, JetBrains_Mono } from 'next/font/google';
import { SessionProvider } from '@/stores/session-store';
import './globals.css';

const bricolage = Bricolage_Grotesque({
  weight: ['500', '600', '700'],
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
});

const dmSans = DM_Sans({
  weight: ['400', '500', '600', '700'],
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  weight: ['400', '500', '600'],
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Code Battle — Duelos 1v1 de programação em tempo real',
  description:
    'Enfrente outros desenvolvedores em duelos 1v1 de algoritmos em tempo real, acompanhe seu progresso no ranking ELO e compare soluções lado a lado.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${bricolage.variable} ${dmSans.variable} ${jetbrainsMono.variable} dark`}
    >
      <body className="min-h-screen bg-[var(--bg-canvas)] text-[var(--ink-primary)] font-sans antialiased selection:bg-[#4C7EFF]/25 selection:text-[#F0F2F5]">
        <SessionProvider>{children}</SessionProvider>
      </body>
    </html>
  );
}
