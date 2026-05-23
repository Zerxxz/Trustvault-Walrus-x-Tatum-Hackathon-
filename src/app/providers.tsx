'use client';

import { ReactNode } from 'react';
import { SuiClientProvider, WalletKitProvider, createNetworkConfig } from '@mysten/wallet-kit';
import toast from 'react-hot-toast';

const { networkConfig } = createNetworkConfig({
  testnet: { url: 'https://sui-testnet.gateway.tatum.io' },
  mainnet: { url: 'https://sui-mainnet.gateway.tatum.io' },
});

export default function Providers({ children }: { children: ReactNode }) {
  return (
    <SuiClientProvider networkId="testnet" networks={networkConfig}>
      <WalletKitProvider>
        {children}
      </WalletKitProvider>
    </SuiClientProvider>
  );
}