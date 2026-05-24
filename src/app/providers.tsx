'use client';

import { ReactNode } from 'react';
import { ConnectButton, WalletKitProvider } from '@mysten/wallet-kit';

export default function Providers({ children }: { children: ReactNode }) {
  return (
    <WalletKitProvider>
      {children}
    </WalletKitProvider>
  );
}

export { ConnectButton };