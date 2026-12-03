import '@/app/global.css';
import { Inter } from 'next/font/google';
import { ToastProvider } from '@/components/ToastProvider';

const inter = Inter({ subsets: ['latin'] });

export const metadata = {
  title: 'Mon App SaaS',
  description: 'Description de mon application SaaS.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr" suppressHydrationWarning={true}>
      <body className={`${inter.className} flex min-h-screen bg-main-dark-bg text-text-primary`}>
        <ToastProvider>
          {children}
        </ToastProvider>
      </body>
    </html>
  );
}