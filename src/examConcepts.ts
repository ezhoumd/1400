// Method playbooks for the concepts the sample finals actually test.
//
// A worked solution tells you what happened on one problem. A playbook tells
// you what to do on the next one: how the question announces itself, the
// procedure in order, a second example worked in full, and the traps that
// separate a right method from a right answer.

export type ConceptStep = { label: string; detail: string; math?: string }
export type ConceptExample = { prompt: string; steps: ConceptStep[]; answer: string }

export type ExamConcept = {
  id: string
  title: string
  topicId: string
  /** One line on what the method is fundamentally doing. */
  bigIdea: string
  /** How this question type announces itself on the final. */
  cues: string[]
  /** The procedure, in the order you should execute it. */
  method: ConceptStep[]
  /** A different problem of the same type, worked end to end. */
  example: ConceptExample
  pitfalls: { trap: string; fix: string }[]
  /** The check that catches a wrong answer before you hand the paper in. */
  selfCheck: string
  timeTarget: string
}

export const examConcepts: ExamConcept[] = [
  {
    id: 'taylor-limits',
    title: 'Limits by Taylor expansion',
    topicId: 'taylor',
    bigIdea: 'Near the centre, a function is its Taylor polynomial plus a controlled remainder. A 0/0 limit is decided entirely by the first term that survives cancellation.',
    cues: [
      'A limit as x→0 where substitution gives 0/0 and L’Hôpital would need three or more rounds.',
      'The numerator is a standard function minus the first few terms of its own expansion.',
      'The denominator is a bare power x^k — that k tells you how far to expand.',
    ],
    method: [
      { label: 'Read the target order off the denominator', detail: 'If the denominator is x^k, you need the numerator correct through x^k, with everything beyond it absorbed into O(x^(k+1)).', math: '\\lim_{x\\to0}\\frac{N(x)}{x^k},\\qquad N(x)=c_kx^k+O(x^{k+1})' },
      { label: 'Expand every piece from a memorised series', detail: 'Write each function to the order you need. The five you must know cold are the exponential, sine, cosine, logarithm, and geometric series.', math: 'e^x=1+x+\\tfrac{x^2}{2}+\\tfrac{x^3}{6},\\quad \\sin x=x-\\tfrac{x^3}{6},\\quad \\cos x=1-\\tfrac{x^2}{2}+\\tfrac{x^4}{24},\\quad \\ln(1+x)=x-\\tfrac{x^2}{2}+\\tfrac{x^3}{3}' },
      { label: 'Cancel, and keep expanding until something survives', detail: 'The terms written in the problem are usually there precisely to cancel. If your numerator collapses to 0, you did not go far enough — add the next term.' },
      { label: 'Divide and discard the remainder', detail: 'Once the numerator is c_k x^k + O(x^(k+1)), dividing by x^k leaves c_k + O(x), and the O(x) part vanishes in the limit.', math: '\\frac{c_kx^k+O(x^{k+1})}{x^k}=c_k+O(x)\\to c_k' },
      { label: 'Interpret a mismatch in order', detail: 'If the first surviving numerator term has degree above k, the limit is 0. If it has degree below k, the limit is ±∞ — read the sign from that coefficient.' },
    ],
    example: {
      prompt: '\\lim_{x\\to0}\\frac{\\cos x-1+\\frac{x^2}{2}}{x^4}',
      steps: [
        { label: 'Target order', detail: 'The denominator is x⁴, so expand the cosine through x⁴.' },
        { label: 'Expand', detail: 'Use the even-power alternating expansion of cosine.', math: '\\cos x=1-\\frac{x^2}{2}+\\frac{x^4}{24}+O(x^6)' },
        { label: 'Cancel', detail: 'The 1 and the x²/2 written in the problem cancel exactly against the expansion, which is why the numerator is not simply zero.', math: '\\cos x-1+\\frac{x^2}{2}=\\frac{x^4}{24}+O(x^6)' },
        { label: 'Divide', detail: 'Dividing by x⁴ leaves the coefficient plus a vanishing remainder.', math: '\\frac{x^4/24+O(x^6)}{x^4}=\\frac1{24}+O(x^2)' },
      ],
      answer: '\\frac1{24}',
    },
    pitfalls: [
      { trap: 'Expanding only to the order of the terms shown, concluding the numerator is 0, and answering 0.', fix: 'The shown terms are designed to cancel. Always take one more term than the cancellation consumes.' },
      { trap: 'Using the wrong standard coefficient — writing ln(1+x) with the cubic term of eˣ.', fix: 'Logarithm coefficients are 1/n with alternating signs; exponential coefficients are 1/n!. They agree only at degree one.' },
      { trap: 'Multiplying series and forgetting cross-terms.', fix: 'To get the x^k coefficient of a product, list every pair of degrees that adds to k.' },
    ],
    selfCheck: 'Count degrees before you compute: the first surviving numerator term must have the same degree as the denominator for a finite nonzero limit. If it does not, your answer should be 0 or ±∞.',
    timeTarget: '4–6 minutes',
  },
  {
    id: 'series-classification',
    title: 'Absolutely convergent, conditionally convergent, or divergent',
    topicId: 'sequences',
    bigIdea: 'These are three different claims and they need three different arguments. Convergence of the alternating series says nothing about convergence of the magnitudes.',
    cues: [
      'A factor (−1)^n or (−1)^(n+1) in the general term.',
      'The word “classify”, or three named options rather than converges/diverges.',
    ],
    method: [
      { label: 'Run the term test first', detail: 'If a_n does not tend to zero, the series diverges and nothing else matters. This is the cheapest possible check and it settles a surprising number of exam problems.', math: '\\lim_{n\\to\\infty}a_n\\ne0\\ \\Rightarrow\\ \\sum a_n\\text{ diverges}' },
      { label: 'Test the series of magnitudes', detail: 'Apply comparison, limit comparison, the p-series benchmark, the integral test, or the ratio test to ∑|a_n|.', math: '\\sum|a_n|\\text{ converges}\\ \\Rightarrow\\ \\text{absolutely convergent}' },
      { label: 'If the magnitudes diverge, apply the alternating series test', detail: 'Two hypotheses, both required: |a_n| must be eventually decreasing, and |a_n|→0. Prove “decreasing” with a derivative when it is not obvious.' },
      { label: 'Name the outcome', detail: 'Magnitudes converge → absolutely convergent. Magnitudes diverge but the alternating test passes → conditionally convergent. Alternating test fails as well → divergent.' },
    ],
    example: {
      prompt: '\\sum_{n=1}^{\\infty}(-1)^n\\frac{1}{\\sqrt n}',
      steps: [
        { label: 'Term test', detail: 'The magnitudes tend to zero, so the term test is inconclusive and we continue.', math: '\\frac1{\\sqrt n}\\to0' },
        { label: 'Magnitudes', detail: 'The absolute series is a p-series with p = 1/2, and p ≤ 1 means divergence. So the series is not absolutely convergent.', math: '\\sum\\frac1{n^{1/2}},\\quad p=\\tfrac12\\le1' },
        { label: 'Alternating test', detail: '1/√n is decreasing for every n ≥ 1 and tends to zero, so both hypotheses hold and the alternating series converges.' },
        { label: 'Conclude', detail: 'Converges but not absolutely — that is exactly the definition of conditional convergence.' },
      ],
      answer: '\\text{conditionally convergent}',
    },
    pitfalls: [
      { trap: 'Applying the alternating series test and writing “absolutely convergent”.', fix: 'The alternating test only ever proves convergence. Absolute convergence is a claim about ∑|a_n| and needs its own test.' },
      { trap: 'Skipping the “eventually decreasing” hypothesis.', fix: 'For a term like ln n / n, differentiate: (1−ln x)/x² is negative only for x > e, so the decrease starts at n = 3.' },
      { trap: 'Reaching for the ratio test on a series of rational terms, getting L = 1, and stopping.', fix: 'L = 1 is inconclusive by definition. Switch to limit comparison against the dominant power.' },
    ],
    selfCheck: 'Your written answer should contain two test names — one for the absolute series and one for the alternating series. If it contains only one, you have not answered the question that was asked.',
    timeTarget: '5–7 minutes',
  },
  {
    id: 'interval-of-convergence',
    title: 'Interval of convergence, endpoints included',
    topicId: 'power',
    bigIdea: 'The ratio test gives you an open interval and is deliberately silent at the two endpoints. Each endpoint is a separate numerical series with its own answer.',
    cues: [
      'A series in (x−a)^n and the words “interval of convergence”.',
      'Answer choices that differ only in whether brackets are square or round.',
    ],
    method: [
      { label: 'Read the centre straight off the series', detail: 'The centre is the a in (x−a)^n. Do not compute anything to find it — and watch the sign: (x+3)^n is centred at −3.' },
      { label: 'Apply the ratio test to get the radius', detail: 'Take the limit of the magnitude ratio and solve the resulting inequality for x. Polynomial and logarithmic factors such as n, n², or ln n never change the radius.', math: 'L=\\lim_{n\\to\\infty}\\left|\\frac{a_{n+1}}{a_n}\\right|,\\qquad |x-a|<R=\\frac1L' },
      { label: 'Write the open interval', detail: 'This is (a−R, a+R). It is the answer to “radius”, but only half the answer to “interval”.' },
      { label: 'Substitute the left endpoint', detail: 'Put x = a−R back into the original series. You now have a numerical series with no x in it. Classify it on its own terms.' },
      { label: 'Substitute the right endpoint separately', detail: 'Do the same at x = a+R. The two ends genuinely can differ: the classic pair is the alternating harmonic series at one end and the harmonic series at the other.' },
      { label: 'Assemble the brackets', detail: 'A convergent endpoint is included with a square bracket; a divergent one is excluded with a round bracket.' },
    ],
    example: {
      prompt: '\\sum_{n=1}^{\\infty}\\frac{(x+1)^n}{n^2 4^n}',
      steps: [
        { label: 'Centre', detail: 'The series is in (x+1)^n, so the centre is a = −1.' },
        { label: 'Radius', detail: 'The ratio limit is |x+1|/4, and the n² factor contributes a limit of 1. Requiring this to be under 1 gives R = 4.', math: '\\lim_{n\\to\\infty}\\left|\\frac{(x+1)^{n+1}n^24^n}{(n+1)^24^{n+1}(x+1)^n}\\right|=\\frac{|x+1|}{4}<1' },
        { label: 'Open interval', detail: 'Centre −1 with radius 4 gives the open interval (−5, 3).' },
        { label: 'Right endpoint x = 3', detail: 'The series becomes ∑4^n/(n²4^n) = ∑1/n², a p-series with p = 2 > 1, which converges. Include 3.' },
        { label: 'Left endpoint x = −5', detail: 'The series becomes ∑(−4)^n/(n²4^n) = ∑(−1)^n/n², which converges absolutely. Include −5.' },
      ],
      answer: '[-5,3]',
    },
    pitfalls: [
      { trap: 'Reporting the open interval because the ratio test is finished.', fix: 'The ratio test is inconclusive exactly at |x−a| = R. Finishing it is the start of the endpoint work, not the end of the problem.' },
      { trap: 'Assuming the endpoints behave the same way because the interval looks symmetric.', fix: 'Substitute both. A 1/n coefficient makes one end the harmonic series and the other the alternating harmonic series.' },
      { trap: 'Losing the sign of the centre with (x+a)^n.', fix: 'Rewrite it as (x−(−a))^n before reading off the centre.' },
    ],
    selfCheck: 'Your work should show two substitutions, x = a−R and x = a+R, each followed by a named test. Two brackets, two arguments.',
    timeTarget: '6–8 minutes',
  },
  {
    id: 'integration-by-parts',
    title: 'Integration by parts, including definite bounds',
    topicId: 'techniques',
    bigIdea: 'Parts trades one integral for another. It is worth doing only when differentiating your choice of u makes the remaining integral simpler.',
    cues: [
      'A product of two unrelated families: polynomial × exponential, polynomial × trigonometric, or anything × logarithm.',
      'No inner-derivative structure, so substitution has nothing to grab.',
    ],
    method: [
      { label: 'Choose u by LIATE', detail: 'Logarithmic, Inverse trig, Algebraic, Trigonometric, Exponential — the earlier category becomes u. The test that matters: does du simplify the integrand?' },
      { label: 'Write all four pieces before integrating', detail: 'List u, du, dv, v explicitly. Most sign errors come from doing this in your head.', math: '\\int u\\,dv=uv-\\int v\\,du' },
      { label: 'Apply the bounds to both parts for a definite integral', detail: 'The boundary term is evaluated too — this is the step most often skipped.', math: '\\int_a^b u\\,dv=\\Big[uv\\Big]_a^b-\\int_a^b v\\,du' },
      { label: 'Repeat or solve algebraically if the integral returns', detail: 'Polynomial × exponential needs one round per degree. For eˣ sin x, two rounds reproduce the original integral I, and you solve 2I = … instead of continuing.' },
    ],
    example: {
      prompt: '\\int_1^{e}\\ln x\\,dx',
      steps: [
        { label: 'Choose', detail: 'There is no obvious dv other than dx, and ln x is the L in LIATE.', math: 'u=\\ln x,\\quad du=\\frac{dx}{x},\\quad dv=dx,\\quad v=x' },
        { label: 'Apply the formula', detail: 'The remaining integral collapses because x·(1/x) = 1.', math: '\\int_1^e\\ln x\\,dx=\\Big[x\\ln x\\Big]_1^e-\\int_1^e dx' },
        { label: 'Evaluate the boundary term', detail: 'At x = e this is e·1 = e; at x = 1 it is 1·0 = 0.', math: '\\Big[x\\ln x\\Big]_1^e=e-0=e' },
        { label: 'Subtract the remaining integral', detail: 'The second piece is e − 1.', math: 'e-(e-1)=1' },
      ],
      answer: '1',
    },
    pitfalls: [
      { trap: 'Dropping the minus sign in uv − ∫v du.', fix: 'Write the formula out on the page before substituting anything into it.' },
      { trap: 'Evaluating the bounds on the integral but not on the uv term.', fix: 'The bracket [uv]_a^b is part of the answer. Both pieces carry the bounds.' },
      { trap: 'Choosing u = eˣ against a polynomial.', fix: 'Differentiating eˣ changes nothing. Differentiate the polynomial so its degree drops each round.' },
    ],
    selfCheck: 'Differentiate your antiderivative. It must reproduce the integrand exactly — this catches both sign errors and lost coefficients in about fifteen seconds.',
    timeTarget: '4–6 minutes',
  },
  {
    id: 'linear-first-order-de',
    title: 'First-order linear equations by integrating factor',
    topicId: 'de',
    bigIdea: 'Multiplying by μ = e^(∫P) is engineered to make the left side an exact product derivative, so the equation can be integrated in one step.',
    cues: [
      'y′ and y appear separately and both to the first power, with no y² or yy′.',
      'It cannot be separated because the x-part and y-part will not factor.',
    ],
    method: [
      { label: 'Force the standard form', detail: 'The coefficient of y′ must be exactly 1 before you compute anything. Divide through first.', math: 'y\'+P(x)y=Q(x)' },
      { label: 'Build the integrating factor from P, never from Q', detail: 'This is the single most common error in the whole topic.', math: '\\mu(x)=e^{\\int P(x)\\,dx}' },
      { label: 'Multiply every term by μ', detail: 'The left side is then exactly the derivative of the product μy — that is the entire point of the construction.', math: '(\\mu y)\'=\\mu Q' },
      { label: 'Integrate both sides once', detail: 'Add a single constant C on the right.', math: '\\mu y=\\int \\mu Q\\,dx+C' },
      { label: 'Divide by μ, then apply the initial condition', detail: 'Solve for y explicitly before substituting the initial data, so C sits where it belongs.' },
    ],
    example: {
      prompt: 'y\'+\\frac{1}{x}y=x,\\qquad y(1)=0,\\ x>0',
      steps: [
        { label: 'Standard form', detail: 'Already standard, with P = 1/x and Q = x.' },
        { label: 'Integrating factor', detail: 'Integrate P and exponentiate. For x > 0 the absolute value is unnecessary.', math: '\\mu=e^{\\int\\frac{dx}{x}}=e^{\\ln x}=x' },
        { label: 'Multiply through', detail: 'The left side collapses into a single product derivative.', math: '(xy)\'=x\\cdot x=x^2' },
        { label: 'Integrate', detail: 'One integration, one constant.', math: 'xy=\\frac{x^3}{3}+C' },
        { label: 'Apply y(1) = 0', detail: 'Substituting x = 1 gives 0 = 1/3 + C, so C = −1/3.' },
        { label: 'Solve for y', detail: 'Divide by μ = x.', math: 'y=\\frac{x^3}{3x}-\\frac{1}{3x}=\\frac{x^3-1}{3x}' },
      ],
      answer: 'y=\\frac{x^3-1}{3x}',
    },
    pitfalls: [
      { trap: 'Using e^(∫Q dx) as the integrating factor.', fix: 'μ comes from the coefficient of y on the left, never from the forcing term on the right.' },
      { trap: 'Multiplying only the y term by μ.', fix: 'Every term, including Q, gets multiplied. Otherwise the equation is no longer the same equation.' },
      { trap: 'Forgetting to divide by μ at the end.', fix: 'You solved for μy, not y. The last algebraic step is a division.' },
    ],
    selfCheck: 'Substitute your y back into the original equation. Both y′ and y are cheap to compute, and the check is decisive.',
    timeTarget: '6–8 minutes',
  },
  {
    id: 'expectation-variance',
    title: 'Expectation and variance from a density',
    topicId: 'probability',
    bigIdea: 'Every question about a continuous random variable is an integral against the density. Choose the weight — 1, x, or x² — that matches what is being asked.',
    cues: [
      'A density f(x) given on an interval, with E[X], Var(X), or E[g(X)] requested.',
      'A constant c to be determined before anything else can be computed.',
    ],
    method: [
      { label: 'Confirm or force normalisation', detail: 'The total integral over the support must be 1. If the density contains an unknown constant, this equation is what determines it.', math: '\\int_{-\\infty}^{\\infty}f(x)\\,dx=1' },
      { label: 'Compute E[X] with weight x', detail: 'Integrate over the support only — the density is zero elsewhere.', math: 'E[X]=\\int x f(x)\\,dx' },
      { label: 'Compute E[X²] as its own integral', detail: 'This is a second, separate integral. It is not E[X] squared and it is not obtainable from E[X].', math: 'E[X^2]=\\int x^2 f(x)\\,dx' },
      { label: 'Combine for the variance', detail: 'Square the mean, then subtract.', math: '\\operatorname{Var}(X)=E[X^2]-(E[X])^2' },
      { label: 'For any other g, keep the same pattern', detail: 'E[g(X)] = ∫g(x)f(x)dx. In particular E[1/X] is not 1/E[X].' },
    ],
    example: {
      prompt: 'f(x)=3x^2,\\ 0\\le x\\le1.\\quad\\text{Find }E[X]\\text{ and }\\operatorname{Var}(X).',
      steps: [
        { label: 'Check normalisation', detail: 'The density integrates to 1, so no constant needs solving for.', math: '\\int_0^13x^2dx=\\Big[x^3\\Big]_0^1=1' },
        { label: 'Expectation', detail: 'Weight by x and integrate.', math: 'E[X]=\\int_0^1x\\cdot3x^2dx=\\int_0^13x^3dx=\\frac34' },
        { label: 'Second moment', detail: 'Weight by x² and integrate again.', math: 'E[X^2]=\\int_0^13x^4dx=\\frac35' },
        { label: 'Variance', detail: 'Subtract the square of the mean, not the mean itself.', math: '\\operatorname{Var}(X)=\\frac35-\\left(\\frac34\\right)^2=\\frac{48-45}{80}=\\frac{3}{80}' },
      ],
      answer: 'E[X]=\\frac34,\\quad \\operatorname{Var}(X)=\\frac{3}{80}',
    },
    pitfalls: [
      { trap: 'Computing E[X²] − E[X] instead of E[X²] − (E[X])².', fix: 'The units alone rule it out: variance is a squared quantity, so both terms must be second-order.' },
      { trap: 'Treating a density value as a probability.', fix: 'f(x) can exceed 1. Only integrals of f are probabilities, and P(X = a) = 0 for any single point.' },
      { trap: 'Integrating over all of ℝ when the support is an interval.', fix: 'Set the bounds to the support. Outside it the density is zero and contributes nothing.' },
    ],
    selfCheck: 'Variance can never be negative, and the mean must land inside the support. Either violation means an arithmetic error upstream.',
    timeTarget: '5–7 minutes',
  },
  {
    id: 'limit-comparison',
    title: 'Convergence by limit comparison',
    topicId: 'sequences',
    bigIdea: 'A series of positive terms behaves like the ratio of its dominant powers. Limit comparison makes that intuition into a proof.',
    cues: [
      'Positive terms built from polynomials, roots, or a polynomial-over-polynomial shape.',
      'Direct comparison would need an inequality that points the wrong way.',
    ],
    method: [
      { label: 'Find the dominant power upstairs and downstairs', detail: 'Ignore every constant and lower-order term. This gives the benchmark you will compare against.', math: 'a_n\\approx\\frac{n^{p}}{n^{q}}=\\frac1{n^{q-p}}' },
      { label: 'Choose b_n as that benchmark', detail: 'It should be a p-series or a geometric series — something whose behaviour you already know without argument.' },
      { label: 'Compute the ratio limit', detail: 'The test requires a limit that is finite and strictly positive; then the two series share a fate.', math: '\\lim_{n\\to\\infty}\\frac{a_n}{b_n}=L\\in(0,\\infty)' },
      { label: 'State the benchmark’s behaviour and conclude', detail: 'Name why b_n converges or diverges — “p-series with p = 3/2 > 1” — and transfer that conclusion.' },
    ],
    example: {
      prompt: '\\sum_{n=1}^{\\infty}\\frac{2n+5}{n^{5/2}+7}',
      steps: [
        { label: 'Dominant powers', detail: 'The numerator is order n and the denominator order n^(5/2).' },
        { label: 'Benchmark', detail: 'Their ratio suggests comparing against a p-series with p = 3/2.', math: 'b_n=\\frac{n}{n^{5/2}}=\\frac1{n^{3/2}}' },
        { label: 'Ratio limit', detail: 'Divide numerator and denominator by their dominant powers; the limit is finite and positive.', math: '\\lim_{n\\to\\infty}\\frac{(2n+5)n^{3/2}}{n^{5/2}+7}=2' },
        { label: 'Conclude', detail: 'p = 3/2 > 1, so the benchmark converges, and limit comparison transfers that to the original series.' },
      ],
      answer: '\\text{converges}',
    },
    pitfalls: [
      { trap: 'Comparing against 1/n because the denominator has two terms.', fix: 'Count degrees, not terms. The benchmark exponent is (denominator degree) − (numerator degree).' },
      { trap: 'Using direct comparison with the inequality pointing the wrong way.', fix: 'Direct comparison proves convergence only from above and divergence only from below. Limit comparison avoids the issue entirely.' },
      { trap: 'Applying it to a series with alternating signs.', fix: 'Comparison tests need positive terms. Apply them to the magnitudes, then handle the signs separately.' },
    ],
    selfCheck: 'Your written argument must contain the benchmark, the value of the ratio limit, and the reason the benchmark converges or diverges. Three items, or it is not a complete justification.',
    timeTarget: '3–5 minutes',
  },
  {
    id: 'taylor-derivative-extraction',
    title: 'High derivatives from Taylor coefficients',
    topicId: 'taylor',
    bigIdea: 'Coefficients and derivatives are the same information in two scalings, linked by n!. Building a series is far cheaper than differentiating six times.',
    cues: [
      'A request for f⁽ⁿ⁾(0) with n large — typically 5 or more.',
      'A function that is a standard series with something substituted in or multiplied on.',
    ],
    method: [
      { label: 'Recognise the base series', detail: 'Strip the function back to eᵘ, sin u, cos u, ln(1+u), or 1/(1−u).' },
      { label: 'Substitute, then multiply', detail: 'Substituting u = x² doubles every exponent; multiplying by x^m shifts every exponent up by m. Do both to the exponents, not just to the coefficients.' },
      { label: 'Isolate the coefficient of the power you need', detail: 'Find which term in the series lands on x^n and read its coefficient c_n.' },
      { label: 'Convert coefficient to derivative', detail: 'This factorial is the whole point of the question, and it is where the marks are.', math: 'f^{(n)}(0)=n!\\,c_n' },
      { label: 'Note the zero coefficients', detail: 'If no term lands on x^n, then c_n = 0 and the derivative is 0 — a complete and correct answer.' },
    ],
    example: {
      prompt: 'f(x)=x\\sin(x^2).\\quad\\text{Find }f^{(7)}(0).',
      steps: [
        { label: 'Base series', detail: 'Start from the sine expansion in a dummy variable u.', math: '\\sin u=u-\\frac{u^3}{6}+O(u^5)' },
        { label: 'Substitute u = x²', detail: 'Every exponent triples or doubles accordingly — the cubic term becomes degree six.', math: '\\sin(x^2)=x^2-\\frac{x^6}{6}+O(x^{10})' },
        { label: 'Multiply by x', detail: 'Each exponent shifts up by one.', math: 'x\\sin(x^2)=x^3-\\frac{x^7}{6}+O(x^{11})' },
        { label: 'Read the coefficient', detail: 'The x⁷ term has coefficient −1/6.' },
        { label: 'Multiply by 7!', detail: 'Convert the coefficient into the derivative.', math: 'f^{(7)}(0)=7!\\left(-\\frac16\\right)=-\\frac{5040}{6}=-840' },
      ],
      answer: '-840',
    },
    pitfalls: [
      { trap: 'Reporting the coefficient instead of the derivative.', fix: 'The question asks for f⁽ⁿ⁾(0). Multiplying by n! is the final line, not an optional flourish.' },
      { trap: 'Substituting into the coefficients but not the exponents.', fix: 'u = x² sends uᵏ to x^(2k). Rewrite each term completely before collecting.' },
      { trap: 'Actually differentiating six or seven times.', fix: 'It is correct but it will not finish inside the time budget, and every product rule is a chance to slip.' },
    ],
    selfCheck: 'Check the parity: an odd function has only odd-degree terms, so all its even derivatives at 0 vanish, and vice versa. If your answer contradicts that, recheck the expansion.',
    timeTarget: '4–6 minutes',
  },
  {
    id: 'partial-fractions',
    title: 'Partial fractions',
    topicId: 'techniques',
    bigIdea: 'Any proper rational function is a sum of pieces you already know how to integrate. The work is algebra; the integration is then immediate.',
    cues: [
      'A rational integrand whose denominator factors.',
      'A denominator that is quadratic or higher with no inner-derivative structure in the numerator.',
    ],
    method: [
      { label: 'Check the degrees first', detail: 'If the numerator degree is not strictly smaller, do polynomial long division and handle the quotient separately.' },
      { label: 'Factor the denominator completely', detail: 'Distinct linear factors, repeated linear factors, and irreducible quadratics each take a different template.', math: '\\frac{A}{x-r},\\qquad \\frac{A}{x-r}+\\frac{B}{(x-r)^2},\\qquad \\frac{Ax+B}{x^2+bx+c}' },
      { label: 'Clear denominators and solve', detail: 'Substituting each root kills all but one unknown, which is much faster than expanding and matching coefficients.' },
      { label: 'Integrate termwise, keeping absolute values', detail: 'A linear factor gives a logarithm; an irreducible quadratic gives a logarithm plus an arctangent.', math: '\\int\\frac{dx}{x-r}=\\ln|x-r|+C' },
    ],
    example: {
      prompt: '\\int\\frac{5x-4}{x^2-x-2}\\,dx',
      steps: [
        { label: 'Degrees', detail: 'Numerator degree 1 < denominator degree 2, so no division is needed.' },
        { label: 'Factor', detail: 'The denominator factors into distinct linear factors.', math: 'x^2-x-2=(x-2)(x+1)' },
        { label: 'Set up the decomposition', detail: 'One unknown per distinct linear factor.', math: '5x-4=A(x+1)+B(x-2)' },
        { label: 'Substitute the roots', detail: 'x = 2 gives 6 = 3A so A = 2; x = −1 gives −9 = −3B so B = 3.' },
        { label: 'Integrate each piece', detail: 'Both pieces are logarithms, and both keep their absolute values.', math: '\\int\\left(\\frac{2}{x-2}+\\frac{3}{x+1}\\right)dx' },
      ],
      answer: '2\\ln|x-2|+3\\ln|x+1|+C',
    },
    pitfalls: [
      { trap: 'Omitting the absolute values inside the logarithms.', fix: '∫dx/x = ln|x| + C. Without the bars the antiderivative is only valid on one side of the singularity.' },
      { trap: 'Decomposing an improper fraction.', fix: 'Divide first. A decomposition of an improper fraction has no solution and you will get a contradictory system.' },
      { trap: 'Using A/(x−r) twice for a repeated factor.', fix: 'A squared factor needs both A/(x−r) and B/(x−r)², or the system is underdetermined.' },
    ],
    selfCheck: 'Recombine your partial fractions over the common denominator. It must reproduce the original numerator exactly.',
    timeTarget: '5–7 minutes',
  },
  {
    id: 'volume-of-revolution',
    title: 'Volumes of revolution: disks, washers, and shells',
    topicId: 'applications',
    bigIdea: 'Radii are distances to the axis, not coordinate values. Once you draw the slice and measure the distance, the formula writes itself.',
    cues: [
      'A region described by curves, revolved about a named line.',
      'An axis that is shifted — y = 3 or x = −1 rather than an actual coordinate axis.',
    ],
    method: [
      { label: 'Sketch the region and mark the axis', detail: 'Ten seconds of drawing prevents the error that costs the whole question.' },
      { label: 'Choose the slice direction', detail: 'Slices perpendicular to the axis give disks or washers; slices parallel give shells. Pick whichever needs only one integral.' },
      { label: 'Measure radii as distances to the axis', detail: 'For an axis y = k, the radius of the curve y = f(x) is |k − f(x)| — not f(x).', math: 'R(x)=|k-f_{\\text{outer}}(x)|,\\qquad r(x)=|k-f_{\\text{inner}}(x)|' },
      { label: 'Square before subtracting', detail: 'The washer area is the difference of two disk areas, which is not the area of a disk of the difference.', math: 'V=\\pi\\int_a^b\\left(R(x)^2-r(x)^2\\right)dx' },
      { label: 'Expand carefully and integrate', detail: 'The cross term in (k − f)² is the one that gets dropped. Write the expansion out.' },
    ],
    example: {
      prompt: '\\text{Revolve the region between }y=x\\text{ and }y=x^2\\text{ on }[0,1]\\text{ about the }x\\text{-axis}.',
      steps: [
        { label: 'Which curve is outer', detail: 'On [0,1] we have x ≥ x², so y = x is farther from the axis.' },
        { label: 'Radii', detail: 'The axis is y = 0, so distances are the y-values themselves.', math: 'R(x)=x,\\qquad r(x)=x^2' },
        { label: 'Set up the washer integral', detail: 'Square each radius before subtracting.', math: 'V=\\pi\\int_0^1\\left(x^2-x^4\\right)dx' },
        { label: 'Evaluate', detail: 'Antidifferentiate and apply the bounds.', math: 'V=\\pi\\left[\\frac{x^3}{3}-\\frac{x^5}{5}\\right]_0^1=\\pi\\left(\\frac13-\\frac15\\right)' },
      ],
      answer: '\\frac{2\\pi}{15}',
    },
    pitfalls: [
      { trap: 'Using f(x) as the radius when the axis is y = k.', fix: 'The radius is the distance k − f(x). Substitute a specific x and check the number against your sketch.' },
      { trap: 'Computing π∫(R − r)² dx.', fix: 'Washer area is πR² − πr². Subtract the squares, do not square the difference.' },
      { trap: 'Dropping the leading π, or double-counting the 2π in the shell method.', fix: 'Disks and washers carry π; shells carry 2π. Write the constant down before you integrate.' },
    ],
    selfCheck: 'Estimate the volume from your sketch as a cylinder or cone of roughly the right size. Your exact answer should land in the same ballpark.',
    timeTarget: '6–8 minutes',
  },
  {
    id: 'orders-of-growth',
    title: 'Limits by orders of growth',
    topicId: 'growth',
    bigIdea: 'One hierarchy settles a whole class of limits. Divide by the dominant term and everything else becomes a vanishing ratio.',
    cues: [
      'A limit at infinity mixing logarithms, powers, exponentials, and factorials.',
      'Very large exponents chosen to look intimidating — n^(100) against 2^n.',
    ],
    method: [
      { label: 'Rank the terms by the hierarchy', detail: 'Every step in this chain is eventually decisive, no matter how large the constants and exponents look.', math: '\\ln n\\ll n^p\\ll a^n\\ll n!\\ll n^n\\qquad(p>0,\\ a>1)' },
      { label: 'Identify the single dominant term', detail: 'Look at numerator and denominator together and pick the largest term appearing anywhere.' },
      { label: 'Divide numerator and denominator by it', detail: 'Every term that was strictly smaller becomes a ratio tending to zero.' },
      { label: 'Read off the limit from what remains', detail: 'Usually the ratio of the two dominant coefficients — often just 1.' },
    ],
    example: {
      prompt: '\\lim_{n\\to\\infty}\\frac{n!+3^n}{n!-n^{10}}',
      steps: [
        { label: 'Rank', detail: 'n! dominates both 3^n and n^(10), so it is the largest term present.' },
        { label: 'Divide through by n!', detail: 'Rewrite every term as a ratio against the dominant one.', math: '\\frac{1+3^n/n!}{1-n^{10}/n!}' },
        { label: 'Send the small ratios to zero', detail: 'Both 3^n/n! and n^(10)/n! tend to 0 by the hierarchy.' },
        { label: 'Conclude', detail: 'The expression tends to 1/1.' },
      ],
      answer: '1',
    },
    pitfalls: [
      { trap: 'Believing a large polynomial exponent eventually beats an exponential.', fix: 'It never does. n^(1000)/1.001^n still tends to zero; the exponent only delays the crossover.' },
      { trap: 'Comparing coefficients instead of growth classes.', fix: 'A coefficient of 10⁶ on a logarithm loses to any positive power of n.' },
      { trap: 'Applying the hierarchy at x → 0.', fix: 'Near zero the ordering reverses — higher powers are smaller. Use Taylor expansion there instead.' },
    ],
    selfCheck: 'Substitute a moderately large value such as n = 20 into the original expression. Your limit should already be visible in that number.',
    timeTarget: '2–4 minutes',
  },
  {
    id: 'parameter-systems',
    title: 'Classifying a linear system with a parameter',
    topicId: 'linear',
    bigIdea: 'Row reduce with the parameter carried along symbolically. The last row tells you which of the three possible outcomes you are in.',
    cues: [
      'A system with a letter — k, a, λ — in a coefficient or on the right-hand side.',
      'The words “classify”, “for which values”, or “determine the number of solutions”.',
    ],
    method: [
      { label: 'Row reduce treating the parameter as a symbol', detail: 'Never divide by an expression that could be zero without splitting into cases — that division is where the special value gets lost.' },
      { label: 'Read the bottom row', detail: 'Three outcomes, and only three.', math: '0=0\\ \\Rightarrow\\ \\text{infinitely many},\\quad 0=c\\ne0\\ \\Rightarrow\\ \\text{none},\\quad \\text{pivot everywhere}\\ \\Rightarrow\\ \\text{unique}' },
      { label: 'Solve for the special parameter values', detail: 'Set the expression that can vanish equal to zero. Those values are the boundary cases the question is about.' },
      { label: 'Describe each case in words', detail: 'A free variable means a line or plane of solutions, not a single point. Say so explicitly.' },
    ],
    example: {
      prompt: 'x+2y=3,\\qquad 3x+6y=k',
      steps: [
        { label: 'Eliminate', detail: 'Subtract three times the first equation from the second.', math: 'R_2-3R_1:\\quad 0=k-9' },
        { label: 'Case k = 9', detail: 'The bottom row is 0 = 0. The second equation carries no new information, y is free, and the solution set is the whole line x = 3 − 2y.' },
        { label: 'Case k ≠ 9', detail: 'The bottom row reads 0 = nonzero, which is a contradiction, so there is no solution.' },
        { label: 'Note what never happens', detail: 'The two rows are proportional on the left for every k, so a unique solution is impossible here.' },
      ],
      answer: 'k=9:\\ \\text{infinitely many};\\quad k\\ne9:\\ \\text{no solution}',
    },
    pitfalls: [
      { trap: 'Calling the k = 9 case a unique solution.', fix: 'A vanished row leaves a free variable. Count pivots against unknowns: fewer pivots means infinitely many solutions.' },
      { trap: 'Dividing by the parameter during elimination.', fix: 'That silently assumes it is nonzero and deletes the case the question is testing. Split into cases instead.' },
      { trap: 'Answering with a value of k and nothing else.', fix: 'The question asks for a classification of the solution set. Describe all cases.' },
    ],
    selfCheck: 'Substitute your special value back into the original system and look at it. Two proportional equations should be visibly the same line.',
    timeTarget: '3–5 minutes',
  },
  {
    id: 'geometric-representation',
    title: 'Power series from the geometric series',
    topicId: 'power',
    bigIdea: 'One series generates most of the others. Force your function into the shape a/(1−r), and the expansion and the radius both follow.',
    cues: [
      '“Find a power series representation” with a simple rational function.',
      'A denominator of the form 1 ± something, or one that can be factored into that shape.',
    ],
    method: [
      { label: 'Recall the source series and its condition', detail: 'The condition is part of the answer, not an afterthought.', math: '\\frac1{1-r}=\\sum_{n=0}^{\\infty}r^n,\\qquad |r|<1' },
      { label: 'Force the denominator to start with 1', detail: 'Factor out whatever constant is needed so the leading term is exactly 1.' },
      { label: 'Identify r, including its sign', detail: 'For 1/(1+u) the ratio is r = −u, which is what produces the alternating signs.' },
      { label: 'Substitute into the exponents, not just the coefficients', detail: 'r = −x² sends r^n to (−1)^n x^(2n): only even powers survive.' },
      { label: 'Translate |r| < 1 into a radius in x', detail: 'Solve the inequality for x. The substitution changes the radius.' },
      { label: 'Differentiate or integrate termwise if asked', detail: 'Both are legal inside the radius of convergence and generate the arctangent and logarithm series.' },
    ],
    example: {
      prompt: '\\text{Find a power series for }\\frac1{2+x}\\text{ and its radius.}',
      steps: [
        { label: 'Force the leading 1', detail: 'Factor 2 out of the denominator.', math: '\\frac1{2+x}=\\frac12\\cdot\\frac1{1+\\frac{x}{2}}' },
        { label: 'Identify r', detail: 'Matching against 1/(1−r) gives r = −x/2.' },
        { label: 'Expand', detail: 'Substitute r into the geometric series and keep the constant 1/2 outside.', math: '\\frac12\\sum_{n=0}^{\\infty}\\left(-\\frac{x}{2}\\right)^n=\\sum_{n=0}^{\\infty}\\frac{(-1)^nx^n}{2^{n+1}}' },
        { label: 'Radius', detail: 'The condition |−x/2| < 1 becomes |x| < 2.' },
      ],
      answer: '\\sum_{n=0}^{\\infty}\\frac{(-1)^nx^n}{2^{n+1}},\\qquad R=2',
    },
    pitfalls: [
      { trap: 'Writing every integer power after substituting r = −x².', fix: 'r^n becomes x^(2n). Only even powers appear, and the odd coefficients are zero.' },
      { trap: 'Giving the series without the interval on which it is valid.', fix: 'The equality is false outside the radius. State |x| < R as part of the answer.' },
      { trap: 'Forgetting the constant factored out of the denominator.', fix: 'Factoring out 2 leaves a 1/2 multiplying the whole series, which is what makes the denominators 2^(n+1).' },
    ],
    selfCheck: 'Evaluate both sides at a small value such as x = 0.1. The first three terms of your series should already be close to the function value.',
    timeTarget: '4–6 minutes',
  },
  {
    id: 'separable-de',
    title: 'Separable equations and lost equilibria',
    topicId: 'de',
    bigIdea: 'Separation converts one differential equation into two ordinary integrals — but dividing by a factor of y quietly deletes the constant solutions.',
    cues: [
      'The right side factors as a function of x times a function of y.',
      'An autonomous equation y′ = g(y), which is the special case with the x-factor equal to 1.',
    ],
    method: [
      { label: 'Verify the equation actually factors', detail: 'y′ = x + y does not separate; y′ = xy does. Try the factorisation before committing to the method.', math: '\\frac{dy}{dx}=g(x)h(y)' },
      { label: 'Record the equilibria before dividing', detail: 'Every root of h(y) = 0 is a constant solution. Dividing by h(y) is about to remove them, so write them down now.' },
      { label: 'Separate and integrate once, with one constant', detail: 'A constant on each side is redundant — combine them into a single C on the right.', math: '\\int\\frac{dy}{h(y)}=\\int g(x)\\,dx+C' },
      { label: 'Apply the initial condition before simplifying', detail: 'Substituting early keeps the algebra small, especially when an exponential is about to absorb the constant.' },
      { label: 'Solve for y explicitly if the question asks for y(x)', detail: 'An implicit relation is not a solution when the prompt says “find y”.' },
    ],
    example: {
      prompt: 'y\'=y^2\\cos x,\\qquad y(0)=1',
      steps: [
        { label: 'Factor check', detail: 'The right side is g(x)h(y) with g = cos x and h = y², so the equation separates.' },
        { label: 'Equilibria', detail: 'h(y) = y² = 0 gives the constant solution y ≡ 0. It does not satisfy y(0) = 1, so it is not our solution here — but it would be part of a complete answer to “find all solutions”.' },
        { label: 'Separate and integrate', detail: 'Both integrals are elementary.', math: '\\int\\frac{dy}{y^2}=\\int\\cos x\\,dx\\ \\Rightarrow\\ -\\frac1y=\\sin x+C' },
        { label: 'Apply y(0) = 1', detail: 'At x = 0 this gives −1 = 0 + C, so C = −1.' },
        { label: 'Solve for y', detail: 'Rearrange to make y the subject.', math: '-\\frac1y=\\sin x-1\\ \\Rightarrow\\ y=\\frac1{1-\\sin x}' },
      ],
      answer: 'y=\\frac1{1-\\sin x}',
    },
    pitfalls: [
      { trap: 'Dividing by h(y) and losing the equilibrium solutions.', fix: 'List the roots of h(y) = 0 before you divide, and check at the end whether the question wanted all solutions.' },
      { trap: 'Adding a constant to both sides.', fix: 'One constant, on the right. Two constants are not more general, only harder to solve for.' },
      { trap: 'Leaving the answer implicit when an explicit y was requested.', fix: 'Exponentiate or invert as needed and state y = … .' },
    ],
    selfCheck: 'Differentiate your y and substitute into the original equation, then check the initial condition separately. Both must hold.',
    timeTarget: '5–7 minutes',
  },
  {
    id: 'trig-powers',
    title: 'Integrating powers of sine and cosine',
    topicId: 'techniques',
    bigIdea: 'An odd power hands you the substitution for free. Only when both powers are even do you need the half-angle identities.',
    cues: [
      'Products of sines and cosines raised to integer powers.',
      'A single even power such as sin²x, which has no elementary substitution.',
    ],
    method: [
      { label: 'Look for an odd power first', detail: 'Peel off one factor from the odd power to serve as du, and convert everything remaining using the Pythagorean identity.', math: '\\sin^2x+\\cos^2x=1' },
      { label: 'Odd sine: save one sine, substitute u = cos x', detail: 'Remember du = −sin x dx, so a minus sign comes along.', math: '\\int\\sin^{2k+1}x\\cos^nx\\,dx,\\quad u=\\cos x' },
      { label: 'Odd cosine: mirror it', detail: 'Save one cosine and substitute u = sin x, with du = cos x dx and no minus sign.' },
      { label: 'Both even: use half-angle identities', detail: 'These lower the power at the cost of doubling the angle; repeat if a fourth power remains.', math: '\\sin^2x=\\frac{1-\\cos2x}{2},\\qquad \\cos^2x=\\frac{1+\\cos2x}{2}' },
      { label: 'Integrate and undo the substitution', detail: 'Watch the chain-rule constant: ∫cos 2x dx = sin(2x)/2, not sin(2x).' },
    ],
    example: {
      prompt: '\\int\\cos^2x\\,dx',
      steps: [
        { label: 'No odd power', detail: 'The only power is even, so substitution has nothing to grab and we go to the half-angle identity.' },
        { label: 'Apply the identity', detail: 'Rewrite the integrand as a constant plus a single cosine.', math: '\\cos^2x=\\frac{1+\\cos2x}{2}' },
        { label: 'Integrate termwise', detail: 'The 1/2 integrates to x/2; the cosine picks up an extra 1/2 from the chain rule.', math: '\\int\\frac{1+\\cos2x}{2}dx=\\frac{x}{2}+\\frac{\\sin2x}{4}' },
      ],
      answer: '\\frac{x}{2}+\\frac{\\sin2x}{4}+C',
    },
    pitfalls: [
      { trap: 'Writing ∫sin²x dx as sin³x/3.', fix: 'That is the power rule for a variable, not for a function. Differentiate sin³x/3 and you get sin²x·cos x, not sin²x.' },
      { trap: 'Dropping the minus sign from du = −sin x dx.', fix: 'Write du out explicitly every time before substituting.' },
      { trap: 'Forgetting the 1/2 from integrating cos 2x.', fix: 'Differentiate your answer. The chain rule will hand the factor straight back.' },
    ],
    selfCheck: 'Differentiate the result. For half-angle problems this instantly exposes a missing factor of 2 or 4.',
    timeTarget: '3–5 minutes',
  },
  {
    id: 'density-normalization',
    title: 'Normalising a density and computing a probability',
    topicId: 'probability',
    bigIdea: 'Total area under a density is exactly 1. That one equation determines any unknown constant, and every probability afterwards is an area.',
    cues: [
      'A density given with an unknown constant c.',
      'A two-part question: find c, then find a probability.',
    ],
    method: [
      { label: 'Identify the support', detail: 'The interval where the density is nonzero. Outside it the function is zero and contributes nothing to any integral.' },
      { label: 'Set the total integral to 1 and solve for c', detail: 'The constant comes out of the integral, so this is always a one-line equation.', math: 'c\\int_{\\text{support}}g(x)\\,dx=1' },
      { label: 'Sanity-check c', detail: 'It must be positive. It may be larger than 1 — a density is not a probability and its height is unconstrained.' },
      { label: 'Turn the event into an integral', detail: 'Intersect the event with the support and integrate over what remains.', math: 'P(a\\le X\\le b)=\\int_a^bf(x)\\,dx' },
      { label: 'Use the complement when it is easier', detail: 'P(X > a) = 1 − P(X ≤ a) often saves an improper integral.' },
    ],
    example: {
      prompt: 'f(x)=\\frac{c}{x^2},\\ x\\ge1.\\quad\\text{Find }c\\text{ and }P(X>2).',
      steps: [
        { label: 'Support', detail: 'The density lives on [1, ∞), so the normalising integral is improper at the top.' },
        { label: 'Normalise', detail: 'Evaluate the improper integral as a limit and set it equal to 1.', math: 'c\\int_1^{\\infty}x^{-2}dx=c\\Big[-x^{-1}\\Big]_1^{\\infty}=c=1' },
        { label: 'Solve', detail: 'The integral equals c, so c = 1.' },
        { label: 'Probability', detail: 'Integrate the now-known density over the event.', math: 'P(X>2)=\\int_2^{\\infty}x^{-2}dx=\\Big[-x^{-1}\\Big]_2^{\\infty}=\\frac12' },
      ],
      answer: 'c=1,\\qquad P(X>2)=\\frac12',
    },
    pitfalls: [
      { trap: 'Assuming c must be at most 1 because it looks like a probability.', fix: 'Only integrals of f are probabilities. On a short support the density height must be large to enclose area 1.' },
      { trap: 'Setting f(x) = 1 at some point instead of integrating.', fix: 'Normalisation is a statement about total area, not about any single value of f.' },
      { trap: 'Integrating over the whole line when the support is bounded.', fix: 'Clip the bounds to the support first, then integrate.' },
    ],
    selfCheck: 'Every probability you produce must lie in [0, 1], and P(X > a) must decrease as a increases. Either failure means the constant or the bounds are wrong.',
    timeTarget: '4–6 minutes',
  },
  {
    id: 'radians-arc-length',
    title: 'Radians, arc length, and sector area',
    topicId: 'geometry',
    bigIdea: 'The formulas s = rθ and A = ½r²θ are true only in radians. In degrees they are simply false.',
    cues: [
      'An angle given with a degree symbol alongside a radius.',
      'Anything asking for arc length, sector area, or angular speed.',
    ],
    method: [
      { label: 'Convert to radians first', detail: 'Multiply by π/180. Going the other way, radians to degrees, uses 180/π.', math: '\\theta_{\\text{rad}}=\\theta_{\\text{deg}}\\cdot\\frac{\\pi}{180}' },
      { label: 'Simplify the fraction before multiplying', detail: 'Cancel the common factor with 180 while the numbers are still small.' },
      { label: 'Apply the formula the question asks for', detail: 'Arc length is linear in θ; sector area is linear in θ but quadratic in r.', math: 's=r\\theta,\\qquad A=\\frac12r^2\\theta' },
      { label: 'Check the units of the answer', detail: 'Arc length is a length, so it scales with r. Area scales with r². If your answer does not, you used the wrong formula.' },
    ],
    example: {
      prompt: '\\theta=150^\\circ,\\ r=6.\\quad\\text{Find the arc length and the sector area.}',
      steps: [
        { label: 'Convert', detail: 'Multiply by π/180 and cancel the factor of 30.', math: '150\\cdot\\frac{\\pi}{180}=\\frac{5\\pi}{6}' },
        { label: 'Arc length', detail: 'Multiply the radius by the angle in radians.', math: 's=6\\cdot\\frac{5\\pi}{6}=5\\pi' },
        { label: 'Sector area', detail: 'Half the radius squared, times the angle.', math: 'A=\\frac12(36)\\left(\\frac{5\\pi}{6}\\right)=15\\pi' },
      ],
      answer: 's=5\\pi,\\qquad A=15\\pi',
    },
    pitfalls: [
      { trap: 'Substituting degrees straight into s = rθ.', fix: 'That gives an answer roughly 57 times too large. Convert first, every time.' },
      { trap: 'Multiplying by 180/π when converting degrees to radians.', fix: 'Degrees are the bigger number, so the conversion to radians must shrink it. Check that your answer got smaller.' },
      { trap: 'Reporting the angle when the question asked for arc length.', fix: 'The arc length carries a factor of r. If r ≠ 1, the two answers are different numbers.' },
    ],
    selfCheck: 'A full turn is 2π ≈ 6.28 radians. Your converted angle should be a sensible fraction of that — 150° is a bit under half a turn, so roughly 2.6.',
    timeTarget: '2–3 minutes',
  },
  {
    id: 'average-value',
    title: 'Average value of a function',
    topicId: 'applications',
    bigIdea: 'The average value is the height of the rectangle with the same width and the same area as the region under the curve.',
    cues: [
      'The words “average value”, “mean value of the function”, or “average rate over the interval”.',
      'A Mean Value Theorem for Integrals question asking for the c where f(c) equals the average.',
    ],
    method: [
      { label: 'Integrate over the interval', detail: 'This is the accumulated area, which is not yet the answer.', math: '\\int_a^bf(x)\\,dx' },
      { label: 'Divide by the length of the interval', detail: 'This is the step that gets skipped. The division converts area into height.', math: 'f_{\\text{avg}}=\\frac1{b-a}\\int_a^bf(x)\\,dx' },
      { label: 'If asked, solve f(c) = f_avg for c in (a,b)', detail: 'The Mean Value Theorem for Integrals guarantees such a c exists when f is continuous.' },
    ],
    example: {
      prompt: 'f(x)=\\frac1x\\text{ on }[1,e]',
      steps: [
        { label: 'Interval length', detail: 'The width is e − 1.' },
        { label: 'Integrate', detail: 'The antiderivative is the natural logarithm.', math: '\\int_1^e\\frac{dx}{x}=\\Big[\\ln x\\Big]_1^e=1' },
        { label: 'Divide', detail: 'Area divided by width gives the average height.', math: 'f_{\\text{avg}}=\\frac{1}{e-1}\\cdot1' },
      ],
      answer: '\\frac1{e-1}',
    },
    pitfalls: [
      { trap: 'Reporting the integral itself as the average.', fix: 'Ask whether your answer has the units of f or of f times x. The average must have the units of f.' },
      { trap: 'Averaging the endpoint values (f(a) + f(b))/2.', fix: 'That is the trapezoid estimate of the average, correct only for linear f.' },
      { trap: 'Dividing by b rather than by b − a.', fix: 'The width of [2, 5] is 3, not 5.' },
    ],
    selfCheck: 'The average value must lie between the minimum and maximum of f on the interval. If it does not, you skipped the division.',
    timeTarget: '2–4 minutes',
  },
]

export const conceptById = Object.fromEntries(examConcepts.map(c => [c.id, c])) as Record<string, ExamConcept>
