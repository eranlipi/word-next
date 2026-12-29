import { getModuleSettings } from '@word-next/core/site'
import React from 'react'
import { strings } from '@/theme/strings'
import './whatsapp.css'

/** Israeli numbers may be typed with a leading zero; WhatsApp links need the country code. */
export const toInternational = (phone: string) => phone.replace(/\D/g, '').replace(/^00/, '').replace(/^0/, '972')

export default async function WhatsappButton() {
  const settings = await getModuleSettings('whatsapp')
  const phone = toInternational(String(settings?.phone ?? ''))
  if (phone.length < 8) return null
  const text = settings?.text ? `?text=${encodeURIComponent(String(settings.text))}` : ''
  return (
    <a className="whatsapp" href={`https://wa.me/${phone}${text}`} target="_blank" rel="noopener noreferrer" aria-label={strings.whatsapp}>
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true"><path d="M4 20l1.3-4A8 8 0 1 1 8.5 19z" /><path d="M8.5 11h.01M12 11h.01M15.5 11h.01" strokeLinecap="round" strokeWidth="2.4" /></svg>
    </a>
  )
}
