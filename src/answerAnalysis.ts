// Answer checking and error diagnosis.
//
// Two jobs:
//   1. Decide whether a typed answer is equivalent to the stored one, using
//      value rather than spelling, so `(2x-\sin 2x)/4` is accepted against
//      `x/2-\sin(2x)/4`.
//   2. When it is wrong, say *why* it is wrong — naming the specific slip
//      (sign, missing factorial, endpoint not tested, differentiated instead of
//      integrated) instead of only reporting that the numbers differ.

import { evaluateNode, freeVariables, latexToInfix, parseExpression, SAMPLE_POINTS, type Node } from './mathExpression'

export type DiagnosisCode =
  | 'authored' | 'sign' | 'reciprocal' | 'complement' | 'squared' | 'square-root'
  | 'scalar-factor' | 'factorial-factor' | 'pi-factor' | 'degree-radian' | 'percent'
  | 'off-by-one' | 'rounding' | 'numeric-gap'
  | 'constant-offset' | 'differentiated' | 'integrated' | 'functional-gap'
  | 'endpoint-brackets' | 'interval-center' | 'interval-radius' | 'radius-for-interval'
  | 'classification' | 'wrong-answer-kind' | 'unparsed' | 'blank'

export type Diagnosis = {
  code: DiagnosisCode
  /** Short label for the error, e.g. "Sign error". */
  headline: string
  /** What actually happened and what to redo. */
  detail: string
  confidence: 'high' | 'medium' | 'low'
}

/** An answer a student is likely to reach by a specific wrong route. */
export type ErrorPattern = { answer: string; headline: string; detail: string }

export type DiagnosisContext = {
  subtopic?: string
  commonMistake?: string
  /** Problem-specific traps, checked before any generic rule. */
  errorPatterns?: ErrorPattern[]
}

export type AnswerReport = {
  correct: boolean
  mode: 'literal' | 'numeric' | 'functional' | 'interval' | 'classification' | 'unknown'
  diagnosis?: Diagnosis
  /** Secondary observations that do not by themselves make the answer wrong. */
  notes: string[]
  yourValue?: number
  targetValue?: number
}

const TOLERANCE = 1e-6
const close = (a: number, b: number, tol = TOLERANCE) =>
  Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b))

// ---------------------------------------------------------------------------
// Normalisation
// ---------------------------------------------------------------------------

/**
 * Drop the leading label in answers such as `y = 4e^{3x}`, `c = 1/2`, `R = 3`
 * or `f_Y(y) = …`. The label is how the answer is named, not what it is.
 */
function stripLabel(value: string): string {
  return value.replace(/^\s*\\?[a-zA-Z](?:_\{?[a-zA-Z0-9]+\}?)?(?:\s*\(\s*[a-zA-Z]\s*\))?\s*=\s*/, '')
}

/**
 * Reduce an answer to a comparable plain string. Also drops the decorations a
 * grader would ignore: `y=`, `c=`, and surrounding prose.
 */
export function normalizeAnswer(value: string): string {
  return latexToInfix(stripLabel(value)).toLowerCase().replace(/\s+/g, '')
}

/** Strip a trailing constant of integration; reports whether one was present. */
function splitConstantOfIntegration(value: string): { body: string; hadConstant: boolean } {
  const trimmed = value.trim()
  const match = /([+-]\s*[cC])\s*$/.exec(trimmed)
  if (!match) return { body: trimmed, hadConstant: false }
  return { body: trimmed.slice(0, match.index).trim(), hadConstant: true }
}

// ---------------------------------------------------------------------------
// Classification answers ("converges", "conditionally convergent", "no", …)
// ---------------------------------------------------------------------------

type ClassKey =
  | 'absolutely-convergent' | 'conditionally-convergent' | 'convergent' | 'divergent'
  | 'yes' | 'no' | 'stable' | 'unstable'
  | 'local-min' | 'local-max' | 'neither'
  | 'unique-solution' | 'infinitely-many' | 'no-solution'

const CLASS_RULES: { key: ClassKey; test: RegExp }[] = [
  { key: 'absolutely-convergent', test: /absolut/ },
  { key: 'conditionally-convergent', test: /condition/ },
  { key: 'infinitely-many', test: /infinitelymany|infinitesolution|manysolution/ },
  { key: 'no-solution', test: /nosolution|inconsistent/ },
  { key: 'unique-solution', test: /uniquesolution|exactlyonesolution/ },
  { key: 'local-min', test: /(strict)?local(min|minimum)|minimum/ },
  { key: 'local-max', test: /(strict)?local(max|maximum)|maximum/ },
  { key: 'neither', test: /^neither|neitherstrict|inflection|saddle/ },
  { key: 'divergent', test: /diverg/ },
  { key: 'convergent', test: /converg/ },
  { key: 'unstable', test: /unstable/ },
  { key: 'stable', test: /stable/ },
  { key: 'yes', test: /^(yes|true|itdoes|must)$/ },
  { key: 'no', test: /^(no|false|itdoesnot|need?not|notnecessarily)$/ },
]

const CLASS_LABEL: Record<ClassKey, string> = {
  'absolutely-convergent': 'absolutely convergent', 'conditionally-convergent': 'conditionally convergent',
  convergent: 'convergent', divergent: 'divergent', yes: 'yes', no: 'no',
  stable: 'stable', unstable: 'unstable',
  'local-min': 'strict local minimum', 'local-max': 'strict local maximum', neither: 'neither',
  'unique-solution': 'a unique solution', 'infinitely-many': 'infinitely many solutions', 'no-solution': 'no solution',
}

function classify(value: string): ClassKey | null {
  const words = latexToInfix(value).toLowerCase().replace(/[^a-z]/g, '')
  if (!words) return null
  for (const rule of CLASS_RULES) if (rule.test.test(words)) return rule.key
  return null
}

/** Why one classification was chosen when another was correct. */
function classificationDetail(given: ClassKey, want: ClassKey): string {
  const pair = `${given}->${want}`
  const table: Record<string, string> = {
    'absolutely-convergent->conditionally-convergent':
      'The alternating series test only shows that the series converges. Absolute convergence is a separate claim about the series of magnitudes — here that one diverges, so the convergence is conditional.',
    'conditionally-convergent->absolutely-convergent':
      'The series of magnitudes converges here, so the convergence is absolute. Conditional is reserved for the case where the alternating series converges but the magnitudes do not sum.',
    'convergent->divergent':
      'Check the term test first: if the terms do not approach zero, no amount of alternation or comparison can rescue convergence.',
    'divergent->convergent':
      'Re-run the test whose hypotheses are easiest to verify here, and compare against the right benchmark — a p-series with p>1 or a geometric series with |r|<1 converges.',
    'conditionally-convergent->divergent':
      'The alternating series test needs magnitudes that both decrease eventually and tend to zero. If either hypothesis fails, the series is not conditionally convergent.',
    'divergent->conditionally-convergent':
      'Absolute divergence does not settle the question. Re-check the alternating series test on the magnitudes before concluding the series diverges.',
    'local-max->local-min':
      'The first nonconstant Taylor term has even degree and a positive coefficient, so the function rises on both sides of the centre: that is a minimum.',
    'local-min->local-max':
      'The first nonconstant Taylor term has even degree and a negative coefficient, so the function falls on both sides of the centre: that is a maximum.',
    'local-min->neither': 'The first nonconstant term has odd degree, so it changes sign across the centre and no local extremum occurs.',
    'local-max->neither': 'The first nonconstant term has odd degree, so it changes sign across the centre and no local extremum occurs.',
    'stable->unstable': 'Draw the sign chart on both sides. Arrows pointing away from the equilibrium mean it is unstable.',
    'unstable->stable': 'Draw the sign chart on both sides. Arrows pointing toward the equilibrium mean it is stable.',
    'unique-solution->infinitely-many': 'Row reduction left a free variable, so the solution set is a whole line rather than a point.',
    'infinitely-many->no-solution': 'Row reduction produced a contradictory row such as 0=k, so no solution exists.',
    'unique-solution->no-solution': 'Row reduction produced a contradictory row such as 0=k, so no solution exists.',
  }
  return table[pair] || `You answered “${CLASS_LABEL[given]}” where the correct classification is “${CLASS_LABEL[want]}”. Re-state which test you applied and check that every hypothesis of that test actually holds here.`
}

// ---------------------------------------------------------------------------
// Interval answers
// ---------------------------------------------------------------------------

type Interval = { lo: number; hi: number; loClosed: boolean; hiClosed: boolean }

function parseInterval(value: string): Interval | null {
  const text = latexToInfix(value).replace(/\s+/g, '')
  const match = /^([[(])(.+),(.+)([\])])$/.exec(text)
  if (!match) return null
  const [, open, loText, hiText, closeBracket] = match
  const lo = endpointValue(loText)
  const hi = endpointValue(hiText)
  if (lo === null || hi === null || lo > hi) return null
  return { lo, hi, loClosed: open === '[', hiClosed: closeBracket === ']' }
}

function endpointValue(text: string): number | null {
  if (/^-?infinity$/.test(text)) return text.startsWith('-') ? -Infinity : Infinity
  const node = parseExpression(text)
  if (!node || freeVariables(node).length) return null
  const value = evaluateNode(node)
  return Number.isFinite(value) ? value : null
}

const bracketName = (closed: boolean) => (closed ? 'included' : 'excluded')

// ---------------------------------------------------------------------------
// Numeric / functional comparison
// ---------------------------------------------------------------------------

type Parsed = { node: Node; vars: string[]; value: number | null }

function parseFor(value: string): Parsed | null {
  const node = parseExpression(value)
  if (!node) return null
  const vars = freeVariables(node)
  if (vars.length) return { node, vars, value: null }
  const numeric = evaluateNode(node)
  return { node, vars, value: Number.isFinite(numeric) ? numeric : null }
}

type SamplePair = { at: number; mine: number; theirs: number }

/** Evaluate both expressions at shared points where both are defined. */
function pairedSamples(mine: Node, theirs: Node, variable: string): SamplePair[] {
  const out: SamplePair[] = []
  for (const at of SAMPLE_POINTS) {
    const a = evaluateNode(mine, { [variable]: at })
    const b = evaluateNode(theirs, { [variable]: at })
    if (Number.isFinite(a) && Number.isFinite(b) && Math.abs(a) < 1e10 && Math.abs(b) < 1e10) out.push({ at, mine: a, theirs: b })
  }
  return out
}

function derivativeAt(node: Node, variable: string, at: number): number {
  const h = 1e-5 * Math.max(1, Math.abs(at))
  const up = evaluateNode(node, { [variable]: at + h })
  const down = evaluateNode(node, { [variable]: at - h })
  return (up - down) / (2 * h)
}

/** True when every paired sample satisfies the predicate. */
const allSamples = (samples: SamplePair[], test: (s: SamplePair) => boolean) =>
  samples.length >= 4 && samples.every(test)

/** The constant k with mine ≈ k·theirs, when one exists. */
function constantRatio(samples: SamplePair[]): number | null {
  const usable = samples.filter(s => Math.abs(s.theirs) > 1e-6)
  if (usable.length < 4) return null
  const k = usable[0].mine / usable[0].theirs
  return usable.every(s => close(s.mine, k * s.theirs, 1e-5)) ? k : null
}

/** The constant d with mine ≈ theirs + d, when one exists. */
function constantOffset(samples: SamplePair[]): number | null {
  if (samples.length < 4) return null
  const d = samples[0].mine - samples[0].theirs
  return samples.every(s => close(s.mine - s.theirs, d, 1e-5)) ? d : null
}

// ---------------------------------------------------------------------------
// Named numeric relationships
// ---------------------------------------------------------------------------

const FACTORIALS = [2, 6, 24, 120, 720, 5040, 40320, 362880, 3628800]

function describeFactor(factor: number, context: DiagnosisContext): Diagnosis | null {
  const magnitude = Math.abs(factor)
  const inverted = magnitude < 1
  const k = inverted ? 1 / magnitude : magnitude
  const subtopic = (context.subtopic || '').toLowerCase()

  if (close(k, Math.PI, 1e-6)) {
    return {
      code: 'pi-factor', confidence: 'high', headline: inverted ? 'Extra factor of π' : 'Missing factor of π',
      detail: inverted
        ? 'Your value carries an extra π. Check whether you multiplied by π when the question asked only for the integral, or applied the washer constant twice.'
        : 'Your value is short by exactly π. Volume of revolution formulas carry π outside the integral: V=π∫(R²−r²)dx and V=2π∫x·h(x)dx.',
    }
  }
  if (close(k, 180 / Math.PI, 1e-4)) {
    return {
      code: 'degree-radian', confidence: 'high', headline: 'Degrees and radians swapped',
      detail: 'The two answers differ by exactly 180/π, the degree–radian conversion factor. Convert with θ_rad = θ_deg · π/180 before using s=rθ or any calculus formula; every derivative rule for trigonometric functions assumes radians.',
    }
  }
  if (FACTORIALS.includes(Math.round(k)) && close(k, Math.round(k), 1e-6)) {
    const n = FACTORIALS.indexOf(Math.round(k)) + 2
    return {
      code: 'factorial-factor', confidence: 'high', headline: inverted ? `Multiplied by ${n}! when you should not have` : `Missing the factor ${n}! = ${Math.round(k)}`,
      detail: inverted
        ? `Your value is ${Math.round(k)} = ${n}! times too large. If the question asks for the Taylor coefficient c_${n}, report the coefficient itself — dividing f^(${n})(0) by ${n}! is what turns a derivative into a coefficient.`
        : `Your value is exactly ${n}! = ${Math.round(k)} times too small, which is the signature of reporting the Taylor coefficient instead of the derivative. The link is f^(n)(0) = n!·c_n, so multiply the coefficient of x^${n} by ${n}!.`,
    }
  }
  if (close(k, 100, 1e-8)) {
    return { code: 'percent', confidence: 'medium', headline: 'Percent versus decimal', detail: 'The two values differ by a factor of 100. Give the probability as a decimal (or as a percent) to match the form the question asks for.' }
  }
  if (close(k, Math.round(k), 1e-8) && Math.round(k) >= 2 && Math.round(k) <= 12) {
    const n = Math.round(k)
    // Only a factor of 2 has reliable named sources; for anything else, point at
    // the general places a lone constant goes missing rather than inventing one.
    const hints: string[] = []
    if (n === 2) {
      if (/average|mean/.test(subtopic)) hints.push('the 1/(b−a) in the average-value formula')
      if (/variance|expect|moment/.test(subtopic)) hints.push('variance being E[X²]−(E[X])² rather than E[X²]−E[X]')
      if (/volume|shell/.test(subtopic)) hints.push('the 2π of the shell method against the π of disks and washers')
      hints.push('a half-angle identity, the 1/2 from ∫u du, or the 2 in du = 2x dx')
    } else if (/volume|shell|washer/.test(subtopic)) {
      hints.push('a radius measured from the wrong line, a constant left outside the integral, or the wrong slice direction')
    } else if (/parts|substitution/.test(subtopic)) {
      hints.push('a constant left behind when converting du, or a coefficient not carried through the parts formula')
    }
    return {
      code: 'scalar-factor', confidence: 'high',
      headline: inverted ? `Your answer is ${n} times too large` : `Your answer is ${n} times too small`,
      detail: `Everything except one constant is right: the two values differ by exactly ${n}. Look for ${hints.length ? hints.join(', or ') : 'a constant dropped during substitution, a coefficient pulled out of an integral, or a missing interval length'}.`,
    }
  }
  return null
}

function numericDiagnosis(mine: number, theirs: number, context: DiagnosisContext): Diagnosis {
  if (close(mine, -theirs) && Math.abs(theirs) > TOLERANCE) {
    return {
      code: 'sign', confidence: 'high', headline: 'Sign error',
      detail: 'The magnitude is exactly right and only the sign is wrong. The usual sources are the minus sign in ∫u dv = uv − ∫v du, the order of subtraction when evaluating F(b) − F(a), and the parity of (−1)^n in an alternating expansion.',
    }
  }
  if (Math.abs(mine) > TOLERANCE && close(1 / mine, theirs)) {
    return {
      code: 'reciprocal', confidence: 'high', headline: 'Answer is upside down',
      detail: 'Your value is the reciprocal of the correct one. Check which quantity belongs in the numerator — the ratio test uses |a_(n+1)/a_n|, and the radius is R = 1/L, not L.',
    }
  }
  if (mine >= 0 && mine <= 1 && theirs >= 0 && theirs <= 1 && close(mine, 1 - theirs) && !close(mine, theirs)) {
    return {
      code: 'complement', confidence: 'high', headline: 'Complementary probability',
      detail: 'You computed the probability of the opposite event: your value and the correct one add to 1. Re-read whether the question asks for P(X>a) or P(X≤a), and integrate over the matching part of the support.',
    }
  }
  if (theirs > 0 && close(mine, theirs * theirs)) {
    return { code: 'squared', confidence: 'medium', headline: 'Squared one step too many', detail: 'Your value is the square of the correct one. Variance and standard deviation, and radius versus radius squared inside a washer, are the usual places this happens.' }
  }
  if (mine > 0 && close(Math.sqrt(mine), theirs)) {
    return { code: 'square-root', confidence: 'medium', headline: 'Missing a square', detail: 'The correct value is the square root of yours. Check whether the formula squares a radius, a deviation, or a scale factor before you integrate.' }
  }
  if (Math.abs(mine) > TOLERANCE) {
    const named = describeFactor(theirs / mine, context)
    if (named) return named
  }
  if (Number.isInteger(mine) && Number.isInteger(theirs) && Math.abs(mine - theirs) === 1) {
    return {
      code: 'off-by-one', confidence: 'medium', headline: 'Off by one',
      detail: 'You are one away from the correct value, which almost always comes from an index: the first omitted term in a remainder bound is a_(N+1), not a_N, and a sum starting at n=2 has a different first index than one starting at n=1.',
    }
  }
  const relative = Math.abs(mine - theirs) / Math.max(1, Math.abs(theirs))
  if (relative < 0.02) {
    return {
      code: 'rounding', confidence: 'medium', headline: 'Very close — arithmetic slip',
      detail: `You are within ${(relative * 100).toFixed(2)}% of the correct value, so the method is right and one arithmetic step is not. Redo the evaluation keeping exact fractions instead of decimals until the final line.`,
    }
  }
  return {
    code: 'numeric-gap', confidence: 'low', headline: 'Different value',
    detail: `Your answer evaluates to ${format(mine)} and the correct answer to ${format(theirs)}. Work the problem again and compare line by line: the first line where your intermediate value stops matching is where the error is.`,
  }
}

/**
 * Accept a decimal that is the correct value rounded to the places typed:
 * 0.6667 for 2/3 is right, and refusing it would teach nothing.
 */
function roundedDecimalMatch(response: string, target: number): string | null {
  const decimal = /^-?\d+\.(\d{2,})$/.exec(response.trim())
  if (!decimal) return null
  const places = decimal[1].length
  const typed = Number(decimal[0])
  if (Math.abs(typed - target) > 0.5 * Math.pow(10, -places)) return null
  return `Accepted as the rounded form of ${format(target)}. The final expects the exact value — write the fraction or the closed form rather than a decimal.`
}

/** Six significant figures, without a trailing float tail. */
export function formatValue(value: number): string {
  if (Number.isInteger(value)) return String(value)
  if (!Number.isFinite(value)) return value > 0 ? '∞' : '−∞'
  return Number(value.toPrecision(6)).toString()
}
const format = formatValue

// ---------------------------------------------------------------------------
// Structural observations that do not depend on parsing
// ---------------------------------------------------------------------------

function structuralNotes(response: string, accepted: string): string[] {
  const notes: string[] = []
  const wantsConstant = /\+\s*C\b/.test(accepted)
  const hasConstant = /\+\s*[cC]\b/.test(response)
  if (wantsConstant && !hasConstant) notes.push('The correct answer is an indefinite integral, so it needs “+ C”. On the final that omission costs a point even when the antiderivative is right.')

  const wantsBars = /\\ln\s*\\?\|/.test(accepted) || /ln\s*\|/.test(accepted)
  const hasBars = /\|/.test(response)
  if (wantsBars && !hasBars) notes.push('The stored answer keeps absolute values inside the logarithm: ∫dx/x = ln|x| + C. Without the bars the antiderivative is only valid on one side of the singularity.')

  if (/\\?circ|°/.test(response) && !/\\?circ|°/.test(accepted)) notes.push('You wrote the answer in degrees. Calculus formulas — including s = rθ — expect radians.')

  return notes
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/** Value-based equality used by every answer box in the app. */
export function answersEquivalent(response: string, accepted: string): boolean {
  return analyzeAnswer(response, accepted).correct
}

export function analyzeAnswer(response: string, accepted: string, context: DiagnosisContext = {}): AnswerReport {
  const report = evaluateAnswer(response, accepted, context)
  if (report.correct) return report
  // A problem-specific trap always beats a generic rule: it can name the wrong
  // route the student actually took, which no structural rule can.
  const specific = authored(response, context)
  return specific ? { ...report, diagnosis: specific } : report
}

function evaluateAnswer(response: string, accepted: string, context: DiagnosisContext): AnswerReport {
  const notes = structuralNotes(response, accepted)

  if (!response.trim()) {
    return { correct: false, mode: 'unknown', notes, diagnosis: { code: 'blank', confidence: 'high', headline: 'No answer recorded', detail: 'Write down whatever you can name — the method, the test, the setup integral. Partial credit on the final follows the reasoning, not only the final value.' } }
  }

  // 1. Literal match after normalisation.
  const mineText = normalizeAnswer(response)
  const theirsText = normalizeAnswer(accepted)
  if (mineText && mineText === theirsText) return { correct: true, mode: 'literal', notes }

  // 2. Classification answers ("conditionally convergent", "diverges", "no").
  const wantClass = classify(accepted)
  if (wantClass) {
    const gotClass = classify(response)
    if (gotClass === wantClass) return { correct: true, mode: 'classification', notes }
    if (gotClass) {
      return {
        correct: false, mode: 'classification', notes,
        diagnosis: { code: 'classification', confidence: 'high', headline: `You chose “${CLASS_LABEL[gotClass]}”`, detail: classificationDetail(gotClass, wantClass) },
      }
    }
    return {
      correct: false, mode: 'classification', notes,
      diagnosis: { code: 'wrong-answer-kind', confidence: 'medium', headline: 'This question wants a classification', detail: `The expected answer is “${CLASS_LABEL[wantClass]}”. State the conclusion in words and name the test that produced it — that is what earns the marks here, not a numerical value.` },
    }
  }

  // 3. Interval answers.
  const wantInterval = parseInterval(accepted)
  if (wantInterval) {
    const gotInterval = parseInterval(response)
    const report = intervalReport(gotInterval, wantInterval, response, notes, context)
    if (report) return report
  }

  // 4. Numeric and functional comparison.
  const mineSplit = splitConstantOfIntegration(stripLabel(response))
  const theirsSplit = splitConstantOfIntegration(stripLabel(accepted))
  const mine = parseFor(mineSplit.body)
  const theirs = parseFor(theirsSplit.body)

  if (mine && theirs) {
    if (!mine.vars.length && !theirs.vars.length && mine.value !== null && theirs.value !== null) {
      if (close(mine.value, theirs.value)) return { correct: true, mode: 'numeric', notes, yourValue: mine.value, targetValue: theirs.value }
      const rounded = roundedDecimalMatch(mineSplit.body, theirs.value)
      if (rounded) return { correct: true, mode: 'numeric', notes: [...notes, rounded], yourValue: mine.value, targetValue: theirs.value }
      return {
        correct: false, mode: 'numeric', notes, yourValue: mine.value, targetValue: theirs.value,
        diagnosis: authored(response, context) || numericDiagnosis(mine.value, theirs.value, context),
      }
    }

    // One side is a number and the other still carries a variable.
    if (mine.vars.length && !theirs.vars.length) {
      return {
        correct: false, mode: 'functional', notes, targetValue: theirs.value ?? undefined,
        diagnosis: authored(response, context) || {
          code: 'wrong-answer-kind', confidence: 'high', headline: `Your answer still contains ${mine.vars[0]}`,
          detail: `The question asks for a single value, but you stopped at a general expression. Finish the last step: substitute the limits of integration and subtract F(b) − F(a), apply the initial condition to pin down the constant, or evaluate at the point the question names.`,
        },
      }
    }
    if (!mine.vars.length && theirs.vars.length) {
      return {
        correct: false, mode: 'functional', notes, yourValue: mine.value ?? undefined,
        diagnosis: authored(response, context) || {
          code: 'wrong-answer-kind', confidence: 'high', headline: 'The answer should be a function, not a number',
          detail: `The correct answer depends on ${theirs.vars[0]}. You have collapsed it to a single value — check whether you evaluated at a point, or dropped the variable when integrating or solving for the general solution.`,
        },
      }
    }

    const shared = mine.vars.find(v => theirs.vars.includes(v)) || theirs.vars[0] || mine.vars[0]
    if (shared) {
      const samples = pairedSamples(mine.node, theirs.node, shared)
      const functional = functionalReport(samples, mine.node, theirs.node, shared, theirsSplit.hadConstant, notes, response, context)
      if (functional) return functional
    }
  }

  // 5. Nothing parsed. Fall back to a structural comparison.
  return {
    correct: false, mode: 'unknown', notes,
    diagnosis: authored(response, context) || {
      code: 'unparsed', confidence: 'low', headline: 'Could not verify this form automatically',
      detail: `The checker could not read “${response.trim()}” as a value equivalent to the stored answer. Compare the two forms term by term — ${describeShape(mineText, theirsText)} If your answer really is equivalent, use “Mark as correct” so your progress stays accurate.`,
    },
  }
}

function authored(response: string, context: DiagnosisContext): Diagnosis | null {
  const mine = normalizeAnswer(response)
  for (const pattern of context.errorPatterns || []) {
    if (normalizeAnswer(pattern.answer) === mine) {
      return { code: 'authored', confidence: 'high', headline: pattern.headline, detail: pattern.detail }
    }
  }
  return null
}

function describeShape(mine: string, theirs: string): string {
  const differences: string[] = []
  const count = (text: string, needle: RegExp) => (text.match(needle) || []).length
  if (count(mine, /\(/g) !== count(theirs, /\(/g)) differences.push('the grouping does not match')
  if (count(mine, /\^/g) !== count(theirs, /\^/g)) differences.push('you have a different number of exponents')
  if (count(mine, /\//g) !== count(theirs, /\//g)) differences.push('the fractions are structured differently')
  for (const name of ['ln', 'sin', 'cos', 'tan', 'arctan', 'sqrt', 'exp']) {
    if (mine.includes(name) !== theirs.includes(name)) differences.push(`one form uses ${name} and the other does not`)
  }
  return differences.length ? `${differences.slice(0, 2).join(', and ')}.` : 'start from the substitution or expansion and rebuild each line.'
}

function intervalReport(got: Interval | null, want: Interval, response: string, notes: string[], context: DiagnosisContext): AnswerReport | null {
  if (!got) {
    // A bare number where an interval was asked for is usually the radius.
    const numeric = parseFor(response)
    if (numeric && !numeric.vars.length && numeric.value !== null && Number.isFinite(want.lo) && Number.isFinite(want.hi)) {
      const radius = (want.hi - want.lo) / 2
      if (close(numeric.value, radius)) {
        return {
          correct: false, mode: 'interval', notes,
          diagnosis: { code: 'radius-for-interval', confidence: 'high', headline: 'That is the radius, not the interval', detail: `R = ${format(radius)} is correct, but the question asks for the interval of convergence. Centre it at a = ${format((want.lo + want.hi) / 2)} to get the open interval, then substitute each endpoint back into the series and test the two resulting numerical series separately.` },
        }
      }
    }
    return null
  }

  const sameEnds = close(got.lo, want.lo) && close(got.hi, want.hi)
  if (sameEnds && got.loClosed === want.loClosed && got.hiClosed === want.hiClosed) {
    return { correct: true, mode: 'interval', notes }
  }
  if (sameEnds) {
    const wrong: string[] = []
    if (got.loClosed !== want.loClosed) wrong.push(`x = ${format(want.lo)} should be ${bracketName(want.loClosed)}`)
    if (got.hiClosed !== want.hiClosed) wrong.push(`x = ${format(want.hi)} should be ${bracketName(want.hiClosed)}`)
    return {
      correct: false, mode: 'interval', notes,
      diagnosis: {
        code: 'endpoint-brackets', confidence: 'high', headline: 'Radius right, endpoints wrong',
        detail: `The centre and radius are correct — only the endpoint tests are: ${wrong.join(' and ')}. The ratio test is silent at |x−a| = R, so substitute each endpoint into the series and classify the resulting numerical series on its own. The two ends genuinely can behave differently: one can be the alternating harmonic series and the other the harmonic series.`,
      },
    }
  }

  const gotWidth = got.hi - got.lo
  const wantWidth = want.hi - want.lo
  if (Number.isFinite(gotWidth) && Number.isFinite(wantWidth) && close(gotWidth, wantWidth)) {
    return {
      correct: false, mode: 'interval', notes,
      diagnosis: { code: 'interval-center', confidence: 'high', headline: 'Right radius, wrong centre', detail: `Your interval has the correct width, so R = ${format(wantWidth / 2)} is right, but it is centred at ${format((got.lo + got.hi) / 2)} instead of ${format((want.lo + want.hi) / 2)}. The centre is the value a in (x−a)^n — read it straight off the series before doing any test.` },
    }
  }
  return {
    correct: false, mode: 'interval', notes,
    diagnosis: { code: 'interval-radius', confidence: 'high', headline: 'Wrong radius of convergence', detail: `You gave ${format(gotWidth / 2)} for the radius where it should be ${format(wantWidth / 2)}. Apply the ratio test to |a_(n+1)/a_n|, remember that a polynomial factor such as 1/n does not change the radius, and solve the resulting inequality |x−a| < R for x.` },
  }
}

function functionalReport(samples: SamplePair[], mine: Node, theirs: Node, variable: string, acceptedHadConstant: boolean, notes: string[], response: string, context: DiagnosisContext): AnswerReport | null {
  if (samples.length < 4) return null

  if (allSamples(samples, s => close(s.mine, s.theirs, 1e-6))) return { correct: true, mode: 'functional', notes }

  const offset = constantOffset(samples)
  if (offset !== null && Math.abs(offset) > 1e-6) {
    // Two antiderivatives of the same function differ by a constant, which is
    // exactly what "+ C" absorbs — so this is a correct answer.
    if (acceptedHadConstant) return { correct: true, mode: 'functional', notes }
    return {
      correct: false, mode: 'functional', notes,
      diagnosis: { code: 'constant-offset', confidence: 'high', headline: 'Off by a constant', detail: `Your expression and the correct one differ by the constant ${format(offset)} at every point, so the x-dependence is right. For a definite integral or an initial value problem that constant is fixed by the data — re-apply the bounds or the initial condition.` },
    }
  }

  if (allSamples(samples, s => close(s.mine, -s.theirs, 1e-6))) {
    return {
      correct: false, mode: 'functional', notes,
      diagnosis: { code: 'sign', confidence: 'high', headline: 'Whole expression has the wrong sign', detail: 'Your expression is exactly the negative of the correct one. The minus sign in ∫u dv = uv − ∫v du, the substitution du = −sin x dx, and the direction of an inequality reversal are the usual culprits.' },
    }
  }

  const derivativeMatch = samples.every(s => close(derivativeAt(theirs, variable, s.at), s.mine, 1e-3))
  if (derivativeMatch) {
    return {
      correct: false, mode: 'functional', notes,
      diagnosis: { code: 'differentiated', confidence: 'high', headline: 'You differentiated instead of integrating', detail: 'Your answer is the derivative of the correct one. Read the prompt again: an ∫ sign asks you to move the other way. A quick self-check is to differentiate whatever you write down — it should reproduce the integrand.' },
    }
  }
  const antiderivativeMatch = samples.every(s => close(derivativeAt(mine, variable, s.at), s.theirs, 1e-3))
  if (antiderivativeMatch) {
    return {
      correct: false, mode: 'functional', notes,
      diagnosis: { code: 'integrated', confidence: 'high', headline: 'You integrated instead of differentiating', detail: 'The correct answer is the derivative of what you wrote. The question asks for a rate, a slope, or a density derived from a cumulative quantity — differentiate your expression once more.' },
    }
  }

  const ratio = constantRatio(samples)
  if (ratio !== null && Math.abs(ratio - 1) > 1e-6) {
    const named = describeFactor(1 / ratio, context)
    if (named) return { correct: false, mode: 'functional', notes, diagnosis: named }
    return {
      correct: false, mode: 'functional', notes,
      diagnosis: { code: 'scalar-factor', confidence: 'high', headline: 'Right shape, wrong constant', detail: `Your expression is ${format(ratio)} times the correct one at every point, so the structure is right and one constant is not. Re-check the coefficient produced by the substitution, the factor pulled outside the integral, or the constant from the initial condition.` },
    }
  }

  const firstGap = samples.find(s => !close(s.mine, s.theirs, 1e-6))!
  return {
    correct: false, mode: 'functional', notes,
    diagnosis: authored(response, context) || {
      code: 'functional-gap', confidence: 'medium', headline: 'The expressions are not equivalent',
      detail: `At ${variable} = ${format(firstGap.at)} your expression gives ${format(firstGap.mine)} while the correct one gives ${format(firstGap.theirs)}. Substituting one easy value into both forms is the fastest way to localise this kind of error — carry ${variable} = ${format(firstGap.at)} through your work line by line and find the first line that disagrees.`,
    },
  }
}
