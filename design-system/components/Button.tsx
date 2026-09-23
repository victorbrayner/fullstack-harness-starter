'use client';

import React from 'react';
import { tokens } from '../tokens';

type ButtonProps = {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary';
  onClick?: () => void;
};

export function Button({ children, variant = 'primary', onClick }: ButtonProps) {
  const isPrimary = variant === 'primary';
  return (
    <button
      onClick={onClick}
      style={{
        padding: `${tokens.spacing[2]}px ${tokens.spacing[4]}px`,
        borderRadius: tokens.radius.md,
        border: isPrimary ? 'none' : `1px solid ${tokens.color.accent}`,
        backgroundColor: isPrimary ? tokens.color.accent : 'transparent',
        color: tokens.color.fg,
        cursor: 'pointer',
      }}
    >
      {children}
    </button>
  );
}
