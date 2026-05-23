import type { Metadata } from 'next';
import { Toaster } from 'react-hot-toast';
import Providers from './providers';
import './globals.css';

export const metadata: Metadata = {
  title: 'TrustVault — Decentralized Credential Storage',
  description: 'Issue, verify, and manage tamper-proof credentials on Sui blockchain with Walrus decentralized storage.',
  keywords: ['Sui', 'Walrus', 'Tatum', 'credentials', 'certificates', 'blockchain', 'decentralized'],
  openGraph: {
    title: 'TrustVault — Decentralized Credential Storage',
    description: 'Build tamper-proof credential systems on Sui blockchain.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-dark-300">
        <Providers>
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: '#1e293b',
                color: '#f1f5f9',
                border: '1px solid rgba(255,255,255,0.1)',
              },
              success: {
                iconTheme: {
                  primary: '#10b981',
                  secondary: '#f1f5f9',
                },
              },
              error: {
                iconTheme: {
                  primary: '#ef4444',
                  secondary: '#f1f5f9',
                },
              },
            }}
          />
          {children}
        </Providers>
      </body>
    </html>
  );
}