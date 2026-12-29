import React from 'react'
import { strings } from '../strings'

export const PreviewBar = () => <div className="preview-bar" role="status"><span>{strings.preview}</span><a href="/preview?exit=1">{strings.exitPreview}</a></div>
