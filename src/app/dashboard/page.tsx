'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Shield, ArrowLeft, Loader2, Plus, Search, ExternalLink } from 'lucide-react';
import WalletConnect from '@/components/WalletConnect';
import toast from 'react-hot-toast';

const CREDENTIAL_TYPE_LABELS: Record<string, { icon: string; label: string }> = {
  degree: { icon: '🎓', label: 'Academic Degree' },
  certificate: { icon: '📜', label: 'Professional Certificate' },
  license: { icon: '🪪', label: 'License / Permit' },
  badge: { icon: '🏅', label: 'Skill Badge' },
  award: { icon: '🏆', label: 'Award / Honor' },
  other: { icon: '📄', label: 'Other Credential' },
};

const mockCredentials = [
  {
    id: '0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890',
    credential_type: 'degree',
    issuer_name: 'Stanford University',
    holder_name: 'Alex Johnson',
    description: 'Bachelor of Science in Computer Science',
    issued_at: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000).toISOString(),
    is_active: true,
    walrus_blob_id: 'walrus_abc123',
  },
  {
    id: '0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef',
    credential_type: 'certificate',
    issuer_name: 'AWS',
    holder_name: 'Alex Johnson',
    description: 'AWS Certified Solutions Architect',
    issued_at: new Date(Date.now() - 180 * 24 * 60 * 60 * 1000).toISOString(),
    is_active: true,
    walrus_blob_id: 'walrus_def456',
  },
  {
    id: '0x9876543210fedcba9876543210fedcba9876543210fedcba9876543210fedcba',
    credential_type: 'badge',
    issuer_name: 'GitHub',
    holder_name: 'Alex Johnson',
    description: 'Top Contributor Badge 2025',
    issued_at: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(),
    is_active: false,
    walrus_blob_id: 'walrus_ghi789',
  },
];

type TabType = 'issued' | 'held';

export default function DashboardPage() {
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState<TabType>('issued');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleWalletConnected = (address: string) => {
    setWalletAddress(address);
  };

  const filteredCredentials = mockCredentials.filter(cred => {
    const matchesSearch = 
      cred.issuer_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      cred.holder_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      cred.description.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (activeTab === 'issued') {
      return cred.issuer_name === 'Alex Johnson (Mock)' && matchesSearch;
    }
    return matchesSearch;
  });

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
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
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500 to-purple-500 flex items-center justify-center">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold text-gradient">TrustVault</span>
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/" className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors">
              <ArrowLeft className="w-4 h-4" />
              <span className="text-sm">Back</span>
            </Link>
            <WalletConnect onConnected={handleWalletConnected} />
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="pt-28 pb-16 px-6">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
            <div>
              <h1 className="text-3xl font-bold mb-2">Dashboard</h1>
              <p className="text-gray-400">
                {walletAddress ? (
                  <>Managing credentials from <span className="font-mono text-sm text-brand-400">{walletAddress.slice(0, 10)}...</span></>
                ) : (
                  'Connect your wallet to view credentials'
                )}
              </p>
            </div>
            <div className="flex gap-3">
              <Link href="/issuer" className="btn-primary flex items-center gap-2">
                <Plus className="w-5 h-5" />
                Issue Credential
              </Link>
            </div>
          </div>

          {/* Wallet Check */}
          {!walletAddress ? (
            <div className="glass-card p-12 text-center">
              <div className="w-16 h-16 rounded-full bg-brand-500/10 flex items-center justify-center mx-auto mb-4">
                <Shield className="w-8 h-8 text-brand-400" />
              </div>
              <h2 className="text-xl font-bold mb-2">Connect Your Wallet</h2>
              <p className="text-gray-400 mb-6">Connect a Sui wallet to view your credentials</p>
              <WalletConnect onConnected={handleWalletConnected} />
            </div>
          ) : (
            <>
              {/* Tabs */}
              <div className="flex gap-2 mb-6">
                <button
                  onClick={() => setActiveTab('issued')}
                  className={`px-6 py-3 rounded-xl font-medium transition-all ${
                    activeTab === 'issued'
                      ? 'bg-brand-500 text-white'
                      : 'bg-dark-100 text-gray-400 hover:text-white'
                  }`}
                >
                  Issued by Me ({mockCredentials.filter(c => c.issuer_name === 'Alex Johnson (Mock)').length})
                </button>
                <button
                  onClick={() => setActiveTab('held')}
                  className={`px-6 py-3 rounded-xl font-medium transition-all ${
                    activeTab === 'held'
                      ? 'bg-brand-500 text-white'
                      : 'bg-dark-100 text-gray-400 hover:text-white'
                  }`}
                >
                  Held by Me ({mockCredentials.length})
                </button>
              </div>

              {/* Search */}
              <div className="relative mb-6">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search credentials..."
                  className="w-full pl-12 pr-4 py-3 rounded-xl bg-dark-100 border border-white/10 text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>

              {/* Credentials Grid */}
              {loading ? (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="glass-card p-6 animate-pulse">
                      <div className="h-4 bg-white/10 rounded w-1/3 mb-4" />
                      <div className="h-6 bg-white/10 rounded w-2/3 mb-2" />
                      <div className="h-4 bg-white/10 rounded w-full mb-4" />
                      <div className="h-3 bg-white/10 rounded w-1/2" />
                    </div>
                  ))}
                </div>
              ) : filteredCredentials.length === 0 ? (
                <div className="glass-card p-12 text-center">
                  <div className="w-16 h-16 rounded-full bg-dark-100 flex items-center justify-center mx-auto mb-4">
                    <Search className="w-8 h-8 text-gray-600" />
                  </div>
                  <h3 className="text-lg font-medium mb-2">No Credentials Found</h3>
                  <p className="text-gray-500 text-sm mb-6">
                    {searchQuery ? 'Try adjusting your search query' : 'You haven\'t issued or received any credentials yet'}
                  </p>
                  <Link href="/issuer" className="btn-primary inline-flex items-center gap-2">
                    <Plus className="w-5 h-5" />
                    Issue First Credential
                  </Link>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredCredentials.map((cred) => {
                    const typeInfo = CREDENTIAL_TYPE_LABELS[cred.credential_type] || { icon: '📄', label: 'Credential' };
                    return (
                      <div key={cred.id} className="credential-card group">
                        {/* Status Badge */}
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center gap-2">
                            <span className="text-2xl">{typeInfo.icon}</span>
                            <span className="text-sm text-gray-400">{typeInfo.label}</span>
                          </div>
                          <div className={`badge-${cred.is_active ? 'active' : 'revoked'}`}>
                            {cred.is_active ? '✓ Active' : '✗ Revoked'}
                          </div>
                        </div>

                        {/* Title */}
                        <h3 className="font-bold text-lg mb-1 group-hover:text-brand-400 transition-colors">
                          {cred.description}
                        </h3>

                        {/* Issuer/Holder */}
                        <p className="text-sm text-gray-400 mb-4">
                          {activeTab === 'issued' ? `Issued to: ${cred.holder_name}` : `Issued by: ${cred.issuer_name}`}
                        </p>

                        {/* Meta */}
                        <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
                          <span>{formatDate(cred.issued_at)}</span>
                          <span className="font-mono">{cred.id.slice(0, 8)}...</span>
                        </div>

                        {/* Actions */}
                        <div className="flex gap-2 pt-4 border-t border-white/10">
                          <Link
                            href={`/verify?id=${cred.id}`}
                            className="flex-1 px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-center text-sm transition-colors"
                          >
                            Verify
                          </Link>
                          <a
                            href={`https://testnet.suiscan.xyz/object/${cred.id}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-sm transition-colors"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </a>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}