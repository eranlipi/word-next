import fs from 'node:fs'
import path from 'node:path'
import ts from 'typescript'

const SPOKEN = new Set(['alt', 'title', 'placeholder', 'aria-label', 'label'])
const LETTERS = /\p{L}{2,}/u

/** Finds text a visitor would read that is written in the component instead of coming from a field. */
export function findHardcoded(source, file = 'file.tsx') {
  const tree = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
  const lines = source.split('\n')
  const found = []
  const report = (node, text) => {
    const line = tree.getLineAndCharacterOfPosition(node.getStart(tree)).line
    if (lines[line].includes('wn-ignore') || lines[line - 1]?.includes('wn-ignore')) return
    found.push({ line: line + 1, text: text.replace(/\s+/g, ' ').trim().slice(0, 60) })
  }
  const literal = (n) => (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n) ? n.text : ts.isTemplateExpression(n) ? [n.head, ...n.templateSpans.map((s) => s.literal)].map((x) => x.text).join(' ') : null)
  // {cond ? 'a' : 'b'} and {x || 'a'} show text just as directly as writing it between tags.
  const shown = (e) => {
    if (!e) return
    const text = literal(e)
    if (text !== null) { if (LETTERS.test(text)) report(e, text); return }
    if (ts.isParenthesizedExpression(e)) shown(e.expression)
    else if (ts.isConditionalExpression(e)) { shown(e.whenTrue); shown(e.whenFalse) }
    else if (ts.isBinaryExpression(e) && [ts.SyntaxKind.BarBarToken, ts.SyntaxKind.QuestionQuestionToken, ts.SyntaxKind.AmpersandAmpersandToken].includes(e.operatorToken.kind)) {
      if (e.operatorToken.kind !== ts.SyntaxKind.AmpersandAmpersandToken) shown(e.left)
      shown(e.right)
    }
  }
  const visit = (node) => {
    if (ts.isJsxText(node) && LETTERS.test(node.text.replace(/&\w+;/g, ''))) report(node, node.text)
    else if (ts.isJsxExpression(node) && !ts.isJsxAttribute(node.parent)) shown(node.expression)
    else if (ts.isJsxAttribute(node) && SPOKEN.has(node.name.getText(tree)) && node.initializer) shown(ts.isJsxExpression(node.initializer) ? node.initializer.expression : node.initializer)
    ts.forEachChild(node, visit)
  }
  visit(tree)
  return found
}

const walk = (dir) => (fs.existsSync(dir) ? fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)])) : [])

export function check(root, log = console.log) {
  const files = ['blocks', 'theme', 'plugins', 'app/(site)'].flatMap((d) => walk(path.join(root, d))).filter((f) => f.endsWith('.tsx') && !path.basename(f).startsWith('registry.'))
  const problems = files.flatMap((f) => findHardcoded(fs.readFileSync(f, 'utf8'), f).map((p) => ({ ...p, file: path.relative(root, f) })))
  for (const p of problems) log(`${p.file}:${p.line}  "${p.text}"`)
  log(problems.length
    ? `\n✖ ${problems.length} texts are written in the code, so nobody can edit them in the admin.\n  Move content into a field in fields.ts. Fixed interface words go in theme/strings.ts.`
    : `✔ ${files.length} files checked. All visitor-facing text comes from fields or theme/strings.ts.`)
  return problems.length === 0
}
