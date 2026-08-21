import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'OmniData AI - Enterprise B2B Commerce MDM Platform',
  description: 'Enterprise Master Data Management, Spec Normalization, OEM Cross-Referencing & Digital Shelf Governance',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
