'use client'
import { FieldLabel, useField } from '@payloadcms/ui'
import type { TextFieldClientProps } from 'payload'
import React from 'react'

export function ColorField({ field, path }: TextFieldClientProps) {
  const { value, setValue, showError, errorMessage } = useField<string>({ path })
  return (
    <div className="field-type wn-color">
      <FieldLabel label={field.label} path={path} />
      <div>
        <input type="color" aria-label={String(field.label)} value={/^#[0-9a-f]{6}$/i.test(value ?? '') ? value : '#000000'} onChange={(e) => setValue(e.target.value)} />
        <input id={`field-${path}`} type="text" dir="ltr" value={value ?? ''} onChange={(e) => setValue(e.target.value)} />
      </div>
      {showError && <p className="wn-notice" data-bad>{errorMessage}</p>}
    </div>
  )
}
