import React from 'react'

export const Icon = () => (
  <svg width="26" height="26" viewBox="0 0 32 32" aria-hidden="true">
    <rect width="32" height="32" rx="7" fill="#1d2327" />
    <path d="M7 9l4.5 14L16 12l4.5 11L25 9" fill="none" stroke="#72aee6" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

export const Logo = () => (
  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 12, fontSize: 24, fontWeight: 700 }}>
    <Icon /> word-next
  </span>
)
