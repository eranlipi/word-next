'use client'
import { useTranslation } from '@payloadcms/ui'
import { useMemo } from 'react'
import { words } from '../lib/words'

/** The core's texts in the language this person chose for the admin. */
export function useWords() {
  const { i18n } = useTranslation()
  return useMemo(() => Object.assign(words(i18n.language), { lang: i18n.language }), [i18n.language])
}
