import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'NexaShop — AI-Powered Recommendations',
  description: 'Discover products you\'ll love with our hybrid ML recommendation engine.',
  keywords: ['ecommerce', 'recommendations', 'AI', 'machine learning', 'shopping'],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-noise min-h-screen">{children}</body>
    </html>
  );
}
