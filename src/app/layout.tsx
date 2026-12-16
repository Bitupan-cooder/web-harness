import type { Metadata, Viewport } from 'next';
import './ovra.css';

export const metadata: Metadata = {
  title: 'OVRA — Athletic Streetwear & Runway',
  description: 'OVRA athletic streetwear lookbook, runway collection, and shop.',
};

export const viewport: Viewport = {
  themeColor: '#EFE6F1',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
