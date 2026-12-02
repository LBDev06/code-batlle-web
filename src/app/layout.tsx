import type { Metadata } from 'next';
import { Inter, JetBrains_Mono, Silkscreen } from 'next/font/google';
import { SessionProvider } from '@/stores/session-store';
import './globals.css';

const silkscreen = Silkscreen({
  weight: ['400', '700'],
  subsets: ['latin'],
  variable: '--font-silkscreen',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Code Battle — Duelos 1v1 de Programação em Tempo Real',
  description:
    'Enfrente outros desenvolvedores em duelos 1v1 de algoritmos em tempo real, suba no ranking ELO e compare soluções lado a lado.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${silkscreen.variable} ${inter.variable} ${jetbrainsMono.variable} dark`}
    >
      <body className="min-h-screen bg-[#0B0D14] text-[#F1F5F9] font-sans antialiased selection:bg-[#38BDF8]/30 selection:text-[#F1F5F9]">
        <SessionProvider>{children}</SessionProvider>
      </body>
    </html>
  );
}
