// A small, dependency-free LaTeX-tolerant expression engine.
//
// The study hub stores every answer as a LaTeX string. Comparing those strings
// literally is why the old checker rejected correct work such as
// `(2x-\sin 2x)/4` against `x/2-\sin(2x)/4`. This module converts LaTeX into a
// plain infix string, parses it, and evaluates it numerically so answers can be
// compared by *value* (and, for expressions containing a variable, by value at
// many sample points).

const GREEK: Record<string, string> = { pi: 'pi', theta: 'theta', alpha: 'alpha', beta: 'beta', lambda: 'lambda', mu: 'mu', sigma: 'sigma', rho: 'rho', phi: 'phi', omega: 'omega', delta: 'delta', epsilon: 'epsilon', tau: 'tau', xi: 'xi' }

const SUPERSCRIPTS: Record<string, string> = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁺': '+', '⁻': '-' }

const UNICODE: Record<string, string> = { '−': '-', '–': '-', '—': '-', '×': '*', '·': '*', '⋅': '*', '÷': '/', 'π': 'pi', '∞': 'infinity', 'θ': 'theta', 'α': 'alpha', 'β': 'beta', 'λ': 'lambda', 'μ': 'mu', 'σ': 'sigma', 'ρ': 'rho', 'φ': 'phi', 'ω': 'omega', 'Δ': 'delta', 'δ': 'delta', 'ε': 'epsilon', '≤': '<=', '≥': '>=', '≠': '!=', '½': '(1/2)', '⅓': '(1/3)', '⅔': '(2/3)', '¼': '(1/4)', '¾': '(3/4)', '⅕': '(1/5)', '⅙': '(1/6)', '⅛': '(1/8)' }

/** Functions the evaluator understands. */
const FUNCTIONS: Record<string, (...args: number[]) => number> = {
  sqrt: Math.sqrt, cbrt: Math.cbrt, abs: Math.abs, exp: Math.exp,
  ln: Math.log, log: Math.log10, lg: Math.log2,
  sin: Math.sin, cos: Math.cos, tan: Math.tan,
  sec: x => 1 / Math.cos(x), csc: x => 1 / Math.sin(x), cot: x => 1 / Math.tan(x),
  arcsin: Math.asin, arccos: Math.acos, arctan: Math.atan,
  asin: Math.asin, acos: Math.acos, atan: Math.atan,
  sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh,
  floor: Math.floor, ceil: Math.ceil, sign: Math.sign,
}

const CONSTANTS: Record<string, number> = { pi: Math.PI, e: Math.E, infinity: Infinity, inf: Infinity }

/** Words that carry meaning but are not part of the arithmetic. */
export const ANSWER_MARKERS = { plusConstant: '+C', absoluteValueBars: '|' }

function stripLatexCommands(input: string): string {
  return input
    // Sizing, spacing and styling commands that never change the value.
    .replace(/\\(left|right|big|Big|bigg|Bigg|displaystyle|textstyle|limits|nolimits|!|,|;|:|\s)/g, ' ')
    .replace(/\\(mathrm|mathbf|mathit|mathcal|bm|boldsymbol)\s*\{([^{}]*)\}/g, '$2')
    .replace(/\\(dfrac|tfrac|cfrac)/g, '\\frac')
    .replace(/\\(text|operatorname|mbox|textrm)\s*\{([^{}]*)\}/g, ' $2 ')
    .replace(/\\boxed\s*\{/g, '{')
}

/**
 * Read one LaTeX argument: a balanced `{...}` group, a `\command`, or a single
 * character. Returns null when there is nothing to read.
 */
function readArgument(source: string, from: number): { text: string; end: number } | null {
  let i = from
  while (i < source.length && source[i] === ' ') i++
  if (i >= source.length) return null
  if (source[i] === '{') {
    let depth = 0
    for (let j = i; j < source.length; j++) {
      if (source[j] === '{') depth++
      else if (source[j] === '}' && --depth === 0) return { text: source.slice(i + 1, j), end: j + 1 }
    }
    return null
  }
  const command = /^\\[a-zA-Z]+/.exec(source.slice(i))
  if (command) return { text: command[0], end: i + command[0].length }
  if (/[0-9a-zA-Z]/.test(source[i])) return { text: source[i], end: i + 1 }
  return null
}

/**
 * `\frac{a}{b}` → `((a)/(b))` and `\sqrt{a}` → `sqrt(a)`.
 *
 * Brace matching is done by scanning rather than by regex so that nested
 * arguments — `\frac{e^{2x}(2x-1)}{4}` — survive intact. Shorthand spellings
 * such as `\frac12` and `\frac\pi4` are handled by the same argument reader.
 */
function expandGroupedCommands(input: string): string {
  let out = ''
  let i = 0
  while (i < input.length) {
    if (input.startsWith('\\frac', i)) {
      const numerator = readArgument(input, i + 5)
      const denominator = numerator && readArgument(input, numerator.end)
      if (numerator && denominator) {
        out += `((${expandGroupedCommands(numerator.text)})/(${expandGroupedCommands(denominator.text)}))`
        i = denominator.end
        continue
      }
    }
    if (input.startsWith('\\sqrt', i)) {
      let cursor = i + 5
      const index = /^\s*\[([^\]]*)\]/.exec(input.slice(cursor))
      if (index) cursor += index[0].length
      const argument = readArgument(input, cursor)
      if (argument) {
        const body = expandGroupedCommands(argument.text)
        out += index ? `((${body})^(1/(${expandGroupedCommands(index[1])})))` : `sqrt(${body})`
        i = argument.end
        continue
      }
    }
    out += input[i]
    i++
  }
  return out
}

/**
 * Convert a LaTeX (or loosely typed) answer into a plain infix expression.
 * The result still needs `parse` to be meaningful, but it is also the string
 * used for literal comparison.
 */
export function latexToInfix(source: string): string {
  let out = ` ${source} `

  for (const [from, to] of Object.entries(UNICODE)) out = out.split(from).join(to)
  for (const [from, to] of Object.entries(SUPERSCRIPTS)) out = out.split(from).join(`^${to}`)
  // Collapse `x^2^3` produced by consecutive superscript characters (x²³ → x^23).
  out = out.replace(/\^(\d)(?:\^(\d))+/g, (match) => `^${match.replace(/\^/g, '')}`)

  out = stripLatexCommands(out)
  out = expandGroupedCommands(out)

  out = out
    .replace(/\\(cdot|times|ast)/g, '*')
    .replace(/\\div/g, '/')
    .replace(/\\infty/g, 'infinity')
    .replace(/\\(le|leq)/g, '<=')
    .replace(/\\(ge|geq)/g, '>=')
    .replace(/\\(ne|neq)/g, '!=')
    .replace(/\\to/g, '->')
    .replace(/\\lvert|\\rvert|\\vert/g, '|')

  // Named functions and greek letters lose their backslash. Longest first, and
  // without a word boundary, so `\ln2` and `\arctan x` both survive.
  for (const name of [...Object.keys(FUNCTIONS), ...Object.keys(GREEK)].sort((a, b) => b.length - a.length)) {
    out = out.split(`\\${name}`).join(` ${name} `)
  }
  out = out.replace(/\\log_\{?(\d+)\}?/g, 'log$1')

  // `\ln x` → `ln(x)` so a bare argument still parses as a call.
  out = out.replace(/\b(ln|log|sin|cos|tan|sec|csc|cot|arcsin|arccos|arctan|sinh|cosh|tanh)\s*\^\s*\{?(-?\d+)\}?/g, '$1^($2)')

  out = out
    .replace(/\\[a-zA-Z]+/g, ' ')  // any remaining unknown command
    .replace(/[$]/g, '')
    .replace(/\{/g, '(')
    .replace(/\}/g, ')')
    .replace(/\s+/g, ' ')
    .trim()

  return out
}

// ---------------------------------------------------------------------------
// Tokenizer + parser
// ---------------------------------------------------------------------------

type Token =
  | { kind: 'number'; value: number }
  | { kind: 'name'; value: string }
  | { kind: 'op'; value: string }
  | { kind: 'lparen' }
  | { kind: 'rparen' }
  | { kind: 'bar' }

function tokenize(input: string): Token[] | null {
  const tokens: Token[] = []
  let i = 0
  while (i < input.length) {
    const ch = input[i]
    if (ch === ' ') { i++; continue }
    if (/[0-9.]/.test(ch)) {
      const match = /^\d*\.?\d+(?:[eE][+-]?\d+)?|^\d+\./.exec(input.slice(i))
      if (!match) return null
      tokens.push({ kind: 'number', value: Number(match[0]) })
      i += match[0].length
      continue
    }
    if (/[a-zA-Z]/.test(ch)) {
      const match = /^[a-zA-Z][a-zA-Z0-9]*/.exec(input.slice(i))!
      const word = match[0]
      // A run of single letters like `xy` is implicit multiplication unless the
      // whole run names a function, constant, or known multi-letter variable.
      if (FUNCTIONS[word] || CONSTANTS[word] || GREEK[word] || word.length === 1) {
        tokens.push({ kind: 'name', value: word })
        i += word.length
      } else {
        // Greedily match the longest known name at this position.
        const known = [...Object.keys(FUNCTIONS), ...Object.keys(CONSTANTS), ...Object.keys(GREEK)]
          .filter(n => word.startsWith(n))
          .sort((a, b) => b.length - a.length)[0]
        const take = known || word[0]
        tokens.push({ kind: 'name', value: take })
        i += take.length
      }
      continue
    }
    if ('+-*/^'.includes(ch)) { tokens.push({ kind: 'op', value: ch }); i++; continue }
    if (ch === '(' || ch === '[') { tokens.push({ kind: 'lparen' }); i++; continue }
    if (ch === ')' || ch === ']') { tokens.push({ kind: 'rparen' }); i++; continue }
    if (ch === '|') { tokens.push({ kind: 'bar' }); i++; continue }
    if (ch === '!') { tokens.push({ kind: 'op', value: '!' }); i++; continue }
    return null  // Anything else (commas, comparisons, prose) is not arithmetic.
  }
  return tokens
}

export type Node =
  | { type: 'number'; value: number }
  | { type: 'variable'; name: string }
  | { type: 'constant'; name: string }
  | { type: 'call'; name: string; arg: Node }
  | { type: 'unary'; op: '-' | '+'; arg: Node }
  | { type: 'binary'; op: '+' | '-' | '*' | '/' | '^'; left: Node; right: Node }
  | { type: 'abs'; arg: Node }
  | { type: 'factorial'; arg: Node }

class Parser {
  private pos = 0
  /** `|` is both an opening and a closing delimiter, so while one is open the
   *  next `|` must close it rather than start `|…|` as an implicit factor. */
  private barDepth = 0
  constructor(private tokens: Token[]) {}

  private peek(): Token | undefined { return this.tokens[this.pos] }
  private next(): Token | undefined { return this.tokens[this.pos++] }

  parse(): Node | null {
    const node = this.expression()
    if (!node || this.pos !== this.tokens.length) return null
    return node
  }

  private expression(): Node | null {
    let left = this.term()
    if (!left) return null
    for (;;) {
      const token = this.peek()
      if (token?.kind === 'op' && (token.value === '+' || token.value === '-')) {
        this.next()
        const right = this.term()
        if (!right) return null
        left = { type: 'binary', op: token.value as '+' | '-', left, right }
      } else return left
    }
  }

  private term(): Node | null {
    let left = this.unary()
    if (!left) return null
    for (;;) {
      const token = this.peek()
      if (token?.kind === 'op' && (token.value === '*' || token.value === '/')) {
        this.next()
        const right = this.unary()
        if (!right) return null
        left = { type: 'binary', op: token.value as '*' | '/', left, right }
      } else if (this.startsAtom(token)) {
        // Implicit multiplication: 2x, 3(x+1), x sin(x)
        const right = this.unary()
        if (!right) return null
        left = { type: 'binary', op: '*', left, right }
      } else return left
    }
  }

  private startsAtom(token: Token | undefined): boolean {
    if (!token) return false
    if (token.kind === 'bar') return this.barDepth === 0
    return token.kind === 'number' || token.kind === 'name' || token.kind === 'lparen'
  }

  private unary(): Node | null {
    const token = this.peek()
    if (token?.kind === 'op' && (token.value === '-' || token.value === '+')) {
      this.next()
      const arg = this.unary()
      if (!arg) return null
      return { type: 'unary', op: token.value as '-' | '+', arg }
    }
    return this.power()
  }

  private power(): Node | null {
    const base = this.postfix()
    if (!base) return null
    const token = this.peek()
    if (token?.kind === 'op' && token.value === '^') {
      this.next()
      const exponent = this.unary()  // right-associative, allows 2^-1
      if (!exponent) return null
      return { type: 'binary', op: '^', left: base, right: exponent }
    }
    return base
  }

  /**
   * Argument of a function written without parentheses. Juxtaposed numbers and
   * variables are absorbed so `\sin 2x` reads as sin(2x), which is how the
   * problem bank writes it — but a following function name ends the argument,
   * keeping `\cos x\sin x` a product rather than cos(x·sin(x)).
   */
  private bareArgument(): Node | null {
    let node = this.power()
    if (!node) return null
    for (;;) {
      const token = this.peek()
      const juxtaposed = token?.kind === 'number' || (token?.kind === 'name' && !FUNCTIONS[token.value])
      if (!juxtaposed) return node
      const right = this.power()
      if (!right) return null
      node = { type: 'binary', op: '*', left: node, right }
    }
  }

  private postfix(): Node | null {
    let node = this.atom()
    if (!node) return null
    while (this.peek()?.kind === 'op' && (this.peek() as { value: string }).value === '!') {
      this.next()
      node = { type: 'factorial', arg: node }
    }
    return node
  }

  private atom(): Node | null {
    const token = this.next()
    if (!token) return null
    if (token.kind === 'number') return { type: 'number', value: token.value }
    if (token.kind === 'lparen') {
      const inner = this.expression()
      if (!inner) return null
      if (this.next()?.kind !== 'rparen') return null
      return inner
    }
    if (token.kind === 'bar') {
      this.barDepth++
      const inner = this.expression()
      this.barDepth--
      if (!inner) return null
      if (this.next()?.kind !== 'bar') return null
      return { type: 'abs', arg: inner }
    }
    if (token.kind === 'name') {
      if (FUNCTIONS[token.value]) {
        // A function may be written `sin(x)`, `sin x`, or `sin^2 x`.
        if (this.peek()?.kind === 'op' && (this.peek() as { value: string }).value === '^') {
          this.next()
          const exponent = this.unary()
          const arg = this.unary()
          if (!exponent || !arg) return null
          return { type: 'binary', op: '^', left: { type: 'call', name: token.value, arg }, right: exponent }
        }
        const arg = this.peek()?.kind === 'lparen' ? this.atom() : this.bareArgument()
        if (!arg) return null
        return { type: 'call', name: token.value, arg }
      }
      if (CONSTANTS[token.value] !== undefined) return { type: 'constant', name: token.value }
      return { type: 'variable', name: token.value }
    }
    return null
  }
}

export function parseExpression(source: string): Node | null {
  const infix = latexToInfix(source)
  if (!infix) return null
  const tokens = tokenize(infix)
  if (!tokens || !tokens.length) return null
  return new Parser(tokens).parse()
}

function factorial(n: number): number {
  if (!Number.isInteger(n) || n < 0 || n > 170) return NaN
  let out = 1
  for (let i = 2; i <= n; i++) out *= i
  return out
}

export function evaluateNode(node: Node, scope: Record<string, number> = {}): number {
  switch (node.type) {
    case 'number': return node.value
    case 'constant': return CONSTANTS[node.name]
    case 'variable': return node.name in scope ? scope[node.name] : NaN
    case 'call': return FUNCTIONS[node.name](evaluateNode(node.arg, scope))
    case 'abs': return Math.abs(evaluateNode(node.arg, scope))
    case 'factorial': return factorial(evaluateNode(node.arg, scope))
    case 'unary': {
      const value = evaluateNode(node.arg, scope)
      return node.op === '-' ? -value : value
    }
    case 'binary': {
      const left = evaluateNode(node.left, scope)
      const right = evaluateNode(node.right, scope)
      switch (node.op) {
        case '+': return left + right
        case '-': return left - right
        case '*': return left * right
        case '/': return right === 0 ? NaN : left / right
        case '^': return Math.pow(left, right)
      }
    }
  }
}

/** Every free variable in the tree, in first-seen order. */
export function freeVariables(node: Node, found: string[] = []): string[] {
  switch (node.type) {
    case 'variable':
      if (!found.includes(node.name)) found.push(node.name)
      return found
    case 'call': case 'abs': case 'unary': case 'factorial':
      return freeVariables(node.arg, found)
    case 'binary':
      freeVariables(node.left, found)
      return freeVariables(node.right, found)
    default:
      return found
  }
}

/** Numeric value of a closed-form expression, or null when it is not numeric. */
export function evaluateNumeric(source: string): number | null {
  const node = parseExpression(source)
  if (!node) return null
  if (freeVariables(node).length) return null
  const value = evaluateNode(node)
  return Number.isFinite(value) ? value : null
}

/** Sample an expression of one variable; returns null when too few points work. */
export function sampleExpression(node: Node, variable: string, points: number[]): { at: number; value: number }[] | null {
  const samples: { at: number; value: number }[] = []
  for (const at of points) {
    const value = evaluateNode(node, { [variable]: at })
    if (Number.isFinite(value) && Math.abs(value) < 1e12) samples.push({ at, value })
  }
  return samples.length >= 4 ? samples : null
}

export const SAMPLE_POINTS = [0.13, 0.27, 0.41, 0.58, 0.73, 0.91, 1.19, 1.37, 1.62, 2.07, 2.53, 3.11]

export { FUNCTIONS as knownFunctions, CONSTANTS as knownConstants }
