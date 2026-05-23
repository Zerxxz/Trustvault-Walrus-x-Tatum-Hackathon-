'use client';

import Link from 'next/link';
import { ExternalLink, MoreVertical } from 'lucide-react';
import StatusBadge from './StatusBadge';

interface CredentialCardProps {
  credential: {
    id: string;
    credential_type: string;
    issuer_name: string;
    holder_name: string;
    description: string;
    issued_at: string;
    is_active: boolean;
    walrus_blob_id: string;
  };
  viewMode?: 'issued' | 'held';
  onRevoke?: () => void;
}

const CREDENTIAL_TYPE_LABELS: Record<string, { icon: string; label: string }> = {
  degree: { icon: '🎓', label: 'Academic Degree' },
  certificate: { icon: '📜', label: 'Professional Certificate' },
  license: { icon: '🪪', label: 'License / Permit' },
  badge: { icon: '🏅', label: 'Skill Badge' },
  award: { icon: '🏆', label: 'Award / Honor' },
  other: { icon: '📄', label: 'Other Credential' },
};

export default function CredentialCard({ credential, viewMode = 'held', onRevoke }: CredentialCardProps) {
  const typeInfo = CREDENTIAL_TYPE_LABELS[credential.credential_type] || { icon: '📄', label: 'Credential' };
  
  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className="credential-card group">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <span className="text-3xl">{typeInfo.icon}</span>
          <div>
            <span className="text-xs text-gray-500 uppercase tracking-wider">{typeInfo.label}</span>
          </div>
        </div>
        <StatusBadge status={credential.is_active ? 'active' : 'revoked'} size="sm" />
      </div>

      {/* Title */}
      <h3 className="font-bold text-lg mb-1 group-hover:text-brand-400 transition-colors line-clamp-2">
        {credential.description}
      </h3>

      {/* Meta */}
      <div className="space-y-1 text-sm mb-4">
        <div className="flex items-center justify-between">
          <span className="text-gray-400">
            {viewMode === 'issued' ? 'Issued to' : 'Issued by'}
          </span>
          <span className="font-medium">
            {viewMode === 'issued' ? credential.holder_name : credential.issuer_name}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-gray-400">Date</span>
          <span>{formatDate(credential.issued_at)}</span>
        </div>
      </div>

      {/* ID Preview */}
      <div className="text-xs text-gray-500 font-mono mb-4 truncate">
        ID: {credential.id.slice(0, 16)}...{credential.id.slice(-6)}
      </div>

      {/* Actions */}
      <div className="flex gap-2 pt-4 border-t border-white/10">
        <Link
          href={`/verify?id=${credential.id}`}
          className="flex-1 px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-center text-sm transition-colors font-medium"
        >
          Verify
        </Link>
        <a
          href={`https://testnet.suiscan.xyz/object/${credential.id}`}
          target="_blank"
          rel="noopener noreferrer"
          className="px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-sm transition-colors"
          title="View on Explorer"
        >
          <ExternalLink className="w-4 h-4" />
        </a>
        {viewMode === 'issued' && credential.is_active && onRevoke && (
          <button
            onClick={onRevoke}
            className="px-3 py-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 text-sm transition-colors"
            title="Revoke Credential"
          >
            Revoke
          </button>
        )}
      </div>
    </div>
  );
}