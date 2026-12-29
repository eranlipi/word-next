import React from 'react'
import { strings } from '../strings'

export const NotFound = () => (
  <div className="narrow section">
    <h1>{strings.notFoundTitle}</h1>
    <p className="lead">{strings.notFoundText}</p>
    <a className="button" href="/">{strings.home}</a>
  </div>
)
