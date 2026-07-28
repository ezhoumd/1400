import type { ErrorPattern } from './answerAnalysis'

export type ExamTerm = 'Fall' | 'Spring'

/** One line of a worked solution: what you do, why, and the algebra. */
export type SolutionStep = { title: string; detail: string; math?: string }

export type OldExamProblem = {
  id: string
  examYear: number
  term: ExamTerm
  courseNumber: 'MATH 104' | 'MATH 1400'
  questionNumber: string
  topic: string
  subtopic: string
  difficulty: 1 | 2 | 3 | 4 | 5
  problemText: string
  latexText: string
  hint: string
  /** Prose summary kept for search and for the mistake log. */
  solution: string
  commonMistake: string
  similarPracticeProblemIds: string[]
  tags: string[]
  /** Method playbook in `examConcepts.ts` that this question tests. */
  conceptId: string
  /** The full conclusion, as it should appear on the page. */
  answer: string
  /** What the answer box grades against, when the displayed answer has several parts. */
  gradedAnswer?: string
  /** Label for the answer box when the question asks for one part of a multi-part answer. */
  answerPrompt?: string
  steps: SolutionStep[]
  /** Verifications that catch a wrong answer before the paper is handed in. */
  checks: string[]
  /** Answers reachable by a specific wrong route, with the route named. */
  errorPatterns?: ErrorPattern[]
}

export const oldExamProblems: OldExamProblem[] = [
  {
    id: 'sample-2025s-q1', examYear: 2025, term: 'Spring', courseNumber: 'MATH 1400', questionNumber: '1',
    topic: 'taylor', subtopic: 'Taylor limits', difficulty: 3, conceptId: 'taylor-limits',
    problemText: 'Evaluate the limit using a justified expansion.',
    latexText: '\\lim_{x\\to0}\\frac{\\ln(1+x)-x+\\frac{x^2}{2}}{x^3}',
    hint: 'Expand the logarithm through the first term not explicitly cancelled.',
    answer: '\\frac13',
    steps: [
      { title: 'Confirm the indeterminate form', detail: 'Substituting x = 0 gives 0/0, so the limit is decided by how fast each part approaches zero — exactly what a Taylor expansion measures.' },
      { title: 'Read the required order off the denominator', detail: 'The denominator is x³, so the numerator must be correct through x³ with everything beyond absorbed into O(x⁴).' },
      { title: 'Expand the logarithm to that order', detail: 'The logarithm coefficients are 1/n with alternating signs — not the 1/n! of the exponential.', math: '\\ln(1+x)=x-\\frac{x^2}{2}+\\frac{x^3}{3}+O(x^4)' },
      { title: 'Cancel against the terms written in the problem', detail: 'The −x and +x²/2 in the numerator are placed there to annihilate the first two series terms. That is why stopping at degree two makes the numerator look like zero.', math: '\\ln(1+x)-x+\\frac{x^2}{2}=\\frac{x^3}{3}+O(x^4)' },
      { title: 'Divide and discard the remainder', detail: 'Dividing by x³ leaves the coefficient plus a term that vanishes as x → 0.', math: '\\frac{\\frac{x^3}{3}+O(x^4)}{x^3}=\\frac13+O(x)\\ \\longrightarrow\\ \\frac13' },
    ],
    checks: [
      'The first surviving numerator term has degree 3, matching the denominator, so a finite nonzero limit is expected. Degree 4 would have given 0; degree 2 would have given ±∞.',
      'The coefficient is positive because the cubic term of ln(1+x) is +x³/3, so the limit must be positive.',
    ],
    errorPatterns: [
      { answer: '0', headline: 'You stopped one term early', detail: 'Truncating at ln(1+x) = x − x²/2 makes the numerator exactly zero, which is precisely the trap. The written terms are engineered to cancel; you must take the next term, +x³/3, to see what actually survives.' },
      { answer: '\\frac16', headline: 'Wrong standard series', detail: '1/6 is the cubic coefficient of eˣ, where coefficients are 1/n!. The logarithm has coefficients 1/n, so its cubic term is +x³/3 and the limit is 1/3.' },
      { answer: '-\\frac13', headline: 'Sign of the cubic term', detail: 'The signs of ln(1+x) alternate starting from +x: the pattern is x − x²/2 + x³/3 − x⁴/4. The cubic term is positive.' },
    ],
    solution: 'Using \\ln(1+x)=x-x^2/2+x^3/3+O(x^4), the numerator is x^3/3+O(x^4). Division by x^3 gives 1/3+O(x), so the limit is \\boxed{1/3}.',
    commonMistake: 'Stopping at degree two and treating the cancelled numerator as zero.',
    similarPracticeProblemIds: ['tay-lim-4', 'tay-lim-5'], tags: ['series', 'limit', 'big-o'],
  },
  {
    id: 'sample-2025s-q2', examYear: 2025, term: 'Spring', courseNumber: 'MATH 1400', questionNumber: '2',
    topic: 'sequences', subtopic: 'Series classification', difficulty: 4, conceptId: 'series-classification',
    problemText: 'Classify the series as absolutely convergent, conditionally convergent, or divergent.',
    latexText: '\\sum_{n=2}^{\\infty}(-1)^n\\frac{\\ln n}{n}',
    hint: 'First apply the alternating series test, then examine absolute convergence.',
    answer: '\\text{conditionally convergent}',
    steps: [
      { title: 'Run the term test', detail: 'By the growth hierarchy ln n ≪ n, so the magnitudes tend to zero. The term test is inconclusive and the work continues.', math: '\\lim_{n\\to\\infty}\\frac{\\ln n}{n}=0' },
      { title: 'Test the series of magnitudes', detail: 'The function (ln x)/x is positive, continuous, and eventually decreasing on [3, ∞), so the integral test applies.', math: '\\int_2^{\\infty}\\frac{\\ln x}{x}\\,dx=\\left[\\frac{(\\ln x)^2}{2}\\right]_2^{\\infty}=\\infty' },
      { title: 'Rule out absolute convergence', detail: 'The integral diverges, so ∑|a_n| diverges. Whatever the series does, it does not do it absolutely.' },
      { title: 'Verify both alternating-test hypotheses', detail: 'Decrease is not obvious here, so prove it: the derivative is negative once ln x exceeds 1, that is for x > e. The magnitudes therefore decrease from n = 3 onward.', math: '\\frac{d}{dx}\\left(\\frac{\\ln x}{x}\\right)=\\frac{1-\\ln x}{x^2}<0\\quad\\text{for }x>e' },
      { title: 'Apply the alternating series test', detail: 'Eventually decreasing plus tending to zero gives convergence of the alternating series.' },
      { title: 'Name the classification', detail: 'The series converges but its magnitudes do not sum, which is the definition of conditional convergence.' },
    ],
    checks: [
      'A complete answer names two tests: the integral test for the absolute series and the alternating series test for the signed series. One test alone cannot distinguish the three categories.',
      'The finitely many terms before n = 3, where the magnitudes are not yet decreasing, cannot affect convergence — say so explicitly to close the argument.',
    ],
    errorPatterns: [
      { answer: '\\text{absolutely convergent}', headline: 'The alternating test does not prove absolute convergence', detail: 'The alternating series test only ever concludes that the signed series converges. Absolute convergence is a claim about ∑|a_n| = ∑(ln n)/n, and the integral test shows that one diverges.' },
      { answer: '\\text{divergent}', headline: 'Absolute divergence does not settle the question', detail: 'Showing ∑(ln n)/n diverges eliminates only absolute convergence. The signed series still needs the alternating series test, which it passes.' },
    ],
    solution: 'The magnitude \\ln n/n decreases eventually and tends to zero, so the alternating series converges. The absolute series diverges by the integral test because \\int (\\ln x)/x\\,dx=(\\ln x)^2/2. Thus it is \\boxed{\\text{conditionally convergent}}.',
    commonMistake: 'Calling the series absolutely convergent immediately after applying the alternating series test.',
    similarPracticeProblemIds: ['seq-alt-4'], tags: ['alternating', 'conditional', 'integral-test'],
  },
  {
    id: 'sample-2025s-q3', examYear: 2025, term: 'Spring', courseNumber: 'MATH 1400', questionNumber: '3',
    topic: 'power', subtopic: 'Interval of convergence', difficulty: 4, conceptId: 'interval-of-convergence',
    problemText: 'Find the full interval of convergence.',
    latexText: '\\sum_{n=1}^{\\infty}\\frac{(x-2)^n}{n3^n}',
    hint: 'Find the radius, then test x=-1 and x=5 separately.',
    answer: '[-1,5)',
    steps: [
      { title: 'Read the centre', detail: 'The series is written in powers of (x − 2), so the centre is a = 2. No computation is needed for this.' },
      { title: 'Apply the ratio test', detail: 'The factor n/(n+1) tends to 1, so the 1/n coefficient does not affect the radius — only the 3^n does.', math: '\\lim_{n\\to\\infty}\\left|\\frac{(x-2)^{n+1}}{(n+1)3^{n+1}}\\cdot\\frac{n3^n}{(x-2)^n}\\right|=\\frac{|x-2|}{3}' },
      { title: 'Solve for the radius', detail: 'Requiring the ratio limit to be below 1 gives the radius directly.', math: '\\frac{|x-2|}{3}<1\\iff|x-2|<3\\ \\Rightarrow\\ R=3' },
      { title: 'Write the open interval', detail: 'Centre 2 with radius 3 gives (−1, 5). The ratio test says nothing about the two endpoints, so the problem is not finished.' },
      { title: 'Test the right endpoint x = 5', detail: 'The powers of 3 cancel completely and the harmonic series is left, which diverges. Exclude 5.', math: '\\sum_{n=1}^{\\infty}\\frac{3^n}{n3^n}=\\sum_{n=1}^{\\infty}\\frac1n' },
      { title: 'Test the left endpoint x = −1', detail: 'Here the powers cancel to leave the alternating harmonic series, which converges by the alternating series test. Include −1.', math: '\\sum_{n=1}^{\\infty}\\frac{(-3)^n}{n3^n}=\\sum_{n=1}^{\\infty}\\frac{(-1)^n}{n}' },
      { title: 'Assemble the brackets', detail: 'Convergent endpoint gets a square bracket, divergent endpoint a round one.' },
    ],
    checks: [
      'The two endpoints differ here, which is the normal case for a 1/n coefficient — one end becomes the harmonic series and the other the alternating harmonic series.',
      'Confirm the interval is centred correctly: the midpoint of [−1, 5) is 2, which is the a you read off the series.',
    ],
    errorPatterns: [
      { answer: '3', headline: 'That is the radius, not the interval', detail: 'R = 3 is right, but the question asks for the interval. Centre it at a = 2 to get (−1, 5), then test both endpoints.' },
      { answer: '(-1,5)', headline: 'Endpoints never tested', detail: 'The ratio test is inconclusive exactly at |x − 2| = 3, so the open interval is the halfway point of the problem. Substituting x = −1 gives a convergent alternating harmonic series, so that endpoint belongs in the answer.' },
      { answer: '[-1,5]', headline: 'Both endpoints assumed to behave alike', detail: 'They do not. At x = 5 the series is the harmonic series, which diverges; only x = −1 converges. Test each endpoint as its own numerical series.' },
    ],
    solution: 'The ratio test gives |x-2|<3. At x=-1 the series is alternating harmonic and converges; at x=5 it is harmonic and diverges. The interval is \\boxed{[-1,5)}.',
    commonMistake: 'Reporting (-1,5) without testing endpoints.',
    similarPracticeProblemIds: ['pow-int-1'], tags: ['power-series', 'endpoints'],
  },
  {
    id: 'sample-2025s-q4', examYear: 2025, term: 'Spring', courseNumber: 'MATH 1400', questionNumber: '4',
    topic: 'techniques', subtopic: 'Integration by parts', difficulty: 2, conceptId: 'integration-by-parts',
    problemText: 'Evaluate the definite integral.',
    latexText: '\\int_0^1xe^{2x}\\,dx',
    hint: 'Use u=x and dv=e^{2x}dx.',
    answer: '\\frac{e^2+1}{4}',
    steps: [
      { title: 'Choose the method', detail: 'A polynomial times an exponential with no inner-derivative structure: substitution has nothing to grab, so this is integration by parts.' },
      { title: 'Write all four pieces before integrating', detail: 'Differentiating x drops its degree to zero, which is what makes the remaining integral elementary.', math: 'u=x,\\quad du=dx,\\quad dv=e^{2x}dx,\\quad v=\\frac{e^{2x}}{2}' },
      { title: 'Apply the formula with the bounds on both parts', detail: 'The boundary term carries the limits too — this is the step most often skipped.', math: '\\int_0^1xe^{2x}dx=\\left[\\frac{xe^{2x}}{2}\\right]_0^1-\\int_0^1\\frac{e^{2x}}{2}dx' },
      { title: 'Evaluate the boundary term', detail: 'At x = 1 it is e²/2; at x = 0 the factor x makes it 0.', math: '\\left[\\frac{xe^{2x}}{2}\\right]_0^1=\\frac{e^2}{2}' },
      { title: 'Evaluate the remaining integral', detail: 'The lower limit contributes −1/4, and subtracting a negative is where the +1/4 in the answer comes from.', math: '\\int_0^1\\frac{e^{2x}}{2}dx=\\left[\\frac{e^{2x}}{4}\\right]_0^1=\\frac{e^2}{4}-\\frac14' },
      { title: 'Combine', detail: 'Subtract the second result from the first.', math: '\\frac{e^2}{2}-\\left(\\frac{e^2}{4}-\\frac14\\right)=\\frac{e^2}{4}+\\frac14=\\frac{e^2+1}{4}' },
    ],
    checks: [
      'Differentiate the antiderivative e^(2x)(2x−1)/4: the product rule gives e^(2x)(4x)/4 = xe^(2x), reproducing the integrand exactly.',
      'The integrand is positive on [0, 1], so the answer must be positive. (e² + 1)/4 ≈ 2.10, which is plausible for a function rising from 0 to e² ≈ 7.4.',
    ],
    errorPatterns: [
      { answer: '\\frac{e^2}{4}', headline: 'Lower limit dropped', detail: 'You evaluated the second integral only at x = 1. Its value at x = 0 is 1/4, and subtracting that negative contribution is what produces the +1/4 in the answer.' },
      { answer: '\\frac{e^2-1}{4}', headline: 'Sign at the lower bound', detail: 'The remaining integral evaluates to e²/4 − 1/4, and the parts formula subtracts that whole quantity: e²/2 − e²/4 + 1/4. The two minus signs make the constant positive.' },
      { answer: '\\frac{e^2}{2}', headline: 'Only the boundary term', detail: 'You stopped after [uv]. Integration by parts is uv minus a second integral, and that second integral is still there.' },
    ],
    solution: 'Integration by parts gives e^{2x}(2x-1)/4. Evaluating from 0 to 1 yields e^2/4+1/4=\\boxed{(e^2+1)/4}.',
    commonMistake: 'Forgetting to subtract the negative lower-bound value.',
    similarPracticeProblemIds: ['int-parts-5'], tags: ['integration', 'parts', 'definite'],
  },
  {
    id: 'sample-2025s-q5', examYear: 2025, term: 'Spring', courseNumber: 'MATH 1400', questionNumber: '5',
    topic: 'de', subtopic: 'Linear first order', difficulty: 4, conceptId: 'linear-first-order-de',
    problemText: 'Solve the initial value problem.',
    latexText: 'y\'+2y=e^{-x},\\qquad y(0)=1',
    hint: 'The integrating factor is e^{2x}.',
    answer: 'y=e^{-x}',
    steps: [
      { title: 'Classify the equation', detail: 'y′ and y appear separately and both to the first power, and the right side does not factor as g(x)h(y). This is linear, not separable.', math: 'y\'+P(x)y=Q(x)\\quad\\text{with }P=2,\\ Q=e^{-x}' },
      { title: 'Build the integrating factor from P', detail: 'μ comes from the coefficient of y on the left, never from the forcing term on the right.', math: '\\mu=e^{\\int2\\,dx}=e^{2x}' },
      { title: 'Multiply every term by μ', detail: 'The left side collapses into a single product derivative — that is the entire purpose of the construction.', math: '(e^{2x}y)\'=e^{2x}e^{-x}=e^{x}' },
      { title: 'Integrate once', detail: 'One integration, one constant.', math: 'e^{2x}y=e^{x}+C' },
      { title: 'Divide by μ', detail: 'Solve for y explicitly before touching the initial condition.', math: 'y=e^{-x}+Ce^{-2x}' },
      { title: 'Apply y(0) = 1', detail: 'Substituting x = 0 gives 1 = 1 + C, so C = 0 and the homogeneous piece drops out entirely.' },
    ],
    checks: [
      'Substitute back: y = e^(−x) gives y′ = −e^(−x), so y′ + 2y = −e^(−x) + 2e^(−x) = e^(−x). The equation holds, and y(0) = 1.',
      'C = 0 is unusual enough to be worth double-checking rather than assuming an algebra error.',
    ],
    errorPatterns: [
      { answer: 'y=e^(-2x)', headline: 'Homogeneous solution only', detail: 'Ce^(−2x) solves y′ + 2y = 0, the equation with the forcing term deleted. You still need a particular solution driven by Q = e^(−x); the integrating factor produces it.' },
      { answer: 'y=e^(-x)+e^(-2x)', headline: 'Initial condition not applied', detail: 'The general solution y = e^(−x) + Ce^(−2x) at x = 0 gives 1 + C. Setting that equal to 1 forces C = 0, so the second term is absent.' },
      { answer: 'y=e^(x)', headline: 'Integrating factor not divided out', detail: 'After integrating you have e^(2x)y = e^(x) + C, which is μy, not y. The final step is dividing through by μ = e^(2x).' },
    ],
    solution: 'Multiplying by e^{2x} gives (e^{2x}y)\'=e^x. Thus e^{2x}y=e^x+C. The initial condition gives C=0, so \\boxed{y=e^{-x}}.',
    commonMistake: 'Using e^(\\int Qdx) instead of e^(\\int Pdx) as the integrating factor.',
    similarPracticeProblemIds: ['de-lin-2'], tags: ['differential-equations', 'integrating-factor'],
  },
  {
    id: 'sample-2025s-q6', examYear: 2025, term: 'Spring', courseNumber: 'MATH 1400', questionNumber: '6',
    topic: 'probability', subtopic: 'Expectation and variance', difficulty: 3, conceptId: 'expectation-variance',
    problemText: 'Find the expectation and variance.',
    latexText: 'f(x)=2x,\\ 0\\le x\\le1;\\qquad E[X],\\operatorname{Var}(X)',
    hint: 'Compute E[X] and E[X^2] separately.',
    answer: 'E[X]=\\frac23,\\qquad \\operatorname{Var}(X)=\\frac1{18}',
    gradedAnswer: '\\frac1{18}', answerPrompt: 'Enter Var(X)',
    steps: [
      { title: 'Check normalisation first', detail: 'A quick confirmation that f really is a density on [0, 1] — and that no unknown constant needs solving for.', math: '\\int_0^12x\\,dx=\\Big[x^2\\Big]_0^1=1' },
      { title: 'Compute E[X] with weight x', detail: 'Integrate over the support only.', math: 'E[X]=\\int_0^1x(2x)\\,dx=\\int_0^12x^2dx=\\frac23' },
      { title: 'Compute E[X²] as a separate integral', detail: 'This is a second integral, not something derivable from E[X].', math: 'E[X^2]=\\int_0^1x^2(2x)\\,dx=\\int_0^12x^3dx=\\frac12' },
      { title: 'Square the mean, then subtract', detail: 'Both terms in the variance are second-order quantities.', math: '\\operatorname{Var}(X)=E[X^2]-(E[X])^2=\\frac12-\\frac49' },
      { title: 'Combine the fractions', detail: 'Over the common denominator 18.', math: '\\frac{9}{18}-\\frac{8}{18}=\\frac1{18}' },
    ],
    checks: [
      'Variance is positive, as it must be. A negative result would mean the mean was not squared.',
      'The mean 2/3 lies inside the support [0, 1] and sits above the midpoint, which matches a density that increases across the interval.',
    ],
    errorPatterns: [
      { answer: '-\\frac16', headline: 'You used E[X²] − E[X]', detail: 'The formula squares the mean: Var(X) = E[X²] − (E[X])². Using E[X²] − E[X] gives 1/2 − 2/3 = −1/6, and a negative variance is impossible — that sign is the built-in alarm for this error.' },
      { answer: '\\frac12', headline: 'That is E[X²]', detail: 'The second moment is only the first half of the variance calculation. Subtract (E[X])² = 4/9 from it.' },
      { answer: '\\frac23', headline: 'That is E[X]', detail: 'The question asks for both the expectation and the variance. E[X] = 2/3 is correct as far as it goes; the variance still needs E[X²] and the subtraction.' },
    ],
    solution: 'E[X]=\\int_0^1 2x^2dx=2/3 and E[X^2]=\\int_0^1 2x^3dx=1/2. Hence Var(X)=1/2-(2/3)^2=\\boxed{1/18}.',
    commonMistake: 'Using E[X^2]-E[X] instead of E[X^2]-(E[X])^2.',
    similarPracticeProblemIds: ['prob-calc-2', 'prob-calc-5'], tags: ['probability', 'moments'],
  },

  {
    id: 'sample-2024f-q1', examYear: 2024, term: 'Fall', courseNumber: 'MATH 1400', questionNumber: '1',
    topic: 'sequences', subtopic: 'Limit comparison', difficulty: 3, conceptId: 'limit-comparison',
    problemText: 'Determine whether the series converges.',
    latexText: '\\sum_{n=1}^{\\infty}\\frac{n+3}{n^3+1}',
    hint: 'Compare with 1/n^2.',
    answer: '\\text{converges}',
    steps: [
      { title: 'Identify the dominant powers', detail: 'Discard the constants: the numerator behaves like n and the denominator like n³.' },
      { title: 'Choose the benchmark', detail: 'Their ratio is n/n³ = 1/n², a p-series whose behaviour is known without argument.', math: 'b_n=\\frac1{n^2}' },
      { title: 'Compute the ratio limit', detail: 'The limit is finite and strictly positive, which is exactly what limit comparison requires.', math: '\\lim_{n\\to\\infty}\\frac{(n+3)/(n^3+1)}{1/n^2}=\\lim_{n\\to\\infty}\\frac{n^3+3n^2}{n^3+1}=1' },
      { title: 'State the benchmark’s behaviour', detail: 'p = 2 > 1, so ∑1/n² converges.' },
      { title: 'Transfer the conclusion', detail: 'A finite positive ratio limit means the two series share a fate, so the original series converges.' },
    ],
    checks: [
      'A complete justification names three things: the benchmark, the value of the ratio limit, and why the benchmark converges.',
      'All terms are positive, so comparison tests are legitimate here without any detour through absolute values.',
    ],
    errorPatterns: [
      { answer: '\\text{diverges}', headline: 'Wrong benchmark exponent', detail: 'Comparing with 1/n would suggest divergence, but the benchmark exponent is (denominator degree) − (numerator degree) = 3 − 1 = 2. Count degrees, not terms.' },
    ],
    solution: 'The ratio to 1/n^2 is n^2(n+3)/(n^3+1), which tends to 1. Since \\sum1/n^2 converges, the original series converges by limit comparison.',
    commonMistake: 'Comparing with 1/n without first checking dominant powers.',
    similarPracticeProblemIds: ['seq-comp-1'], tags: ['comparison', 'p-series'],
  },
  {
    id: 'sample-2024f-q2', examYear: 2024, term: 'Fall', courseNumber: 'MATH 1400', questionNumber: '2',
    topic: 'taylor', subtopic: 'Derivative extraction', difficulty: 4, conceptId: 'taylor-derivative-extraction',
    problemText: 'Find the indicated derivative without repeated differentiation.',
    latexText: 'f(x)=x^2e^{-x^2};\\qquad f^{(6)}(0)',
    hint: 'Find the x^6 coefficient and multiply by 6!.',
    answer: '360',
    steps: [
      { title: 'Recognise the base series', detail: 'Strip the function back to the exponential expansion in a dummy variable.', math: 'e^u=1+u+\\frac{u^2}{2}+\\frac{u^3}{6}+O(u^4)' },
      { title: 'Substitute u = −x² into the exponents as well as the coefficients', detail: 'Each uᵏ becomes (−1)ᵏx^(2k), so only even powers appear and the signs alternate.', math: 'e^{-x^2}=1-x^2+\\frac{x^4}{2}-\\frac{x^6}{6}+O(x^8)' },
      { title: 'Multiply by x², shifting every exponent up by two', detail: 'The degree-4 term of the exponential is what lands on x⁶ after the shift.', math: 'x^2e^{-x^2}=x^2-x^4+\\frac{x^6}{2}-\\frac{x^8}{6}+O(x^{10})' },
      { title: 'Read off the coefficient of x⁶', detail: 'It is c₆ = 1/2, coming from the +x⁴/2 term before the shift.' },
      { title: 'Convert the coefficient into the derivative', detail: 'This factorial is the whole point of the question.', math: 'f^{(6)}(0)=6!\\,c_6=720\\cdot\\frac12=360' },
    ],
    checks: [
      'f is an even function, so all its odd derivatives at 0 vanish and the even ones — like the sixth — are the interesting ones. A nonzero answer here is consistent.',
      'The sign is positive because the x⁶ term of x²e^(−x²) inherits the +1/2 from the even-indexed exponential term, not the −1/6 from the odd one.',
    ],
    errorPatterns: [
      { answer: '\\frac12', headline: 'That is the coefficient, not the derivative', detail: 'c₆ = 1/2 is correct, but f⁽⁶⁾(0) = 6!·c₆. Multiplying by 720 is the final line of the problem, and the reason the question is worth full marks.' },
      { answer: '720', headline: 'You multiplied by 6! but dropped the coefficient', detail: '720 is 6! alone. The derivative is 6! times the coefficient of x⁶, which is 1/2, giving 360.' },
      { answer: '-360', headline: 'Sign from the wrong term', detail: 'The −1/6 belongs to the x⁶ term of e^(−x²) before the multiplication by x². After the shift, the x⁶ coefficient comes from +x⁴/2, so it is positive.' },
    ],
    solution: 'x^2e^{-x^2}=x^2-x^4+x^6/2+O(x^8). Therefore f^{(6)}(0)=6!(1/2)=\\boxed{360}.',
    commonMistake: 'Reporting 1/2 rather than multiplying by 6!.',
    similarPracticeProblemIds: ['tay-der-2'], tags: ['taylor', 'coefficients', 'derivatives'],
  },
  {
    id: 'sample-2024f-q3', examYear: 2024, term: 'Fall', courseNumber: 'MATH 1400', questionNumber: '3',
    topic: 'techniques', subtopic: 'Partial fractions', difficulty: 3, conceptId: 'partial-fractions',
    problemText: 'Evaluate the indefinite integral.',
    latexText: '\\int\\frac{3x+5}{x^2+x-2}\\,dx',
    hint: 'Factor the denominator as (x-1)(x+2).',
    answer: '\\frac83\\ln|x-1|+\\frac13\\ln|x+2|+C',
    steps: [
      { title: 'Check the degrees', detail: 'Numerator degree 1 is strictly less than denominator degree 2, so the fraction is proper and no long division is needed.' },
      { title: 'Factor the denominator completely', detail: 'Two distinct linear factors, so the decomposition takes one constant per factor.', math: 'x^2+x-2=(x-1)(x+2)' },
      { title: 'Set up and clear denominators', detail: 'Write the template, then multiply through by the full denominator.', math: '3x+5=A(x+2)+B(x-1)' },
      { title: 'Substitute the roots to isolate each constant', detail: 'Each root kills one term, which is far faster than expanding and matching coefficients.', math: 'x=1:\\ 8=3A\\Rightarrow A=\\tfrac83;\\qquad x=-2:\\ -1=-3B\\Rightarrow B=\\tfrac13' },
      { title: 'Integrate termwise, keeping the absolute values', detail: 'Each linear factor gives a logarithm of its absolute value.', math: '\\int\\left(\\frac{8/3}{x-1}+\\frac{1/3}{x+2}\\right)dx' },
    ],
    checks: [
      'Recombine over the common denominator: (8/3)(x+2) + (1/3)(x−1) = (8x + 16 + x − 1)/3 = (9x + 15)/3 = 3x + 5. The decomposition is verified.',
      'Both absolute values are required — without them the antiderivative is only valid on one side of each singularity, and graders deduct for it.',
    ],
    errorPatterns: [
      { answer: '\\frac13\\ln|x-1|+\\frac83\\ln|x+2|+C', headline: 'Constants swapped', detail: 'A goes with the factor whose root you substituted to find it. Setting x = 1 isolates the coefficient of 1/(x−1), giving A = 8/3 there.' },
      { answer: '\\ln|x-1|+\\ln|x+2|+C', headline: 'Constants never solved for', detail: 'You integrated the template without finding A and B. Clearing denominators gives 3x + 5 = A(x+2) + B(x−1); substituting x = 1 and x = −2 yields A = 8/3 and B = 1/3.' },
      { answer: '3\\ln|x^2+x-2|+C', headline: 'Treated as a substitution', detail: 'u = x² + x − 2 would need du = (2x + 1)dx in the numerator, and 3x + 5 is not a multiple of that. There is no inner-derivative structure here, which is exactly why partial fractions is the method.' },
    ],
    solution: 'Decompose as 8/[3(x-1)]+1/[3(x+2)]. Integration gives \\boxed{\\frac83\\ln|x-1|+\\frac13\\ln|x+2|+C}.',
    commonMistake: 'Omitting absolute values in logarithmic antiderivatives.',
    similarPracticeProblemIds: ['int-mix-2'], tags: ['integration', 'partial-fractions'],
  },
  {
    id: 'sample-2024f-q4', examYear: 2024, term: 'Fall', courseNumber: 'MATH 1400', questionNumber: '4',
    topic: 'applications', subtopic: 'Washers', difficulty: 4, conceptId: 'volume-of-revolution',
    problemText: 'Set up and evaluate the volume of revolution.',
    latexText: 'y=\\sqrt{x},\\ 0\\le x\\le4,\\text{ revolved about }y=3',
    hint: 'The outer radius is 3 and the inner radius is 3-√x.',
    answer: '24\\pi',
    steps: [
      { title: 'Sketch and locate the axis', detail: 'On [0, 4] the curve rises from 0 to 2, so it lies entirely below the axis y = 3. The region between the curve and the x-axis sweeps out a washer at each x.' },
      { title: 'Measure radii as distances to the axis', detail: 'The axis is y = 3, so a point at height y sits a distance 3 − y from it. The far edge of the region is y = 0 and the near edge is y = √x.', math: 'R=3-0=3,\\qquad r=3-\\sqrt{x}' },
      { title: 'Write the washer integral', detail: 'Square each radius before subtracting: the washer area is the difference of two disk areas.', math: 'V=\\pi\\int_0^4\\left[3^2-(3-\\sqrt{x})^2\\right]dx' },
      { title: 'Expand the square carefully', detail: 'The cross term 6√x is the one that gets dropped, and it is the only term that survives to dominate the answer.', math: '(3-\\sqrt{x})^2=9-6\\sqrt{x}+x\\ \\Rightarrow\\ 9-(3-\\sqrt{x})^2=6\\sqrt{x}-x' },
      { title: 'Integrate', detail: 'Antidifferentiate term by term.', math: '\\int_0^4(6\\sqrt{x}-x)dx=\\left[4x^{3/2}-\\frac{x^2}{2}\\right]_0^4=32-8=24' },
      { title: 'Restore the constant', detail: 'Disks and washers carry a factor of π.', math: 'V=24\\pi' },
    ],
    checks: [
      'A sanity bound: the full cylinder of radius 3 over [0, 4] has volume 36π, and the removed inner solid is a positive amount, so the answer must be under 36π. 24π fits.',
      'Substitute x = 4: the inner radius is 3 − 2 = 1 and the outer is 3, both positive, confirming the region never crosses the axis.',
    ],
    errorPatterns: [
      { answer: '8\\pi', headline: 'You used √x as the radius', detail: 'π∫₀⁴(√x)²dx = 8π is the volume for revolution about the x-axis. The axis here is y = 3, so radii are distances 3 − y, not the y-values themselves.' },
      { answer: '12\\pi', headline: 'Only the inner solid', detail: 'π∫₀⁴(3−√x)²dx = 12π is the inner disk alone. The washer subtracts that from the outer disk of radius 3, not the other way round.' },
      { answer: '\\pi\\int_0^4(6\\sqrt{x}-x)dx', headline: 'Setup correct, not evaluated', detail: 'The integral is exactly right — finish it. The antiderivative is 4x^(3/2) − x²/2, which gives 32 − 8 = 24, so V = 24π.' },
    ],
    solution: 'V=\\pi\\int_0^4[9-(3-\\sqrt{x})^2]dx=\\pi\\int_0^4(6\\sqrt{x}-x)dx=\\boxed{24\\pi}.',
    commonMistake: 'Using √x as a radius even though the axis is shifted.',
    similarPracticeProblemIds: ['app-vol-4'], tags: ['applications', 'volume', 'washers'],
  },
  {
    id: 'sample-2024f-q5', examYear: 2024, term: 'Fall', courseNumber: 'MATH 1400', questionNumber: '5',
    topic: 'growth', subtopic: 'Dominant growth', difficulty: 2, conceptId: 'orders-of-growth',
    problemText: 'Evaluate the limit using orders of growth.',
    latexText: '\\lim_{n\\to\\infty}\\frac{3^n+n^{100}}{3^n-2n^{100}}',
    hint: 'Divide numerator and denominator by 3^n.',
    answer: '1',
    steps: [
      { title: 'Rank the terms', detail: 'The hierarchy is decisive regardless of how large the exponent 100 looks: every exponential eventually outgrows every fixed power.', math: '\\ln n\\ll n^p\\ll a^n\\ll n!\\qquad(a>1)' },
      { title: 'Identify the dominant term', detail: '3^n dominates n^(100) in both the numerator and the denominator.' },
      { title: 'Divide through by 3^n', detail: 'Rewrite each remaining term as a ratio against the dominant one.', math: '\\frac{1+n^{100}/3^n}{1-2n^{100}/3^n}' },
      { title: 'Send the small ratios to zero', detail: 'By the hierarchy, n^(100)/3^n → 0 no matter how large the fixed exponent is.' },
      { title: 'Read off the limit', detail: 'What remains is the ratio of the dominant coefficients.', math: '\\frac{1+0}{1-0}=1' },
    ],
    checks: [
      'The exponent 100 is decoration. The same answer holds for n^(1000); only the value of n at which the crossover becomes visible changes.',
      'Both numerator and denominator are eventually positive and asymptotically equal to 3^n, so a limit of 1 is exactly what the structure predicts.',
    ],
    errorPatterns: [
      { answer: '-\\frac12', headline: 'Hierarchy reversed', detail: 'Treating 3^n as negligible next to n^(100) gives (0 + 1)/(0 − 2) = −1/2. That inverts the growth ordering: the exponential wins, and the large fixed exponent only delays the crossover.' },
      { answer: '0', headline: 'Numerator judged smaller', detail: 'Both numerator and denominator are dominated by the same term 3^n, so their ratio tends to the ratio of that term’s coefficients, which is 1/1.' },
      { answer: '\\infty', headline: 'Denominator judged to vanish', detail: '3^n − 2n^(100) is eventually positive and grows like 3^n, so it does not approach zero. Divide both parts by 3^n and the structure becomes visible.' },
    ],
    solution: 'Since n^{100}/3^n→0, division by 3^n gives (1+o(1))/(1-2o(1)), so the limit is \\boxed{1}.',
    commonMistake: 'Assuming the large polynomial exponent dominates an exponential.',
    similarPracticeProblemIds: ['growth-8'], tags: ['growth', 'exponential', 'limit'],
  },
  {
    id: 'sample-2024f-q6', examYear: 2024, term: 'Fall', courseNumber: 'MATH 1400', questionNumber: '6',
    topic: 'linear', subtopic: 'Parameter systems', difficulty: 3, conceptId: 'parameter-systems',
    problemText: 'Classify the solution set depending on the parameter.',
    latexText: 'x+y=2,\\qquad 2x+2y=k',
    hint: 'Subtract twice the first equation from the second.',
    answer: 'k=4:\\ \\text{infinitely many solutions};\\qquad k\\ne4:\\ \\text{no solution}',
    gradedAnswer: '\\text{infinitely many solutions}', answerPrompt: 'Enter the classification when k=4',
    steps: [
      { title: 'Eliminate with the parameter carried symbolically', detail: 'Never divide by an expression that could vanish — that division is where the special case gets lost.', math: 'R_2-2R_1:\\qquad 0=k-4' },
      { title: 'Read the bottom row', detail: 'It is 0 = k − 4, whose truth depends entirely on k. That single equation splits the problem into its cases.' },
      { title: 'Case k = 4', detail: 'The bottom row becomes 0 = 0. The second equation is twice the first and carries no new information, so y is free and every point on the line x = 2 − y is a solution.' },
      { title: 'Case k ≠ 4', detail: 'The bottom row reads 0 = nonzero, a contradiction, so the system has no solution. Geometrically the two lines are parallel and distinct.' },
      { title: 'Note what cannot happen', detail: 'The left sides are proportional for every k, so the system can never have a unique solution. A complete answer says so.' },
    ],
    checks: [
      'Count pivots against unknowns: one pivot for two unknowns means a free variable, hence infinitely many solutions — never a unique one.',
      'Substitute k = 4 into the original system and look at it: 2x + 2y = 4 is visibly the same line as x + y = 2.',
    ],
    errorPatterns: [
      { answer: '\\text{unique solution}', headline: 'A vanished row means a free variable', detail: 'When the second row reduces to 0 = 0, only one independent equation constrains two unknowns. That leaves a whole line of solutions, not a point.' },
      { answer: '4', headline: 'That is the value of k, not the classification', detail: 'k = 4 is the right special value. The question asks what the solution set looks like: for k = 4 there are infinitely many solutions, and for every other k there are none.' },
      { answer: '\\text{no solution}', headline: 'That is the other case', detail: 'k ≠ 4 gives the contradiction 0 = nonzero and hence no solution. At k = 4 the rows coincide and the system has infinitely many.' },
    ],
    solution: 'Elimination gives 0=k-4. If k=4, the equations coincide and there are infinitely many solutions; otherwise the system is inconsistent.',
    commonMistake: 'Calling k=4 a unique solution instead of recognizing a free variable.',
    similarPracticeProblemIds: ['linear-5'], tags: ['linear-algebra', 'systems', 'parameter'],
  },

  {
    id: 'sample-2023s-q1', examYear: 2023, term: 'Spring', courseNumber: 'MATH 104', questionNumber: '1',
    topic: 'power', subtopic: 'Series representation', difficulty: 3, conceptId: 'geometric-representation',
    problemText: 'Find a power-series representation and its radius.',
    latexText: '\\frac1{1+x^2}',
    hint: 'Substitute -x^2 into the geometric series.',
    answer: '\\sum_{n=0}^{\\infty}(-1)^nx^{2n},\\qquad R=1',
    gradedAnswer: '1', answerPrompt: 'Enter the radius R',
    steps: [
      { title: 'Recall the source series with its condition', detail: 'The convergence condition is part of the formula, not an afterthought.', math: '\\frac1{1-r}=\\sum_{n=0}^{\\infty}r^n,\\qquad |r|<1' },
      { title: 'Match the denominator to the 1 − r shape', detail: 'The denominator already starts with 1, so no constant needs factoring out. Writing 1 + x² as 1 − (−x²) identifies the ratio.', math: 'r=-x^2' },
      { title: 'Substitute into the exponents, not just the coefficients', detail: 'rⁿ becomes (−1)ⁿx^(2n): only even powers appear, and the signs alternate.', math: '\\frac1{1+x^2}=\\sum_{n=0}^{\\infty}(-x^2)^n=\\sum_{n=0}^{\\infty}(-1)^nx^{2n}' },
      { title: 'Translate the condition into a radius in x', detail: 'The substitution changes the condition, so solve it for x explicitly.', math: '|-x^2|<1\\iff x^2<1\\iff|x|<1\\ \\Rightarrow\\ R=1' },
    ],
    checks: [
      'Evaluate both sides at x = 0.5: the function gives 0.8, and 1 − 0.25 + 0.0625 − … = 0.8. The series is reproducing the function.',
      'Only even powers appear, which is forced by the fact that 1/(1+x²) is an even function.',
    ],
    errorPatterns: [
      { answer: '\\sum_{n=0}^(\\infty)(-1)^nx^n', headline: 'Substitution applied to signs only', detail: 'With r = −x², the term rⁿ is (−1)ⁿx^(2n). Every exponent doubles; a series with odd powers cannot represent an even function.' },
      { answer: '\\sum_{n=0}^(\\infty)x^(2n)', headline: 'Sign of the ratio lost', detail: 'The denominator is 1 + x², so r = −x², not +x². The alternating signs come directly from that minus.' },
    ],
    solution: '1/(1+x^2)=\\sum_{n=0}^{\\infty}(-1)^nx^{2n} for |x|<1, so R=1.',
    commonMistake: 'Writing every integer power instead of only even powers.',
    similarPracticeProblemIds: ['pow-id-4'], tags: ['power-series', 'geometric'],
  },
  {
    id: 'sample-2023s-q2', examYear: 2023, term: 'Spring', courseNumber: 'MATH 104', questionNumber: '2',
    topic: 'de', subtopic: 'Separable IVP', difficulty: 3, conceptId: 'separable-de',
    problemText: 'Solve the initial value problem.',
    latexText: 'y\'=xy,\\qquad y(0)=2',
    hint: 'Separate dy/y=x dx.',
    answer: 'y=2e^{x^2/2}',
    steps: [
      { title: 'Confirm the equation separates', detail: 'The right side factors as g(x)h(y) with g = x and h = y, so separation is available.' },
      { title: 'Record the equilibrium before dividing', detail: 'h(y) = y = 0 gives the constant solution y ≡ 0. Dividing by y is about to delete it; here it fails y(0) = 2, so it is not our solution — but noting it is part of a complete method.' },
      { title: 'Separate and integrate with one constant', detail: 'A constant on each side would be redundant; combine into a single C on the right.', math: '\\int\\frac{dy}{y}=\\int x\\,dx\\ \\Rightarrow\\ \\ln|y|=\\frac{x^2}{2}+C' },
      { title: 'Exponentiate', detail: 'The additive constant becomes a multiplicative one, which is why the initial value scales the solution rather than shifting it.', math: '|y|=e^{C}e^{x^2/2}\\ \\Rightarrow\\ y=Ae^{x^2/2}' },
      { title: 'Apply y(0) = 2', detail: 'At x = 0 the exponential is 1, so A = 2.', math: 'y=2e^{x^2/2}' },
    ],
    checks: [
      'Differentiate: y′ = 2·x·e^(x²/2) = x·y. The equation holds, and y(0) = 2.',
      'The x²/2 comes from ∫x dx. If you see e^(x²) in your answer, that integral was done as if the integrand were 2x.',
    ],
    errorPatterns: [
      { answer: 'y=2e^(x^2)', headline: 'Missing the 1/2 from ∫x dx', detail: 'The right-hand integral is ∫x dx = x²/2, not x². Differentiating 2e^(x²) gives 4xe^(x²) = 2xy, which is twice the required rate.' },
      { answer: 'y=e^(x^2/2)+2', headline: 'Initial value added instead of multiplied', detail: 'Exponentiating ln|y| = x²/2 + C turns the additive constant into a factor: y = Ae^(x²/2). An added 2 does not even satisfy the differential equation.' },
      { answer: 'y=2e^(x)', headline: 'Right side integrated as a constant', detail: 'y′ = xy has a variable coefficient. Separating gives ∫x dx on the right, not ∫dx, so the exponent is x²/2.' },
    ],
    solution: 'Integration gives ln|y|=x^2/2+C, hence y=Ce^{x^2/2}. The initial condition gives C=2, so y=\\boxed{2e^{x^2/2}}.',
    commonMistake: 'Writing e^(x^2) after forgetting the factor 1/2.',
    similarPracticeProblemIds: ['de-sep-1'], tags: ['differential-equations', 'separable'],
  },
  {
    id: 'sample-2023s-q3', examYear: 2023, term: 'Spring', courseNumber: 'MATH 104', questionNumber: '3',
    topic: 'techniques', subtopic: 'Trigonometric powers', difficulty: 2, conceptId: 'trig-powers',
    problemText: 'Evaluate the integral.',
    latexText: '\\int\\sin^2x\\,dx',
    hint: 'Use sin²x=(1-cos2x)/2.',
    answer: '\\frac{x}{2}-\\frac{\\sin2x}{4}+C',
    steps: [
      { title: 'Check for an odd power', detail: 'There is none: the only power present is even, so peeling off a factor to serve as du leaves an odd power behind and gets nowhere.' },
      { title: 'Apply the half-angle identity', detail: 'This lowers the power at the cost of doubling the angle, converting the problem into one you can integrate termwise.', math: '\\sin^2x=\\frac{1-\\cos2x}{2}' },
      { title: 'Integrate the constant term', detail: 'The 1/2 integrates to x/2.' },
      { title: 'Integrate the cosine, remembering the chain-rule factor', detail: 'The inner derivative of 2x contributes an extra 1/2, so the coefficient becomes 1/4 rather than 1/2.', math: '\\int\\frac{\\cos2x}{2}dx=\\frac{\\sin2x}{4}' },
      { title: 'Combine with the minus sign', detail: 'The identity has −cos 2x, so the second term is subtracted.', math: '\\int\\sin^2x\\,dx=\\frac{x}{2}-\\frac{\\sin2x}{4}+C' },
    ],
    checks: [
      'Differentiate: 1/2 − (2cos 2x)/4 = (1 − cos 2x)/2 = sin²x. This instantly exposes a missing factor of 2 or 4.',
      'sin²x averages 1/2 over a period, so the antiderivative should grow like x/2 with a bounded oscillation on top. The answer has exactly that shape.',
    ],
    errorPatterns: [
      { answer: '\\frac{\\sin^3x}{3}+C', headline: 'Power rule applied to a function', detail: 'The power rule works for a variable, not for sin x. Differentiating sin³x/3 gives sin²x·cos x — an extra cosine that has nowhere to go.' },
      { answer: '\\frac{x}{2}-\\frac{\\sin2x}{2}+C', headline: 'Chain-rule factor dropped', detail: '∫cos 2x dx = sin(2x)/2, so the 1/2 already outside makes the coefficient 1/4. Differentiating your version returns 1 − cos 2x, twice the intended integrand.' },
      { answer: '\\frac{x}{2}+\\frac{\\sin2x}{4}+C', headline: 'Sign from the identity', detail: 'The half-angle identity for sine is (1 − cos 2x)/2. The plus belongs to cos²x = (1 + cos 2x)/2.' },
    ],
    solution: 'Integrating the half-angle identity gives \\boxed{x/2-\\sin(2x)/4+C}.',
    commonMistake: 'Treating the integral as sin^3x/3.',
    similarPracticeProblemIds: ['int-mix-3'], tags: ['integration', 'trigonometric-identities'],
  },
  {
    id: 'sample-2023s-q4', examYear: 2023, term: 'Spring', courseNumber: 'MATH 104', questionNumber: '4',
    topic: 'probability', subtopic: 'Density normalization', difficulty: 2, conceptId: 'density-normalization',
    problemText: 'Find the normalizing constant and a probability.',
    latexText: 'f(x)=cx,\\ 0\\le x\\le2;\\qquad c,\\ P(X>1)',
    hint: 'Set the total integral equal to one first.',
    answer: 'c=\\frac12,\\qquad P(X>1)=\\frac34',
    gradedAnswer: '\\frac34', answerPrompt: 'Enter P(X>1)',
    steps: [
      { title: 'Identify the support', detail: 'The density is nonzero only on [0, 2]; outside it the function is zero and contributes nothing to any integral.' },
      { title: 'Set the total integral to 1', detail: 'The constant comes straight out of the integral, so this is a one-line equation.', math: '\\int_0^2cx\\,dx=c\\left[\\frac{x^2}{2}\\right]_0^2=2c=1' },
      { title: 'Solve for c', detail: 'c = 1/2. It is positive, as any density constant must be — but note that nothing forces it to be below 1.' },
      { title: 'Turn the event into an integral', detail: 'Intersect X > 1 with the support [0, 2] and integrate over what remains.', math: 'P(X>1)=\\int_1^2\\frac{x}{2}dx' },
      { title: 'Evaluate', detail: 'Antidifferentiate and apply the bounds.', math: '\\left[\\frac{x^2}{4}\\right]_1^2=1-\\frac14=\\frac34' },
    ],
    checks: [
      'The answer lies in [0, 1], as any probability must.',
      'The density increases across [0, 2], so more mass sits in the upper half than the lower. A probability above 1/2 for X > 1 is exactly what the shape predicts.',
    ],
    errorPatterns: [
      { answer: '\\frac14', headline: 'Complementary event', detail: '1/4 is P(X < 1). The two add to 1 — re-read which tail the question asks for and set the bounds to match.' },
      { answer: '\\frac12', headline: 'That is c, not the probability', detail: 'c = 1/2 is the first half of the question. The probability needs a second integral, of f over (1, 2].' },
      { answer: '1', headline: 'Normalising integral reused', detail: 'Integrating the density over its whole support always gives 1 — that is the normalisation condition, not the answer. Change the lower bound to 1.' },
    ],
    solution: 'Normalization gives 2c=1, so c=1/2. Then P(X>1)=\\int_1^2x/2\\,dx=\\boxed{3/4}.',
    commonMistake: 'Using c=1 because density values are mistaken for probabilities.',
    similarPracticeProblemIds: ['prob-norm-1'], tags: ['probability', 'density'],
  },
  {
    id: 'sample-2023s-q5', examYear: 2023, term: 'Spring', courseNumber: 'MATH 104', questionNumber: '5',
    topic: 'geometry', subtopic: 'Radians and arc length', difficulty: 1, conceptId: 'radians-arc-length',
    problemText: 'Convert the angle and find the arc length.',
    latexText: '\\theta=225^\\circ,\\qquad r=4',
    hint: 'Convert degrees using π/180, then use s=rθ.',
    answer: '\\theta=\\frac{5\\pi}{4},\\qquad s=5\\pi',
    gradedAnswer: '5\\pi', answerPrompt: 'Enter the arc length s',
    steps: [
      { title: 'Convert to radians first', detail: 'The formula s = rθ is true only in radians; in degrees it is simply false.', math: '\\theta=225\\cdot\\frac{\\pi}{180}' },
      { title: 'Simplify before multiplying', detail: 'Both 225 and 180 are divisible by 45, so cancel while the numbers are small.', math: '\\frac{225\\pi}{180}=\\frac{5\\pi}{4}' },
      { title: 'Apply the arc-length formula', detail: 'Multiply the radius by the angle in radians.', math: 's=r\\theta=4\\cdot\\frac{5\\pi}{4}=5\\pi' },
    ],
    checks: [
      'A full turn is 2π ≈ 6.28 radians. 225° is five-eighths of a turn, so 5π/4 ≈ 3.93 is the right size.',
      'Arc length scales with r. Since r = 4 ≠ 1, the arc length and the angle must be different numbers — if they match, the multiplication was skipped.',
    ],
    errorPatterns: [
      { answer: '\\frac{5\\pi}{4}', headline: 'That is the angle, not the arc length', detail: 'The conversion to radians is correct. Arc length still needs the factor r: s = 4·(5π/4) = 5π.' },
      { answer: '900', headline: 'Degrees used directly in s = rθ', detail: '4 × 225 = 900 treats degrees as radians, overstating the answer by a factor of 180/π ≈ 57. Convert first, every time.' },
      { answer: '\\frac{4\\pi}{5}', headline: 'Conversion inverted', detail: 'Multiplying by 180/π converts radians to degrees. Going from degrees to radians uses π/180, and the number must get smaller: 225 becomes about 3.93.' },
    ],
    solution: '225°=5π/4 radians, so s=4(5π/4)=\\boxed{5π}.',
    commonMistake: 'Using degrees directly in s=rθ.',
    similarPracticeProblemIds: ['geometry-1', 'geometry-2'], tags: ['geometry', 'radians'],
  },
  {
    id: 'sample-2023s-q6', examYear: 2023, term: 'Spring', courseNumber: 'MATH 104', questionNumber: '6',
    topic: 'applications', subtopic: 'Average value', difficulty: 2, conceptId: 'average-value',
    problemText: 'Find the average value.',
    latexText: 'f(x)=x^2,\\qquad 0\\le x\\le2',
    hint: 'Divide the definite integral by the interval length.',
    answer: '\\frac43',
    steps: [
      { title: 'Measure the interval', detail: 'The width is b − a = 2 − 0 = 2. This is the divisor, and forgetting it is the single most common error in the topic.' },
      { title: 'Integrate over the interval', detail: 'This gives the accumulated area, which is not yet the answer.', math: '\\int_0^2x^2dx=\\left[\\frac{x^3}{3}\\right]_0^2=\\frac83' },
      { title: 'Divide by the width', detail: 'The division converts an area into a height.', math: 'f_{\\text{avg}}=\\frac1{2-0}\\cdot\\frac83=\\frac43' },
    ],
    checks: [
      'On [0, 2] the function runs from 0 to 4, so the average must lie strictly between those. 4/3 ≈ 1.33 does.',
      'Because x² is convex and increasing, the average sits below the midpoint value of the range — consistent with 4/3 being under 2.',
    ],
    errorPatterns: [
      { answer: '\\frac83', headline: 'Division by the interval length skipped', detail: '8/3 is the integral, an area. The average value is that area divided by the width 2. As a check: 8/3 ≈ 2.67 exceeds nothing on the graph in an obvious way, but 4/3 sits sensibly between f(0) = 0 and f(2) = 4.' },
      { answer: '2', headline: 'Endpoints averaged instead', detail: '(f(0) + f(2))/2 = 2 is the trapezoid estimate, correct only for a linear function. x² is convex, so its true average is lower.' },
      { answer: '\\frac43x', headline: 'Answer left as a function', detail: 'The average value is a single number. Apply the bounds to the antiderivative and divide.' },
    ],
    solution: 'f_avg=(1/2)\\int_0^2x^2dx=(1/2)(8/3)=\\boxed{4/3}.',
    commonMistake: 'Computing only the integral and forgetting 1/(b-a).',
    similarPracticeProblemIds: ['app-acc-1'], tags: ['applications', 'average-value'],
  },
]

/** What the answer box grades against: the single part asked for, or the whole answer. */
export const gradedAnswerFor = (problem: OldExamProblem) => problem.gradedAnswer || problem.answer

export const examId = (p: OldExamProblem) => `${p.examYear}-${p.term.toLowerCase()}-${p.courseNumber.replace(' ', '').toLowerCase()}`
export const oldExams = Array.from(new Map(oldExamProblems.map(p => [examId(p), { id: examId(p), examYear: p.examYear, term: p.term, courseNumber: p.courseNumber }])).values()).sort((a, b) => b.examYear - a.examYear || a.term.localeCompare(b.term))
