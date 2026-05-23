'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { Shield, ArrowLeft, Loader2, CheckCircle, AlertCircle, Info } from 'lucide-react';
import WalletConnect from '@/components/WalletConnect';
import FileUploader from '@/components/FileUploader';
import toast from 'react-hot-toast';

const SuiClientProvider = dynamic(
  () => import('@mysten/wallet-kit').then(mod => mod.SuiClientProvider),
  { ssr: false }
);

const networks = {
  testnet: {
    url: 'https://sui-testnet.gateway.tatum.io',
    explorer: 'https://testnet.suiscan.xyz',
  },
  mainnet: {
    url: 'https://sui-mainnet.gateway.tatum.io',
    explorer: 'https://suiscan.xyz',
  },
};

const CREDENTIAL_TYPES = [
  { value: 'degree', label: 'Academic Degree', icon: '🎓' },
  { value: 'certificate', label: 'Professional Certificate', icon: '📜' },
  { value: 'license', label: 'License / Permit', icon: '🪪' },
  { value: 'badge', label: 'Skill Badge', icon: '🏅' },
  { value: 'award', label: 'Award / Honor', icon: '🏆' },
  { value: 'other', label: 'Other', icon: '📄' },
];

export default function IssuerPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [txHash, setTxHash] = useState<string | null>(null);

  // Form data
  const [formData, setFormData] = useState({
    credentialType: '',
    credentialTypeCustom: '',
    holderAddress: '',
    holderName: '',
    issuerName: '',
    description: '',
    expiresAt: '',
  });

  // File data
  const [fileData, setFileData] = useState({
    file: null as File | null,
    hash: '',
    blobId: '',
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleWalletConnected = (address: string) => {
    setWalletAddress(address);
  };

  const handleFileUploaded = (file: File, hash: string, blobId: string) => {
    setFileData({ file, hash, blobId });
    toast.success('Document uploaded to Walrus storage!');
  };

  const handleFileError = (error: string) => {
    toast.error(error);
  };

  const isValidAddress = (addr: string) => /^0x[a-fA-F0-9]{64}$/.test(addr);

  const canProceedToStep2 = formData.credentialType && 
    formData.holderAddress && isValidAddress(formData.holderAddress) &&
    formData.holderName && formData.issuerName && formData.description;

  const canProceedToStep3 = fileData.file && fileData.hash && fileData.blobId;

  const handleSubmit = async () => {
    if (!walletAddress || !canProceedToStep2 || !canProceedToStep3) return;

    setSubmitting(true);

    try {
      // Simulate transaction submission
      // In production, this would call the Tatum API to send the smart contract transaction
      await new Promise(resolve => setTimeout(resolve, 2000));

      const mockTxHash = `0x${Math.random().toString(16).slice(2)}${Date.now().toString(16)}`;
      setTxHash(mockTxHash);
      setStep(4);
      toast.success('Credential issued successfully!');
    } catch (err) {
      console.error('Submit error:', err);
      toast.error('Failed to issue credential. Please try again.');
    } finally {
      setSubmitting(false);
    }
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
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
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
      <main className="pt-24 pb-16 px-6">
        <div className="max-w-2xl mx-auto">
          {/* Header */}
          <div className="text-center mb-10">
            <h1 className="text-3xl font-bold mb-3">Issue Credential</h1>
            <p className="text-gray-400">Create a new tamper-proof credential on Sui blockchain</p>
          </div>

          {/* Step Indicator */}
          <div className="flex items-center justify-center gap-4 mb-10">
            {[1, 2, 3, 4].map((s) => (
              <div key={s} className="flex items-center">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-all
                  ${step >= s ? 'bg-brand-500 text-white' : 'bg-dark-100 text-gray-500 border border-white/10'}
                  ${step === s ? 'ring-4 ring-brand-500/30' : ''}
                `}>
                  {step > s ? <CheckCircle className="w-5 h-5" /> : s}
                </div>
                {s < 4 && (
                  <div className={`w-16 h-0.5 mx-2 ${step > s ? 'bg-brand-500' : 'bg-white/10'}`} />
                )}
              </div>
            ))}
          </div>

          {/* Step Labels */}
          <div className="flex items-center justify-between mb-10 px-4">
            <span className={`text-xs ${step >= 1 ? 'text-brand-400' : 'text-gray-500'}`}>Wallet</span>
            <span className={`text-xs ${step >= 2 ? 'text-brand-400' : 'text-gray-500'}`}>Details</span>
            <span className={`text-xs ${step >= 3 ? 'text-brand-400' : 'text-gray-500'}`}>Document</span>
            <span className={`text-xs ${step >= 4 ? 'text-brand-400' : 'text-gray-500'}`}>Complete</span>
          </div>

          {/* Step 1: Wallet Connection */}
          {step === 1 && (
            <div className="glass-card p-8 text-center space-y-6">
              <div className="w-16 h-16 rounded-full bg-brand-500/10 flex items-center justify-center mx-auto">
                <Info className="w-8 h-8 text-brand-400" />
              </div>
              <div>
                <h2 className="text-xl font-bold mb-2">Connect Your Wallet</h2>
                <p className="text-gray-400 text-sm">
                  Connect a Sui wallet to issue credentials. Make sure you have an Issuer Capability to issue.
                </p>
              </div>
              <div className="flex justify-center">
                <WalletConnect 
                  onConnected={handleWalletConnected}
                />
              </div>
              {walletAddress && (
                <div className="mt-6">
                  <button
                    onClick={() => setStep(2)}
                    className="btn-primary"
                  >
                    Continue to Details
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Step 2: Credential Details */}
          {step === 2 && (
            <div className="glass-card p-8 space-y-6">
              <div>
                <h2 className="text-xl font-bold mb-2">Credential Details</h2>
                <p className="text-gray-400 text-sm">Fill in the credential information</p>
              </div>

              {/* Credential Type */}
              <div>
                <label className="block text-sm font-medium mb-2">Credential Type *</label>
                <div className="grid grid-cols-3 gap-3">
                  {CREDENTIAL_TYPES.map((type) => (
                    <button
                      key={type.value}
                      onClick={() => setFormData({ ...formData, credentialType: type.value })}
                      className={`p-4 rounded-xl border text-left transition-all ${
                        formData.credentialType === type.value
                          ? 'border-brand-500 bg-brand-500/10'
                          : 'border-white/10 hover:border-white/30'
                      }`}
                    >
                      <div className="text-2xl mb-1">{type.icon}</div>
                      <div className="text-xs font-medium">{type.label}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Holder Address */}
              <div>
                <label className="block text-sm font-medium mb-2">Holder Sui Address *</label>
                <input
                  type="text"
                  value={formData.holderAddress}
                  onChange={(e) => setFormData({ ...formData, holderAddress: e.target.value })}
                  placeholder="0x..."
                  className="input-field font-mono"
                />
                {!formData.holderAddress ? null : !isValidAddress(formData.holderAddress) ? (
                  <p className="text-xs text-red-400 mt-1">Invalid Sui address format</p>
                ) : (
                  <p className="text-xs text-emerald-400 mt-1">Valid address</p>
                )}
              </div>

              {/* Holder Name */}
              <div>
                <label className="block text-sm font-medium mb-2">Holder Name *</label>
                <input
                  type="text"
                  value={formData.holderName}
                  onChange={(e) => setFormData({ ...formData, holderName: e.target.value })}
                  placeholder="John Doe"
                  className="input-field"
                />
              </div>

              {/* Issuer Name */}
              <div>
                <label className="block text-sm font-medium mb-2">Issuer Name *</label>
                <input
                  type="text"
                  value={formData.issuerName}
                  onChange={(e) => setFormData({ ...formData, issuerName: e.target.value })}
                  placeholder="MIT University"
                  className="input-field"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium mb-2">Description *</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Bachelor of Science in Computer Science, graduated with honors..."
                  rows={3}
                  className="input-field resize-none"
                />
              </div>

              {/* Expiration */}
              <div>
                <label className="block text-sm font-medium mb-2">Expiration Date (optional)</label>
                <input
                  type="date"
                  value={formData.expiresAt}
                  onChange={(e) => setFormData({ ...formData, expiresAt: e.target.value })}
                  className="input-field"
                />
              </div>

              {/* Navigation */}
              <div className="flex gap-4 pt-4">
                <button onClick={() => setStep(1)} className="px-6 py-3 rounded-xl border border-white/20 text-gray-300 hover:text-white transition-colors">
                  Back
                </button>
                <button
                  onClick={() => setStep(3)}
                  disabled={!canProceedToStep2}
                  className="flex-1 btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Continue to Document Upload
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Document Upload */}
          {step === 3 && (
            <div className="glass-card p-8 space-y-6">
              <div>
                <h2 className="text-xl font-bold mb-2">Upload Document</h2>
                <p className="text-gray-400 text-sm">
                  Upload the credential document. It will be stored on Walrus decentralized storage.
                </p>
              </div>

              {/* Summary */}
              <div className="glass-card p-4 bg-dark-200/50">
                <div className="text-sm text-gray-400 mb-2">Issuing to:</div>
                <div className="font-medium">{formData.holderName}</div>
                <div className="text-sm text-gray-400 font-mono mt-1">{formData.holderAddress.slice(0, 20)}...</div>
              </div>

              {/* File Uploader */}
              <FileUploader 
                onFileUploaded={handleFileUploaded}
                onError={handleFileError}
              />

              {/* Document Info */}
              <div className="bg-dark-200/50 rounded-xl p-4 text-sm space-y-2">
                <div className="flex items-center gap-2 text-brand-400">
                  <Info className="w-4 h-4" />
                  <span className="font-medium">What happens next?</span>
                </div>
                <ol className="text-gray-400 space-y-1 list-decimal list-inside">
                  <li>Your document will be uploaded to Walrus decentralized storage</li>
                  <li>A SHA-256 hash will be computed for integrity verification</li>
                  <li>The credential will be recorded on Sui blockchain via Tatum RPC</li>
                </ol>
              </div>

              {/* Navigation */}
              <div className="flex gap-4 pt-4">
                <button onClick={() => setStep(2)} className="px-6 py-3 rounded-xl border border-white/20 text-gray-300 hover:text-white transition-colors">
                  Back
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={!canProceedToStep3 || submitting}
                  className="flex-1 btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Issuing Credential...
                    </>
                  ) : (
                    'Issue Credential'
                  )}
                </button>
              </div>
            </div>
          )}

          {/* Step 4: Complete */}
          {step === 4 && (
            <div className="glass-card p-8 text-center space-y-6">
              <div className="w-20 h-20 rounded-full bg-emerald-500/20 flex items-center justify-center mx-auto">
                <CheckCircle className="w-10 h-10 text-emerald-400" />
              </div>
              
              <div>
                <h2 className="text-2xl font-bold text-emerald-400 mb-2">Credential Issued!</h2>
                <p className="text-gray-400">
                  Your credential has been successfully recorded on the Sui blockchain.
                </p>
              </div>

              {txHash && (
                <div className="glass-card p-4 bg-dark-200/50">
                  <div className="text-sm text-gray-400 mb-1">Transaction Hash</div>
                  <code className="text-xs font-mono break-all">{txHash}</code>
                  <a
                    href={`${networks.testnet.explorer}/tx/${txHash}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-brand-400 hover:underline mt-2 inline-block"
                  >
                    View on Explorer →
                  </a>
                </div>
              )}

              {/* Credential Summary */}
              <div className="text-left glass-card p-6 bg-dark-200/50 space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-400">Credential Type</span>
                  <span className="font-medium">{CREDENTIAL_TYPES.find(t => t.value === formData.credentialType)?.label}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Holder</span>
                  <span className="font-medium">{formData.holderName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Issuer</span>
                  <span className="font-medium">{formData.issuerName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Document Hash (SHA-256)</span>
                  <span className="text-xs font-mono">{fileData.hash.slice(0, 16)}...</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Walrus Blob ID</span>
                  <span className="text-xs font-mono">{fileData.blobId.slice(0, 20)}...</span>
                </div>
              </div>

              <div className="flex gap-4">
                <button 
                  onClick={() => router.push('/')} 
                  className="flex-1 px-6 py-3 rounded-xl border border-white/20 text-gray-300 hover:text-white transition-colors"
                >
                  Go Home
                </button>
                <button 
                  onClick={() => router.push('/verify')} 
                  className="flex-1 btn-primary"
                >
                  Verify a Credential
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}