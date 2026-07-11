export type Formula={name:string;latex:string;condition?:string}
export type Explanation={id:string;title:string;body:string[];math?:string[];kind?:'definition'|'theorem'|'example'|'tip'}
export type TopicPractice={id:string;difficulty:'Core'|'Exam'|'Challenge';prompt:string;hint:string;answer:string;solution:string}
export type TopicContent={
  id:string;title:string;unit:string;priority:1|2|3|4|5;shortSummary:string;prerequisites:string[];learningGoals:string[];keyFormulas:Formula[];
  recognitionGuide:{cue:string;move:string}[];coreExplanations:Explanation[];workedExamples:{title:string;prompt:string;steps:{title:string;text?:string;math?:string}[];answer:string}[];
  commonMistakes:{title:string;body:string}[];practiceProblems:TopicPractice[];relatedOldExamProblems:{exam:string;problem:string;focus:string}[]
}

export const taylorContent:TopicContent={
  id:'taylor',title:'Taylor Series and Big-O',unit:'Series & approximation',priority:5,
  shortSummary:'Replace a smooth function near a point by a polynomial, keep precise control of the discarded terms, and use the first nonzero coefficient to answer limit, derivative, and local-behavior questions.',
  prerequisites:['Derivative rules through higher derivatives','Limits and algebraic simplification','Geometric series','Factorials and sigma notation'],
  learningGoals:['Build Taylor polynomials at an arbitrary center','Recall and adapt six standard Maclaurin series','Compose, multiply, and truncate series consistently','Evaluate indeterminate limits without repeated L’Hôpital steps','Read derivatives and local extrema from coefficients','Compare growth near zero and at infinity'],
  keyFormulas:[
    {name:'Degree-n Taylor polynomial',latex:'T_n(x)=\\sum_{k=0}^{n}\\frac{f^{(k)}(a)}{k!}(x-a)^k'},
    {name:'Taylor expansion with Big-O remainder',latex:'f(x)=f(a)+f\'(a)(x-a)+\\cdots+\\frac{f^{(n)}(a)}{n!}(x-a)^n+O((x-a)^{n+1})',condition:'as x → a'},
    {name:'Coefficient–derivative relation',latex:'f(x)=\\sum_{n=0}^{\\infty}c_n(x-a)^n\\quad\\Longrightarrow\\quad f^{(n)}(a)=n!c_n'},
    {name:'Big-O product rule',latex:'O(x^m)O(x^n)=O(x^{m+n})'},
    {name:'Big-O absorption',latex:'O(x^m)+O(x^n)=O(x^{\\min(m,n)})',condition:'as x → 0'},
  ],
  recognitionGuide:[
    {cue:'A limit gives 0/0 and contains exponentials, trig functions, or logarithms.',move:'Expand every factor only far enough to reveal the first surviving power.'},
    {cue:'The question asks for a high derivative at 0 but differentiating repeatedly looks awful.',move:'Find the matching Taylor coefficient and multiply by the factorial.'},
    {cue:'You must decide max, min, or neither at a critical point.',move:'Inspect the first nonzero term after the constant: even positive means min, even negative means max, odd means neither.'},
    {cue:'A familiar series contains x², −x, 3x, or another inner expression.',move:'Compose by substitution, then truncate by degree—not by number of written terms.'},
    {cue:'A product or quotient of smooth functions is needed near 0.',move:'Write short series, multiply or invert formally, and keep every contribution through the requested degree.'},
  ],
  coreExplanations:[
    {id:'polynomial',title:'Taylor polynomials match derivative data',kind:'definition',body:['The degree-n Taylor polynomial is the unique polynomial whose value and first n derivatives agree with the function at the center a. The coefficient of (x−a)^k is not f⁽ᵏ⁾(a); it is f⁽ᵏ⁾(a)/k!.'],math:['T_n^{(k)}(a)=f^{(k)}(a),\\qquad 0\\le k\\le n']},
    {id:'maclaurin',title:'The six Maclaurin series to know',body:['These are the raw materials for most MATH 1400 series calculations. Memorize the sign pattern, factorial pattern, and radius or endpoint condition—not just the first three terms.'],math:['e^x=1+x+\\frac{x^2}{2!}+\\frac{x^3}{3!}+\\cdots','\\sin x=x-\\frac{x^3}{3!}+\\frac{x^5}{5!}-\\cdots','\\cos x=1-\\frac{x^2}{2!}+\\frac{x^4}{4!}-\\cdots','\\ln(1+x)=x-\\frac{x^2}{2}+\\frac{x^3}{3}-\\frac{x^4}{4}+\\cdots,\\quad -1<x\\le1','\\frac1{1-x}=1+x+x^2+x^3+\\cdots,\\quad |x|<1','\\arctan x=x-\\frac{x^3}{3}+\\frac{x^5}{5}-\\cdots,\\quad |x|\\le1']},
    {id:'bigo',title:'Big-O records the scale of the remainder',kind:'definition',body:['Writing r(x)=O((x−a)^m) means |r(x)| is bounded by a constant times |x−a|^m near a. It is a claim about size, not an unnamed coefficient and not an equality to zero.','Near zero, higher powers are smaller. Thus x⁵ is also O(x⁴), but x³ is not O(x⁴).'],math:['r(x)=O((x-a)^m)\\iff \\exists C,\\delta>0:\\ |r(x)|\\le C|x-a|^m\\text{ when }|x-a|<\\delta']},
    {id:'composition',title:'Composition: substitute, then count degree',body:['To expand f(g(x)), insert the series for g(x) into the known series for f. Before doing algebra, decide which outer powers can possibly contribute to the target degree.'],math:['e^{x^2}=1+x^2+\\frac{x^4}{2}+O(x^6)','\\sin(2x-x^2)=(2x-x^2)-\\frac{(2x-x^2)^3}{6}+O(x^4)=2x-x^2-\\frac43x^3+O(x^4)']},
    {id:'multiplication',title:'Multiplication: collect by total degree',body:['Multiply truncated polynomials exactly as usual. A term x^i from one factor and x^j from the other contributes to degree i+j. State one common remainder order after collecting.'],math:['(1+x+O(x^2))(1-x+x^2+O(x^3))=1+x^2+O(x^3)']},
    {id:'limits',title:'Limits: expose the first nonzero terms',kind:'tip',body:['For a quotient, the denominator tells you how far the numerator must be expanded. Cancellation may force one additional term, so do not stop until the first nonzero numerator coefficient is visible.'],math:['\\lim_{x\\to0}\\frac{e^x-1-x}{x^2}=\\lim_{x\\to0}\\frac{x^2/2+O(x^3)}{x^2}=\\frac12']},
    {id:'extrema',title:'Local behavior comes from the first surviving power',kind:'theorem',body:['Suppose f(x)−f(a)=c_m(x−a)^m+O((x−a)^{m+1}) with c_m nonzero. If m is even, the sign of c_m determines a strict local minimum or maximum. If m is odd, the sign changes across a, so there is neither.'],math:['m\\text{ even},c_m>0\\Rightarrow\\text{local min};\\quad m\\text{ even},c_m<0\\Rightarrow\\text{local max}']},
    {id:'derivatives',title:'Taylor coefficients encode derivatives',body:['Differentiating a power series n times makes the x^n coefficient become n! at the center; every higher power still contains x and vanishes.'],math:['[x^n]f(x)=c_n\\quad\\Longrightarrow\\quad f^{(n)}(0)=n!c_n']},
    {id:'growth',title:'Growth comparisons depend on the regime',body:['Near zero, powers with larger exponent vanish faster. At infinity, logarithms grow more slowly than positive powers, powers more slowly than exponentials, and exponentials more slowly than factorials.'],math:['x^q=o(x^p)\\ (x\\to0,\\ q>p)','\\log x\\ll x^p\\ll a^x\\quad(x\\to\\infty,\\ p>0,\\ a>1)']},
  ],
  workedExamples:[
    {title:'A cancellation-heavy Taylor limit',prompt:'\\lim_{x\\to0}\\frac{\\ln(1+x)-x+\\frac{x^2}{2}}{x^3}',steps:[{title:'Choose the required order',text:'The denominator is cubic and the first two numerator terms are designed to cancel, so expand ln(1+x) through x³.'},{title:'Substitute the series',math:'\\ln(1+x)-x+\\frac{x^2}{2}=\\left(x-\\frac{x^2}{2}+\\frac{x^3}{3}+O(x^4)\\right)-x+\\frac{x^2}{2}'},{title:'Cancel and divide',math:'\\frac{x^3/3+O(x^4)}{x^3}=\\frac13+O(x)'}],answer:'\\boxed{\\frac13}'},
    {title:'Composition and multiplication together',prompt:'\\text{Find the degree-4 Maclaurin polynomial of }e^{x^2}\\cos x.',steps:[{title:'Expand each factor only as far as useful',math:'e^{x^2}=1+x^2+\\frac{x^4}{2}+O(x^6),\\qquad \\cos x=1-\\frac{x^2}{2}+\\frac{x^4}{24}+O(x^6)'},{title:'Multiply and collect degrees',math:'1+\\left(1-\\frac12\\right)x^2+\\left(\\frac12-\\frac12+\\frac1{24}\\right)x^4+O(x^6)'}],answer:'\\boxed{1+\\frac{x^2}{2}+\\frac{x^4}{24}}'},
    {title:'Read a high derivative from a series',prompt:'\\text{If }f(x)=x^2e^{-x^2},\\text{ find }f^{(6)}(0).',steps:[{title:'Expand only to the needed coefficient',math:'x^2e^{-x^2}=x^2\\left(1-x^2+\\frac{x^4}{2}+O(x^6)\\right)=x^2-x^4+\\frac{x^6}{2}+O(x^8)'},{title:'Convert coefficient to derivative',math:'f^{(6)}(0)=6!\\left(\\frac12\\right)'}],answer:'\\boxed{360}'},
    {title:'Classify a flat critical point',prompt:'f(x)=f(0)-3x^4+2x^5+O(x^6).\\text{ Classify }x=0.',steps:[{title:'Find the first nonconstant term',text:'The leading change from f(0) is −3x⁴.'},{title:'Use parity and sign',text:'The power 4 is even, so it has the same sign on both sides; the coefficient is negative.'}],answer:'\\boxed{x=0\\text{ is a strict local maximum.}}'},
  ],
  commonMistakes:[
    {title:'Truncating by visible terms',body:'After substituting x² or another inner function, count powers of x. Three written terms may already reach degree 8.'},
    {title:'Dropping cross terms',body:'When multiplying series, the x⁴ coefficient can receive contributions from 1·x⁴, x·x³, and x²·x². Make a degree table if needed.'},
    {title:'Forgetting the factorial',body:'If cₙ is the coefficient of xⁿ, then f⁽ⁿ⁾(0)=n!cₙ—not cₙ.'},
    {title:'Treating O(x⁴) as a specific term',body:'Big-O describes a whole class of remainders. You may combine and bound it, but cannot cancel it as though its coefficient were known.'},
  ],
  practiceProblems:[
    {id:'ts1',difficulty:'Core',prompt:'\\text{Find }T_5(x)\\text{ for }\\sin(2x)\\text{ at }0.',hint:'Substitute 2x into the sine series.',answer:'2x-\\frac{4}{3}x^3+\\frac{4}{15}x^5',solution:'Use sin u=u−u³/6+u⁵/120 and set u=2x.'},
    {id:'ts2',difficulty:'Exam',prompt:'\\lim_{x\\to0}\\frac{\\sin x-x\\cos x}{x^3}',hint:'Expand both sine and cosine through the first terms that survive cancellation.',answer:'\\frac13',solution:'sin x−x cos x=(x−x³/6)−x(1−x²/2)+O(x⁵)=x³/3+O(x⁵).'},
    {id:'ts3',difficulty:'Exam',prompt:'\\text{Find the }x^4\\text{ coefficient in }\\frac{1}{1-x}\\ln(1+x).',hint:'Multiply the two standard series and collect all pairs whose degrees sum to 4.',answer:'\\frac{7}{12}',solution:'The coefficient is 1−1/2+1/3−1/4=7/12.'},
    {id:'ts4',difficulty:'Challenge',prompt:'\\text{If }g(x)=\\arctan(x^2),\\text{ find }g^{(6)}(0).',hint:'The arctan series contains odd powers of its input.',answer:'-240',solution:'arctan(x²)=x²−x⁶/3+O(x¹⁰), so g⁽⁶⁾(0)=6!(−1/3)=−240.'},
  ],
  relatedOldExamProblems:[
    {exam:'Spring 2025 · Final A',problem:'Problem 3(b)',focus:'Taylor limit with cancellation'},
    {exam:'Fall 2024 · Final A',problem:'Problem 6(a)',focus:'Coefficient extraction and high derivatives'},
    {exam:'Spring 2024 · Final B',problem:'Problem 2',focus:'Composition and local extrema'},
  ]
}

export const topicContent:Record<string,TopicContent>={taylor:taylorContent}
