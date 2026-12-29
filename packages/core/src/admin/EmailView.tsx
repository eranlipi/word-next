import { DefaultTemplate } from '@payloadcms/next/templates'
import type { AdminViewServerProps } from 'payload'
import { redirect } from 'next/navigation'
import React from 'react'
import { isAdmin } from '../access'
import { currentWay, defaultReceiver, isPublic, lastFailure, readMail, serverMailer } from '../lib/mail'
import { EmailForm } from './EmailForm'

export async function EmailView({ initPageResult, params, searchParams }: AdminViewServerProps) {
  const { req, permissions, visibleEntities, locale } = initPageResult
  if (!isAdmin(req)) redirect('/admin')
  const { payload } = req
  const [saved, way, failure, receiver] = await Promise.all([readMail(payload), currentWay(payload), lastFailure(payload), defaultReceiver(payload)])
  // The password stays on the server. The form only learns that there is one.
  const { pass, ...known } = saved
  return (
    <DefaultTemplate i18n={req.i18n} locale={locale} params={params} payload={payload} permissions={permissions} req={req} searchParams={searchParams} user={req.user ?? undefined} visibleEntities={visibleEntities}>
      <EmailForm
        saved={known} hasPassword={Boolean(pass)} via={way.via} from={way.from} locked={way.problem === 'locked'} serverCan={Boolean(serverMailer()) && isPublic()}
        host={way.via === 'env' ? process.env.SMTP_HOST! : saved.host ?? ''} receiver={receiver ?? ''} me={String((req.user as { email?: string } | null)?.email ?? '')} failedAt={failure?.reason ? failure.at ?? '' : ''}
      />
    </DefaultTemplate>
  )
}
