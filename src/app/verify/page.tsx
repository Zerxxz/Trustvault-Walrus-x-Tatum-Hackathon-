'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Search, Shield, CheckCircle, XCircle, AlertTriangle, Loader2, ExternalLink, FileText, Calendar, User, Building } from 'lucide-react';
import toast from 'react-hot-toast';

const networks = {
  testnet: { explorer: 'https://testnet.suiscan.xyz' },
  mainnet: { explorer: 'https://suiscan.xyz' },
};

interface CredentialVerification {
  is_valid: boolean;
  is_expired: boolean;
  issuer: string;
  issuer_name: string;
  holder: string;
  holder_name: string;
  credential_type: string;
  description: string;
  walrus_blob_id: string;
  document_hash: string;
  issued_at: string;
  expires_at: string | null;
  revoked_at: string | null;
  revoke_reason: string | null;
}

const CREDENTIAL_TYPE_LABELS: Record<string, string> = {
  degree: '🎓 Academic Degree',
  certificate: '📜 Professional Certificate',
  license: '🪪 License / Permit',
  badge: '🏅 Skill Badge',
  award: '🏆 Award / Honor',
  other: '📄 Other Credential',
};

export default function VerifyPage() {
  const [credentialId, setCredentialId] = useState('');
  const [loading, setLoading] = useState(false);
  const [verification, setVerification] = useState<CredentialVerification | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [searched, setSearched] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleVerify = async () => {
    if (!credentialId.trim()) {
      toast.error('Please enter a Credential ID');
      return;
    }

    setLoading(true);
    setError(null);
    setVerification(null);
    setSearched(true);

    try {
      // In production, this would call the Tatum API
      // For demo, we'll simulate a verification response
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Simulate finding a credential (in production, this would fetch from chain)
      // For demo purposes, if the ID starts with "0x", show a mock verified credential
      if (credentialId.startsWith('0x') && credentialId.length > 10) {
        setVerification({
          is_valid: true,
          is_expired: false,
          issuer: '0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef',
          issuer_name: 'Stanford University',
          holder: credentialId.slice(0, 66),
          holder_name: 'Alex Johnson',
          credential_type: 'degree',
          description: 'Bachelor of Science in Computer Science, graduated with honors. Awarded for outstanding academic performance and research contributions.',
          walrus_blob_id: `walrus_${Date.now()}_abc123`,
          document_hash: 'a'.repeat(64),
          issued_at: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000).toISOString(),
          expires_at: null,
          revoked_at: null,
          revoke_reason: null,
        });
      } else {
        setError('Credential not found. Please check the Credential ID and try again.');
      }
    } catch (err) {
      console.error('Verify error:', err);
      setError('Failed to verify credential. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleVerify();
    }
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatAddress = (addr: string) => {
    if (!addr || addr.length < 16) return addr;
    return `${addr.slice(0, 8)}...${addr.slice(-6)}`;
  };

  const handleRetrieveFromWalrus = async () => {
    if (!verification?.walrus_blob_id) return;
    
    toast.loading('Retrieving document from Walrus...', { id: 'walrus-retrieve' });
    
    // Simulate retrieval
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    toast.success('Document retrieved! Opening in new tab...', { id: 'walrus-retrieve' });
    // In production, this would open the actual Walrus-stored document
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
      <div className="fixed top-1/4 left-1/4 w-96 h-96 bg-brand-500/5 rounded-full blur-3xl" />

      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass-card border-b border-white/5">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500 to-purple-500 flex items-center justify-center">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold text-gradient">TrustVault</span>
          </Link>
          <Link href="/" className="text-sm text-gray-400 hover:text-white transition-colors">
            Back to Home
          </Link>
        </div>
      </nav>

      {/* Main Content */}
      <main className="pt-32 pb-16 px-6">
        <div className="max-w-3xl mx-auto">
          {/* Header */}
          <div className="text-center mb-10">
            <div className="w-16 h-16 rounded-full bg-brand-500/10 flex items-center justify-center mx-auto mb-4">
              <Search className="w-8 h-8 text-brand-400" />
            </div>
            <h1 className="text-3xl font-bold mb-3">Verify Credential</h1>
            <p className="text-gray-400">
              Enter a Credential ID to verify its authenticity on the Sui blockchain
            </p>
          </div>

          {/* Search Box */}
          <div className="glass-card p-6 mb-8">
            <div className="flex gap-4">
              <input
                type="text"
                value={credentialId}
                onChange={(e) => setCredentialId(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Enter Credential ID (e.g., 0x...)"
                className="flex-1 input-field font-mono"
              />
              <button
                onClick={handleVerify}
                disabled={loading || !credentialId.trim()}
                className="btn-primary disabled:opacity-50 flex items-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Verifying...
                  </>
                ) : (
                  <>
                    <Search className="w-5 h-5" />
                    Verify
                  </>
                )}
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-3">
              You can find the Credential ID in the certificate or from the issuer.
            </p>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="glass-card p-12 text-center">
              <Loader2 className="w-12 h-12 animate-spin text-brand-400 mx-auto mb-4" />
              <p className="text-gray-400">Verifying credential on Sui blockchain...</p>
            </div>
          )}

          {/* Error State */}
          {error && !loading && (
            <div className="glass-card p-8 text-center border border-red-500/20">
              <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center mx-auto mb-4">
                <XCircle className="w-8 h-8 text-red-400" />
              </div>
              <h2 className="text-xl font-bold text-red-400 mb-2">Credential Not Found</h2>
              <p className="text-gray-400">{error}</p>
            </div>
          )}

          {/* Verification Result */}
          {verification && !loading && (
            <div className="space-y-6 animate-fade-in">
              {/* Status Banner */}
              <div className={`glass-card p-6 text-center ${
                verification.is_valid && !verification.is_expired
                  ? 'border border-emerald-500/30'
                  : 'border border-red-500/30'
              }`}>
                <div className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 ${
                  verification.is_valid && !verification.is_expired
                    ? 'bg-emerald-500/20'
                    : 'bg-red-500/20'
                }`}>
                  {verification.is_valid && !verification.is_expired ? (
                    <CheckCircle className="w-10 h-10 text-emerald-400" />
                  ) : (
                    <XCircle className="w-10 h-10 text-red-400" />
                  )}
                </div>
                
                <h2 className={`text-2xl font-bold mb-2 ${
                  verification.is_valid && !verification.is_expired
                    ? 'text-emerald-400'
                    : 'text-red-400'
                }`}>
                  {verification.is_valid && !verification.is_expired
                    ? '✓ CREDENTIAL VERIFIED'
                    : '✗ CREDENTIAL INVALID'}
                </h2>
                
                {verification.is_expired && (
                  <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-yellow-500/10 border border-yellow-500/30 mt-2">
                    <AlertTriangle className="w-4 h-4 text-yellow-400" />
                    <span className="text-sm text-yellow-400">This credential has expired</span>
                  </div>
                )}
                
                {!verification.is_valid && (
                  <div className="mt-4 text-left glass-card p-4 bg-red-500/5">
                    <p className="text-sm text-gray-400">
                      {verification.revoked_at 
                        ? `This credential was revoked on ${formatDate(verification.revoked_at)}`
                        : 'This credential is not valid. It may have been revoked or does not exist.'
                      }
                      {verification.revoke_reason && (
                        <span className="block mt-2 text-red-400">
                          Reason: {verification.revoke_reason}
                        </span>
                      )}
                    </p>
                  </div>
                )}
              </div>

              {/* Credential Details */}
              {verification.is_valid && (
                <div className="glass-card p-6 space-y-6">
                  <h3 className="font-bold text-lg flex items-center gap-2">
                    <FileText className="w-5 h-5 text-brand-400" />
                    Credential Details
                  </h3>

                  {/* Type & Description */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 p-4 rounded-xl bg-brand-500/5 border border-brand-500/20">
                      <div className="text-3xl">
                        {CREDENTIAL_TYPE_LABELS[verification.credential_type]?.split(' ')[0] || '📄'}
                      </div>
                      <div>
                        <div className="font-bold text-lg">
                          {CREDENTIAL_TYPE_LABELS[verification.credential_type]?.slice(2) || verification.credential_type}
                        </div>
                        <div className="text-sm text-gray-400">{verification.description}</div>
                      </div>
                    </div>
                  </div>

                  {/* Details Grid */}
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="glass-card p-4 bg-dark-200/50">
                      <div className="flex items-center gap-2 text-gray-400 mb-2">
                        <Building className="w-4 h-4" />
                        <span className="text-sm">Issuer</span>
                      </div>
                      <div className="font-medium">{verification.issuer_name}</div>
                      <div className="text-xs text-gray-500 font-mono mt-1">
                        {formatAddress(verification.issuer)}
                      </div>
                    </div>

                    <div className="glass-card p-4 bg-dark-200/50">
                      <div className="flex items-center gap-2 text-gray-400 mb-2">
                        <User className="w-4 h-4" />
                        <span className="text-sm">Holder</span>
                      </div>
                      <div className="font-medium">{verification.holder_name}</div>
                      <div className="text-xs text-gray-500 font-mono mt-1">
                        {formatAddress(verification.holder)}
                      </div>
                    </div>

                    <div className="glass-card p-4 bg-dark-200/50">
                      <div className="flex items-center gap-2 text-gray-400 mb-2">
                        <Calendar className="w-4 h-4" />
                        <span className="text-sm">Issued Date</span>
                      </div>
                      <div className="font-medium">{formatDate(verification.issued_at)}</div>
                    </div>

                    {verification.expires_at && (
                      <div className="glass-card p-4 bg-dark-200/50">
                        <div className="flex items-center gap-2 text-gray-400 mb-2">
                          <AlertTriangle className="w-4 h-4" />
                          <span className="text-sm">Expires</span>
                        </div>
                        <div className="font-medium text-yellow-400">{formatDate(verification.expires_at)}</div>
                      </div>
                    )}
                  </div>

                  {/* Document Hash */}
                  <div className="glass-card p-4 bg-dark-200/50">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-400">Document SHA-256 Hash</span>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(verification.document_hash);
                          toast.success('Hash copied!');
                        }}
                        className="text-xs text-brand-400 hover:underline"
                      >
                        Copy
                      </button>
                    </div>
                    <code className="text-xs font-mono break-all text-gray-300">
                      {verification.document_hash}
                    </code>
                    <p className="text-xs text-emerald-400 mt-2 flex items-center gap-1">
                      <CheckCircle className="w-3 h-3" />
                      This hash verifies the document hasn't been modified
                    </p>
                  </div>

                  {/* Walrus Storage */}
                  <div className="glass-card p-4 bg-dark-200/50">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-400">Walrus Storage Reference</span>
                    </div>
                    <code className="text-xs font-mono break-all text-gray-300">
                      {verification.walrus_blob_id}
                    </code>
                    <div className="flex gap-3 mt-3">
                      <button
                        onClick={handleRetrieveFromWalrus}
                        className="text-xs text-brand-400 hover:underline flex items-center gap-1"
                      >
                        Retrieve Original Document →
                      </button>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-4 pt-4 border-t border-white/10">
                    <a
                      href={`${networks.testnet.explorer}/object/${verification.walrus_blob_id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 px-4 py-3 rounded-xl border border-white/20 text-gray-300 hover:text-white hover:border-white/40 transition-all flex items-center justify-center gap-2 text-sm"
                    >
                      View on Explorer
                      <ExternalLink className="w-4 h-4" />
                    </a>
                    <Link
                      href="/issuer"
                      className="flex-1 btn-primary text-center"
                    >
                      Issue Your Own
                    </Link>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Empty State */}
          {!searched && !loading && (
            <div className="text-center py-12">
              <div className="w-20 h-20 rounded-full bg-dark-100 flex items-center justify-center mx-auto mb-4">
                <Shield className="w-10 h-10 text-gray-600" />
              </div>
              <h3 className="text-lg font-medium mb-2">No Credential Entered</h3>
              <p className="text-gray-500 text-sm max-w-md mx-auto">
                Enter a Credential ID above to verify its authenticity. 
                The verification checks the blockchain record and document integrity.
              </p>
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="py-8 px-6 border-t border-white/5">
        <div className="max-w-5xl mx-auto text-center text-sm text-gray-500">
          Powered by Sui blockchain + Tatum RPC + Walrus Storage
        </div>
      </footer>
    </div>
  );
}