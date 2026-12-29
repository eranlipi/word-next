import assert from 'node:assert/strict'
import { test } from 'node:test'
import { cloneWithNewIds, defaultsFor, moveBlock, setPath, toSaved } from '../../packages/core/src/lib/blocks'
import type { FieldSchema } from '../../packages/core/src/lib/editor-types'
import { safeHref } from '../../packages/core/src/lib/href'
import { slugify } from '../../packages/core/src/lib/slug'
import { applyTokens, deepTokens, toSharedValues } from '../../packages/core/src/lib/tokens'
import { he } from '../../packages/core/src/lib/he'
import { pickDefaults, say, words } from '../../packages/core/src/lib/words'
import { appearanceCSS } from '../../packages/core/src/site/appearance'

test('slugs keep Hebrew and drop punctuation and niqqud', () => {
  assert.equal(slugify('  איך בוחרים ספק? '), 'איך-בוחרים-ספק')
  assert.equal(slugify('שָׁלוֹם'), 'שלום')
  assert.equal(slugify('צה"ל 2026: סיכום'), 'צהל-2026-סיכום')
  assert.equal(slugify('../../etc'), 'etc')
})

test('links: only safe targets get through', () => {
  for (const bad of ['javascript:alert(1)', ' JavaScript:alert(1)', 'data:text/html,x', '//evil.example', 'vbscript:x', '', null]) assert.equal(safeHref(bad), '#', String(bad))
  assert.equal(safeHref('/about'), '/about')
  assert.equal(safeHref('example.com/x'), 'https://example.com/x')
  assert.equal(safeHref('contact'), '/contact')
  assert.equal(safeHref('tel:+97231234567'), 'tel:+97231234567')
})

test('shared values replace known names only', () => {
  const values = toSharedValues([{ key: ' מחיר ', value: '1,250' }, { key: '', value: 'x' }])
  assert.equal(applyTokens('רק {{ מחיר }} ו-{{אחר}}', values), 'רק 1,250 ו-{{אחר}}')
  assert.equal(applyTokens('{{constructor}}', values), '{{constructor}}')
  assert.deepEqual(deepTokens({ a: ['{{מחיר}}', 3, null] }, values), { a: ['1,250', 3, null] })
})

const fields: FieldSchema[] = [
  { type: 'text', name: 'title', defaultValue: 'שלום' },
  { type: 'upload', name: 'image' },
  { type: 'array', name: 'items', defaultValue: [{ t: 'א' }], fields: [{ type: 'text', name: 't' }, { type: 'upload', name: 'pic' }] },
]

test('saving sends ids instead of documents, and leaves out untouched fields', () => {
  const saved = toSaved({ id: 'b1', title: 'x', image: { id: 7, url: '/a' }, items: [{ id: 'r', pic: { id: 9 } }], extra: undefined }, fields)
  assert.deepEqual(saved, { id: 'b1', title: 'x', image: 7, items: [{ id: 'r', pic: 9 }], extra: undefined })
  assert.equal('image' in toSaved({ image: undefined }, fields), false)
  assert.equal(toSaved({ image: null }, fields).image, null)
})

test('defaults and copies always get their own ids', () => {
  const block = { id: 'x', blockType: 'b', ...defaultsFor(fields) } as Record<string, any>
  const copy = cloneWithNewIds(block, fields) as Record<string, any>
  assert.notEqual(copy.id, block.id)
  assert.notEqual(copy.items[0].id, block.items[0].id)
  assert.equal(copy.items[0].t, 'א')
})

test('setPath changes one value and copies the rest', () => {
  const before = { items: [{ t: 'א' }, { t: 'ב' }] }
  assert.deepEqual(setPath(before, 'items.1.t', 'ג'), { items: [{ t: 'א' }, { t: 'ג' }] })
  assert.equal(before.items[1].t, 'ב')
})

test('moving blocks counts places as they were before the move', () => {
  const list = ['a', 'b', 'c'].map((id) => ({ id, blockType: 'x' }))
  const ids = (l: { id: string }[]) => l.map((b) => b.id).join('')
  assert.equal(ids(moveBlock(list, 'a', 3)), 'bca')
  assert.equal(ids(moveBlock(list, 'c', 0)), 'cab')
  assert.equal(ids(moveBlock(list, 'b', 1)), 'abc')
  assert.equal(ids(moveBlock(list, 'zzz', 1)), 'abc')
})

test('appearance values cannot break out of the stylesheet', () => {
  const css = appearanceCSS({ primary: '</style><script>', font: 'x;}', radius: 'none' })
  assert.ok(!css.includes('<'))
  assert.match(css, /--color-primary:#1d4ed8/)
  assert.match(appearanceCSS({ primary: '#ffe100' }), /--color-on-primary:#000000/)
})

test('texts: translated, filled in, and English when a language is missing', () => {
  assert.equal(words('he')('Save'), 'שמירה')
  assert.equal(words('en')('Published|status, plural'), 'Published')
  assert.equal(words('fr')('Save'), 'Save')
  assert.equal(words('en')('Search {plural}', { plural: 'Posts' }), 'Search posts')
  assert.equal(words('en')('Search {plural}', { plural: 'FAQs' }), 'Search FAQs')
  assert.equal(words('en')('{singular} published.', { singular: 'Page' }), 'Page published.')
  assert.equal(words('en')('Select {name}', { name: '{plural} $& Dana' }), 'Select {plural} $& Dana')
  assert.equal(say({ en: 'Price', he: 'מחיר' }, 'he'), 'מחיר')
  assert.equal(say({ en: 'Price' }, 'he'), 'Price')
})

test('every translation keeps the values its English text has', () => {
  const values = (t: string) => [...t.matchAll(/(?<!\{)\{(\w+)\}(?!\})/g)].map((m) => m[1]).sort()
  for (const [en, translated] of Object.entries(he)) assert.deepEqual(values(translated), values(en), en)
})

test('sample text follows the site language, also inside rows', () => {
  const [title, rows] = pickDefaults([
    { name: 'title', defaultValue: { en: 'Hi', he: 'היי' } },
    { name: 'rows', defaultValue: { en: [{ t: 'a' }], he: [{ t: 'א' }] }, fields: [{ name: 't', defaultValue: { en: 'x', he: 'ש' } }] },
  ], 'he') as Record<string, any>[]
  assert.equal(title.defaultValue, 'היי')
  assert.deepEqual(rows.defaultValue, [{ t: 'א' }])
  assert.equal(rows.fields[0].defaultValue, 'ש')
})
