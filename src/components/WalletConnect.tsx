'use client';

import { useState, useEffect } from 'react';
import { SuiClient, getFullnodeUrl } from '@mysten/sui/client';
import { ConnectModal, useCurrentAccount, useDisconnectWallet, useSuiClient } from '@mysten/wallet-kit';
import { Loader2, LogOut, Copy, Check, ExternalLink } from 'lucide-react';
import toast from 'react-hot-toast';

interface WalletConnectProps {
  onConnected?: (address: string) => void;
  onDisconnected?: () => void;
  showModal?: boolean;
  onCloseModal?: () => void;
}

export default function WalletConnect({ 
  onConnected, 
  onDisconnected,
  showModal,
  onCloseModal,
}: WalletConnectProps) {
  const currentAccount = useCurrentAccount();
  const { disconnect } = useDisconnectWallet();
  const [copied, setCopied] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (currentAccount?.address) {
      onConnected?.(currentAccount.address);
    } else {
      onDisconnected?.();
    }
  }, [currentAccount, onConnected, onDisconnected]);

  const copyAddress = async () => {
    if (!currentAccount?.address) return;
    await navigator.clipboard.writeText(currentAccount.address);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast.success('Address copied!');
  };

  const handleDisconnect = () => {
    disconnect();
    onDisconnected?.();
    toast.success('Wallet disconnected');
  };

  const formatAddress = (address: string) => {
    if (!address) return '';
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  // Don't render until mounted (avoid hydration mismatch)
  if (!mounted) {
    return (
      <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-dark-100 border border-white/10">
        <Loader2 className="w-5 h-5 animate-spin text-gray-400" />
        <span className="text-sm text-gray-400">Loading wallet...</span>
      </div>
    );
  }

  // If wallet not connected, show connect button
  if (!currentAccount) {
    return (
      <>
        <ConnectModal 
          trigger={
            <button className="btn-primary !py-2 !px-4 text-sm">
              Connect Wallet
            </button>
          }
          open={showModal}
          onOpenChange={onCloseModal ? (open) => !open && onCloseModal() : undefined}
        />
      </>
    );
  }

  // Connected state
  return (
    <div className="flex items-center gap-3">
      <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-dark-100 border border-white/10">
        <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
        <span className="text-sm text-gray-300 font-mono">
          {formatAddress(currentAccount.address)}
        </span>
      </div>

      <button
        onClick={copyAddress}
        className="p-2 rounded-xl bg-dark-100 border border-white/10 hover:bg-white/5 transition-colors"
        title="Copy address"
      >
        {copied ? (
          <Check className="w-4 h-4 text-emerald-400" />
        ) : (
          <Copy className="w-4 h-4 text-gray-400" />
        )}
      </button>

      <a
        href={`https://testnet.suiscan.xyz/address/${currentAccount.address}`}
        target="_blank"
        rel="noopener noreferrer"
        className="p-2 rounded-xl bg-dark-100 border border-white/10 hover:bg-white/5 transition-colors"
        title="View on explorer"
      >
        <ExternalLink className="w-4 h-4 text-gray-400" />
      </a>

      <button
        onClick={handleDisconnect}
        className="p-2 rounded-xl bg-dark-100 border border-white/10 hover:bg-red-500/10 hover:border-red-500/30 transition-colors"
        title="Disconnect"
      >
        <LogOut className="w-4 h-4 text-gray-400 hover:text-red-400" />
      </button>
    </div>
  );
}