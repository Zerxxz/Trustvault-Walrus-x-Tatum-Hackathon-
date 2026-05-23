'use client';

import { CheckCircle, XCircle, Clock, AlertTriangle } from 'lucide-react';

interface StatusBadgeProps {
  status: 'active' | 'revoked' | 'expired' | 'pending';
  showIcon?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

const statusConfig = {
  active: {
    label: 'Active',
    icon: CheckCircle,
    className: 'badge-active',
  },
  revoked: {
    label: 'Revoked',
    icon: XCircle,
    className: 'badge-revoked',
  },
  expired: {
    label: 'Expired',
    icon: Clock,
    className: 'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium bg-yellow-500/20 text-yellow-400 border border-yellow-500/30',
  },
  pending: {
    label: 'Pending',
    icon: AlertTriangle,
    className: 'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium bg-gray-500/20 text-gray-400 border border-gray-500/30',
  },
};

export default function StatusBadge({ status, showIcon = true, size = 'md' }: StatusBadgeProps) {
  const config = statusConfig[status];
  const Icon = config.icon;

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5 gap-1',
    md: 'text-sm px-3 py-1 gap-1.5',
    lg: 'text-base px-4 py-2 gap-2',
  };

  const iconSizes = {
    sm: 'w-3 h-3',
    md: 'w-4 h-4',
    lg: 'w-5 h-5',
  };

  return (
    <span className={`${config.className} ${sizeClasses[size]}`}>
      {showIcon && <Icon className={iconSizes[size]} />}
      {config.label}
    </span>
  );
}