import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Toaster } from 'sonner';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
    title: 'Karmar - Gestión de Workings',
    description: 'Sistema integral para la gestión y control de operaciones logísticas.',
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="es">
            <body className={inter.className}>
                {children}
                <Toaster position="top-right" richColors />
            </body>
        </html>
    );
}
