import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { test } from 'node:test'
import { add } from '../../packages/core/cli/add.mjs'
import { findHardcoded } from '../../packages/core/cli/check.mjs'

const texts = (code: string) => findHardcoded(code).map((f: { text: string }) => f.text)

test('check finds text visitors read that is written in the code', () => {
  assert.deepEqual(texts('const A = () => <h1>ברוכים הבאים</h1>'), ['ברוכים הבאים'])
  assert.deepEqual(texts('const A = () => <img alt="המשרד" />'), ['המשרד'])
  assert.deepEqual(texts("const A = ({x}) => <p>{x || 'אין תוכן'}</p>"), ['אין תוכן'])
  assert.deepEqual(texts("const A = ({x}) => <p>{x ? 'כן, יש' : 'לא נמצא'}</p>"), ['כן, יש', 'לא נמצא'])
})

test('check leaves fields, class names, symbols and marked lines alone', () => {
  assert.deepEqual(texts('const A = ({title}) => <h1 className="big title">{title} · </h1>'), [])
  assert.deepEqual(texts("const A = ({x}) => <p>{x === 'wide' && <b>{x}</b>}</p>"), [])
  assert.deepEqual(texts('const A = () => (\n  // wn-ignore\n  <b>GitHub</b>\n)'), [])
})

test('add creates files and refuses bad or taken names', async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'wn-'))
  for (const d of ['blocks', 'content', 'modules']) fs.mkdirSync(path.join(root, d))
  const log = console.log
  console.log = () => {}
  try {
    await add(['block', 'price-table'], root)
    await add(['content', 'projects'], root)
    await add(['module', 'my-module'], root)
    assert.match(fs.readFileSync(path.join(root, 'blocks/registry.fields.ts'), 'utf8'), /import priceTable from '\.\/price-table\/fields'/)
    assert.match(fs.readFileSync(path.join(root, 'content/registry.ts'), 'utf8'), /\[projects\]/)
    assert.match(fs.readFileSync(path.join(root, 'blocks/price-table/fields.ts'), 'utf8'), /label: 'Title'/)
    fs.writeFileSync(path.join(root, 'site.locale.ts'), "export const lang: 'en' | 'he' = 'he'\n")
    await add(['block', 'hebrew-block'], root)
    assert.match(fs.readFileSync(path.join(root, 'blocks/hebrew-block/fields.ts'), 'utf8'), /label: 'כותרת'/)
    await assert.rejects(add(['block', 'price-table'], root), /already exists/)
    await assert.rejects(add(['block', '../evil'], root), /not a valid name/)
    await assert.rejects(add(['content', 'posts'], root), /already used/)
  } finally {
    console.log = log
    fs.rmSync(root, { recursive: true })
  }
})
