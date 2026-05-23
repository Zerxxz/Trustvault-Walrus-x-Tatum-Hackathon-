'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Shield, ArrowLeft, User, Settings, Copy, Check, ExternalLink, LogOut, Loader2 } from 'lucide-react';
import WalletConnect from '@/components/WalletConnect';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleWalletConnected = (address: string) => {
    setWalletAddress(address);
  };

  const copyAddress = async () => {
    if (!walletAddress) return;
    await navigator.clipboard.writeText(walletAddress);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast.success('Address copied!');
  };

  if (!mounted) {
    return (
      <div className="min-h-screen bg-dark-300 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-brand-400" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dark-300 relative">
      {/* Background */}
      <div className="fixed inset-0 bg-grid pointer-events-none" />
      <div className="fixed top-1/4 right-1/4 w-96 h-96 bg-brand-500/5 rounded-full blur-3xl" />

      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass-card border-b border-white/5">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500 to-purple-500 flex items-center justify-center">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold text-gradient">TrustVault</span>
          </Link>
          <Link href="/" className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors">
            <ArrowLeft className="w-4 h-4" />
            <span className="text-sm">Back</span>
          </Link>
        </div>
      </nav>

      {/* Main Content */}
      <main className="pt-28 pb-16 px-6">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold mb-8">Profile</h1>

          {/* Wallet Section */}
          <div className="glass-card p-6 mb-6">
            <div className="flex items-center gap-2 mb-4">
              <User className="w-5 h-5 text-brand-400" />
              <h2 className="text-lg font-bold">Connected Wallet</h2>
            </div>

            {walletAddress ? (
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="flex-1">
                    <div className="text-sm text-gray-400 mb-1">Sui Address</div>
                    <div className="font-mono text-lg">{walletAddress}</div>
                  </div>
                  <button
                    onClick={copyAddress}
                    className="p-3 rounded-xl bg-dark-100 border border-white/10 hover:bg-white/5 transition-colors"
                  >
                    {copied ? (
                      <Check className="w-5 h-5 text-emerald-400" />
                    ) : (
                      <Copy className="w-5 h-5 text-gray-400" />
                    )}
                  </button>
                  <a
                    href={`https://testnet.suiscan.xyz/address/${walletAddress}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-3 rounded-xl bg-dark-100 border border-white/10 hover:bg-white/5 transition-colors"
                  >
                    <ExternalLink className="w-5 h-5 text-gray-400" />
                  </a>
                </div>
                <div className="flex gap-3 pt-4 border-t border-white/10">
                  <Link href="/dashboard" className="btn-primary">
                    View Dashboard
                  </Link>
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-gray-400 mb-4">Connect your wallet to view your profile</p>
                <WalletConnect onConnected={handleWalletConnected} />
              </div>
            )}
          </div>

          {/* Stats Section */}
          {walletAddress && (
            <div className="grid md:grid-cols-3 gap-4 mb-6">
              <div className="glass-card p-6 text-center">
                <div className="text-3xl font-bold text-gradient mb-2">0</div>
                <div className="text-sm text-gray-400">Credentials Issued</div>
              </div>
              <div className="glass-card p-6 text-center">
                <div className="text-3xl font-bold text-gradient mb-2">0</div>
                <div className="text-sm text-gray-400">Credentials Held</div>
              </div>
              <div className="glass-card p-6 text-center">
                <div className="text-3xl font-bold text-gradient mb-2">0</div>
                <div className="text-sm text-gray-400">Verifications</div>
              </div>
            </div>
          )}

          {/* Settings Section */}
          <div className="glass-card p-6">
            <div className="flex items-center gap-2 mb-4">
              <Settings className="w-5 h-5 text-brand-400" />
              <h2 className="text-lg font-bold">Settings</h2>
            </div>
            <div className="space-y-4 text-sm">
              <div className="flex items-center justify-between py-2 border-b border-white/5">
                <span className="text-gray-400">Network</span>
                <span className="text-brand-400">Sui Testnet</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-white/5">
                <span className="text-gray-400">RPC Provider</span>
                <span className="text-brand-400">Tatum</span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-gray-400">Storage</span>
                <span className="text-brand-400">Walrus</span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}