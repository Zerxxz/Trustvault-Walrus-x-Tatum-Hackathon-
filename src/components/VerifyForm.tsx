'use client';

import { useState } from 'react';
import { Search, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

interface VerifyFormProps {
  onVerify: (credentialId: string) => void;
  loading?: boolean;
}

export default function VerifyForm({ onVerify, loading = false }: VerifyFormProps) {
  const [credentialId, setCredentialId] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!credentialId.trim()) {
      toast.error('Please enter a Credential ID');
      return;
    }

    if (credentialId.startsWith('0x') && credentialId.length < 10) {
      toast.error('Invalid Credential ID format');
      return;
    }

    onVerify(credentialId.trim());
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-4">
      <div className="relative flex-1">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
        <input
          type="text"
          value={credentialId}
          onChange={(e) => setCredentialId(e.target.value)}
          placeholder="Enter Credential ID (e.g., 0x...)"
          className="w-full pl-12 pr-4 py-4 rounded-xl bg-dark-100 border border-white/10 text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all text-lg"
          disabled={loading}
        />
      </div>
      <button
        type="submit"
        disabled={loading || !credentialId.trim()}
        className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 px-8"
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
    </form>
  );
}