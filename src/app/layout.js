import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata = {
  title: 'SignSafe | Global Legal Intelligence Engine',
  description: 'Snap a photo of any agreement to see the pros, cons, and hidden risks in your preferred language—instantly, privately, and across global jurisdictions.',
  manifest: '/manifest.json', // Placeholder for PWA manifest
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={inter.className}>
        {children}
      </body>
    </html>
  );
}
