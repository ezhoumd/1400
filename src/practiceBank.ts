import { additionalProblems } from './additionalProblems'

export type PracticeSource='Exam-style'|'Final-inspired'|'Placement-style'|'Concept drill'
export type BankChoice={id:string;latex:string}
export type BankProblem={id:string;topic:string;subtopic:string;difficulty:1|2|3|4|5;sourceTag:PracticeSource;prompt:string;choices?:BankChoice[];correctAnswer:string;workedSolution:string;hint:string;commonMistake:string;estimatedMinutes:number;maxAttemptsBeforeReveal?:number;revealAnswerAfterIncorrect?:boolean;hintLevels?:string[];showSolutionOnCorrect?:boolean;answerRevealMode?:'threshold'|'manual'}

const sources:PracticeSource[]=['Concept drill','Placement-style','Final-inspired','Exam-style']
const meta=(i:number)=>({difficulty:((i%5)+1) as 1|2|3|4|5,sourceTag:sources[i%4],estimatedMinutes:2+(i%5)})
const mc=(items:string[]):BankChoice[]=>items.map((latex,i)=>({id:String.fromCharCode(97+i),latex}))

const taylor:BankProblem[]=[
 ...[
  ['e^x','1+x+\\frac{x^2}{2}+\\frac{x^3}{6}','Use the exponential series directly.'],
  ['\\sin x','x-\\frac{x^3}{6}+\\frac{x^5}{120}','Sine uses odd powers with alternating signs.'],
  ['\\cos x','1-\\frac{x^2}{2}+\\frac{x^4}{24}','Cosine uses even powers with alternating signs.'],
  ['\\ln(1+x)','x-\\frac{x^2}{2}+\\frac{x^3}{3}','Use the logarithm series through degree three.'],
  ['\\frac1{1-x}','1+x+x^2+x^3','Recognize the geometric series.'],
 ].map((x,i)=>({id:`tay-exp-${i+1}`,topic:'taylor',subtopic:'Standard expansions',...meta(i),prompt:`\\text{Find the degree-${i===1||i===2?5:3} Maclaurin polynomial for }${x[0]}.`,correctAnswer:x[1],workedSolution:`${x[2]} Therefore the requested polynomial is $${x[1]}$.`,hint:'Recall the matching standard Maclaurin expansion and truncate by degree.',commonMistake:'Truncating by number of written terms instead of polynomial degree.'})),
 ...[
  ['\\frac{e^x-1-x}{x^2}','\\frac12','e^x-1-x=\\frac{x^2}{2}+O(x^3)'],
  ['\\frac{\\sin x-x}{x^3}','-\\frac16','\\sin x-x=-\\frac{x^3}{6}+O(x^5)'],
  ['\\frac{1-\\cos x}{x^2}','\\frac12','1-\\cos x=\\frac{x^2}{2}+O(x^4)'],
  ['\\frac{\\ln(1+x)-x}{x^2}','-\\frac12','\\ln(1+x)-x=-\\frac{x^2}{2}+O(x^3)'],
  ['\\frac{\\arctan x-x}{x^3}','-\\frac13','\\arctan x-x=-\\frac{x^3}{3}+O(x^5)'],
 ].map((x,i)=>({id:`tay-lim-${i+1}`,topic:'taylor',subtopic:'Taylor limits',...meta(i+2),prompt:`\\lim_{x\\to0}${x[0]}`,correctAnswer:x[1],workedSolution:`Expand at zero: $${x[2]}$. Divide by the denominator power; the remainder tends to zero, giving $${x[1]}$.`,hint:'Expand only until the first term surviving cancellation.',commonMistake:'Stopping before cancellation reveals the leading nonzero term.'})),
 ...[
  ['x^2e^x',4,'12','x^2e^x=x^2+x^3+\\frac{x^4}{2}+O(x^5)'],
  ['e^{x^2}',6,'120','e^{x^2}=1+x^2+\\frac{x^4}{2}+\\frac{x^6}{6}+O(x^8)'],
  ['x\\sin x',4,'-4','x\\sin x=x^2-\\frac{x^4}{6}+O(x^6)'],
  ['\\ln(1+x^2)',4,'-12','\\ln(1+x^2)=x^2-\\frac{x^4}{2}+O(x^6)'],
  ['\\cos(2x)',4,'16','\\cos(2x)=1-2x^2+\\frac{2}{3}x^4+O(x^6)'],
 ].map((x,i)=>({id:`tay-der-${i+1}`,topic:'taylor',subtopic:'Derivatives from coefficients',...meta(i+1),prompt:`f(x)=${x[0]}.\\quad \\text{Find }f^{(${x[1]})}(0).`,correctAnswer:String(x[2]),workedSolution:`Write $${x[3]}$. Multiply the coefficient of $x^{${x[1]}}$ by $${x[1]}!$, obtaining $${x[2]}$.`,hint:`Find the coefficient of the requested power and multiply by ${x[1]}!.`,commonMistake:'Reporting the Taylor coefficient without multiplying by the factorial.'})),
 ...[
  ['2+3x^2+O(x^3)','strict local minimum','The first nonconstant term is positive and even.'],
  ['4-5x^4+O(x^5)','strict local maximum','The first nonconstant term is negative and even.'],
  ['1+2x^3+O(x^4)','neither','The first nonconstant term has odd degree and changes sign.'],
  ['-2+x^6+O(x^7)','strict local minimum','The first nonconstant term is positive and even.'],
  ['7-x^5+O(x^6)','neither','The first nonconstant term has odd degree.'],
 ].map((x,i)=>({id:`tay-ext-${i+1}`,topic:'taylor',subtopic:'Local extrema',...meta(i+3),prompt:`f(x)=${x[0]}.\\quad \\text{Classify }x=0.`,correctAnswer:`\\text{${x[1]}}`,workedSolution:`${x[2]} Hence $x=0$ is ${x[1]}.`,hint:'Inspect the parity and sign of the first nonconstant term.',commonMistake:'Using a later term instead of the first nonzero change from the constant.'})),
]

const sequences:BankProblem[]=[
 ...[
  ['\\frac{n}{n+1}','1'],['\\frac{(-1)^n}{n}','0'],['\\frac{3n^2+1}{n^2-4}','3'],['\\left(1+\\frac1n\\right)^n','e'],['\\frac{\\ln n}{n}','0'],
 ].map((x,i)=>({id:`seq-term-${i+1}`,topic:'sequences',subtopic:'Sequence limits',...meta(i),prompt:`\\lim_{n\\to\\infty}${x[0]}`,correctAnswer:x[1],workedSolution:`Compare dominant behavior or use the standard limit. The expression approaches $${x[1]}$.`,hint:'Simplify using dominant terms or a standard benchmark limit.',commonMistake:'Confusing a sequence limit with convergence of a corresponding series.'})),
 ...[
  [1,'diverges'],[2,'converges'],[3,'converges'],[0.5,'diverges'],[1.2,'converges'],
 ].map((x,i)=>({id:`seq-p-${i+1}`,topic:'sequences',subtopic:'p-series',...meta(i+1),prompt:`\\sum_{n=1}^{\\infty}\\frac1{n^{${x[0]}}}\\text{ converges or diverges?}`,choices:mc(['\\text{converges}','\\text{diverges}']),correctAnswer:`\\text{${x[1]}}`,workedSolution:`This is a p-series with $p=${x[0]}$. A p-series converges exactly when $p>1$, so it ${x[1]}.`,hint:'Apply the p-series criterion p>1.',commonMistake:'Reversing the p-series inequality.'})),
 ...[
  ['\\frac{n+1}{n^3+2}','\\frac1{n^2}','converges'],['\\frac{2n^2}{n^3+1}','\\frac1n','diverges'],['\\frac1{n^2+5}','\\frac1{n^2}','converges'],['\\frac{n^3}{n^4+7}','\\frac1n','diverges'],['\\frac{\\sqrt n}{n^2+1}','\\frac1{n^{3/2}}','converges'],
 ].map((x,i)=>({id:`seq-comp-${i+1}`,topic:'sequences',subtopic:'Limit comparison',...meta(i+2),prompt:`\\sum_{n=1}^{\\infty}${x[0]}\\text{ converges or diverges?}`,correctAnswer:`\\text{${x[2]}}`,workedSolution:`Use limit comparison with $${x[1]}$. The ratio tends to a positive finite constant, and the benchmark ${x[2]}.`,hint:`Compare leading powers with $${x[1]}$.`,commonMistake:'Using direct comparison in the wrong inequality direction.'})),
 ...[
  ['\\frac{2^n}{n!}','0','converges'],['\\frac{n!}{5^n}','\\infty','diverges'],['\\frac{3^n}{n^3}','3','diverges'],['\\frac{n^2}{4^n}','\\frac14','converges'],['\\frac{(n!)^2}{(2n)!}','\\frac14','converges'],
 ].map((x,i)=>({id:`seq-ratio-${i+1}`,topic:'sequences',subtopic:'Ratio test',...meta(i+3),prompt:`\\sum_{n=1}^{\\infty}${x[0]}`,correctAnswer:`\\text{${x[2]}}`,workedSolution:`For absolute values, the ratio limit is $L=${x[1]}$. Therefore the series ${x[2]} by the ratio test${x[1]==='3'||x[1]==='\\infty'?' because L>1':''}.`,hint:'Compute |a_(n+1)/a_n| and simplify before taking the limit.',commonMistake:'Forgetting that L=1 would be inconclusive.'})),
 ...[
  ['\\frac1n','conditionally convergent'],['\\frac1{n^2}','absolutely convergent'],['\\frac{n}{n+1}','divergent'],['\\frac{\\ln n}{n}','conditionally convergent'],['\\frac1{\\sqrt n}','conditionally convergent'],
 ].map((x,i)=>({id:`seq-alt-${i+1}`,topic:'sequences',subtopic:'Alternating series',...meta(i+4),prompt:`\\sum_{n=2}^{\\infty}(-1)^n${x[0]}\\text{ is}`,choices:mc(['\\text{absolutely convergent}','\\text{conditionally convergent}','\\text{divergent}']),correctAnswer:`\\text{${x[1]}}`,workedSolution:`Check that the magnitude tends to zero and decreases eventually, then test the absolute-value series. The result is ${x[1]}.`,hint:'Run the term test, alternating test, then absolute convergence test.',commonMistake:'Declaring absolute convergence after only checking alternating convergence.'})),
]

const power:BankProblem[]=[
 ...[
  ['\\frac{(x-1)^n}{n2^n}',1,2,'[-1,3)'],['\\frac{x^n}{n3^n}',0,3,'[-3,3)'],['\\frac{(x+2)^n}{n^2}',-2,1,'[-3,-1]'],['n(x-4)^n',4,1,'(3,5)'],['\\frac{(2x)^n}{n}',0,.5,'[-\\frac12,\\frac12)'],['\\frac{(x-3)^n}{n!}',3,'\\infty','(-\\infty,\\infty)'],['n!(x+1)^n',-1,0,'\\{-1\\}'],['\\frac{(x-5)^n}{n^2 4^n}',5,4,'[1,9]'],['\\frac{(x+3)^n}{n5^n}',-3,5,'[-8,2)'],['\\frac{n^2(x-2)^n}{3^n}',2,3,'(-1,5)'],
 ].map((x,i)=>({id:`pow-int-${i+1}`,topic:'power',subtopic:'Interval of convergence',...meta(i),prompt:`\\text{Find the interval of convergence of }\\sum_{n=1}^{\\infty}${x[0]}.`,correctAnswer:String(x[3]),workedSolution:`The ratio/root test gives center $a=${x[1]}$ and radius $R=${x[2]}$. Testing each endpoint separately yields $${x[3]}$.`,hint:'Find the open radius first, then test both endpoints as numerical series.',commonMistake:'Stopping after the ratio test and omitting endpoint checks.'})),
 ...[
  ['\\sum_{n=0}^{\\infty}x^n','\\frac1{1-x}'],['\\sum_{n=1}^{\\infty}nx^{n-1}','\\frac1{(1-x)^2}'],['\\sum_{n=0}^{\\infty}\\frac{x^{n+1}}{n+1}','-\\ln(1-x)'],['\\sum_{n=0}^{\\infty}(-1)^nx^{2n}','\\frac1{1+x^2}'],['\\sum_{n=0}^{\\infty}(-1)^n\\frac{x^{2n+1}}{2n+1}','\\arctan x'],
 ].map((x,i)=>({id:`pow-id-${i+1}`,topic:'power',subtopic:'Series identification',...meta(i+1),prompt:`\\text{Identify the function represented by }${x[0]}.`,correctAnswer:x[1],workedSolution:`Start from the geometric series and differentiate, integrate, or substitute as needed. The sum is $${x[1]}$ on the interior of its convergence interval.`,hint:'Relate the coefficients to a geometric series transformation.',commonMistake:'Giving the function without stating that equality holds only within the convergence radius.'})),
 ...[
  ['\\frac1{1-x^2}','\\sum_{n=0}^{\\infty}x^{2n}'],['\\frac{x}{1+x}','\\sum_{n=1}^{\\infty}(-1)^{n-1}x^n'],['\\int_0^x\\frac{dt}{1-t^3}','\\sum_{n=0}^{\\infty}\\frac{x^{3n+1}}{3n+1}'],['\\frac{d}{dx}\\arctan x','\\sum_{n=0}^{\\infty}(-1)^nx^{2n}'],['x^2e^x','\\sum_{n=0}^{\\infty}\\frac{x^{n+2}}{n!}'],
 ].map((x,i)=>({id:`pow-build-${i+1}`,topic:'power',subtopic:'Building power series',...meta(i+2),prompt:`\\text{Write a power series for }${x[0]}.`,correctAnswer:x[1],workedSolution:`Apply the appropriate substitution or termwise operation to a standard series. This gives $${x[1]}$.`,hint:'Begin from geometric, exponential, or arctangent series.',commonMistake:'Changing coefficients but forgetting to change exponents after substitution.'})),
]

const integration:BankProblem[]=[
 ...[
  ['\\int 2x\\cos(x^2)dx','\\sin(x^2)+C','u=x^2'],['\\int\\frac{x}{x^2+4}dx','\\frac12\\ln(x^2+4)+C','u=x^2+4'],['\\int e^{3x}dx','\\frac13e^{3x}+C','u=3x'],['\\int\\frac{dx}{x\\ln x}','\\ln|\\ln x|+C','u=\\ln x'],['\\int_0^1x\\sqrt{x^2+1}dx','\\frac{2\\sqrt2-1}{3}','u=x^2+1'],
 ].map((x,i)=>({id:`int-sub-${i+1}`,topic:'techniques',subtopic:'Substitution',...meta(i),prompt:x[0],correctAnswer:x[1],workedSolution:`Choose $${x[2]}$, convert the differential, integrate in u, and substitute back. The result is $${x[1]}$.`,hint:`Try $${x[2]}$.`,commonMistake:'Missing the constant factor produced by du.'})),
 ...[
  ['\\int xe^x dx','e^x(x-1)+C','u=x'],['\\int x\\sin x dx','-x\\cos x+\\sin x+C','u=x'],['\\int\\ln x dx','x\\ln x-x+C','u=\\ln x'],['\\int x^2e^x dx','e^x(x^2-2x+2)+C','Apply parts twice'],['\\int_0^1x e^{2x}dx','\\frac{e^2+1}{4}','u=x'],
 ].map((x,i)=>({id:`int-parts-${i+1}`,topic:'techniques',subtopic:'Integration by parts',...meta(i+1),prompt:x[0],correctAnswer:x[1],workedSolution:`Use integration by parts with ${x[2]}. Simplifying $uv-\\int v\\,du$ gives $${x[1]}$.`,hint:'Choose u so that differentiating it simplifies the problem.',commonMistake:'Forgetting the minus sign in the integration-by-parts formula.'})),
 ...[
  ['\\int\\frac{dx}{x^2-1}','\\frac12\\ln\\left|\\frac{x-1}{x+1}\\right|+C'],['\\int\\frac{3x+5}{x^2+x-2}dx','\\frac83\\ln|x-1|+\\frac13\\ln|x+2|+C'],['\\int\\sin^2x dx','\\frac{x}{2}-\\frac{\\sin2x}{4}+C'],['\\int\\frac{dx}{x^2+9}','\\frac13\\arctan\\frac{x}{3}+C'],['\\int\\sqrt{9-x^2}dx','\\frac{x}{2}\\sqrt{9-x^2}+\\frac92\\arcsin\\frac{x}{3}+C'],
 ].map((x,i)=>({id:`int-mix-${i+1}`,topic:'techniques',subtopic:i<2?'Partial fractions':i===2?'Trigonometric powers':'Trigonometric substitution',...meta(i+2),prompt:x[0],correctAnswer:x[1],workedSolution:`Match the integrand to the standard ${i<2?'partial-fraction decomposition':i===2?'half-angle identity':'inverse-trigonometric template'}. Careful simplification gives $${x[1]}$.`,hint:'Factor or identify the relevant trigonometric template before integrating.',commonMistake:'Choosing a technique before simplifying the integrand.'})),
]

const de:BankProblem[]=[
 ...[
  [2,3,'3e^{2x}'],[-1,5,'5e^{-x}'],[4,1,'e^{4x}'],[.5,8,'8e^{x/2}'],[-3,2,'2e^{-3x}'],
 ].map((x,i)=>({id:`de-exp-${i+1}`,topic:'de',subtopic:'Exponential models',...meta(i),prompt:`y'=${x[0]}y,\\quad y(0)=${x[1]}.\\quad \\text{Find }y(x).`,correctAnswer:String(x[2]),workedSolution:`The general solution is $y=Ce^{${x[0]}x}$. The initial condition gives $C=${x[1]}$, so $y=${x[2]}$.`,hint:'Use y=Ce^(kx) and impose the initial condition.',commonMistake:'Adding the initial value instead of using it as a multiplicative constant.'})),
 ...[
  ["y'=xy",'y(0)=2','2e^{x^2/2}'],["y'=x/y",'y(0)=1','\\sqrt{x^2+1}'],["y'=y^2",'y(0)=1','\\frac1{1-x}'],["y'=x(1+y^2)",'y(0)=0','\\tan(x^2/2)'],["y'=e^x/y",'y(0)=1','\\sqrt{2e^x-1}'],
 ].map((x,i)=>({id:`de-sep-${i+1}`,topic:'de',subtopic:'Separable equations',...meta(i+1),prompt:`${x[0]},\\quad ${x[1]}.`,correctAnswer:`y=${x[2]}`,workedSolution:`Separate x and y terms, integrate both sides, and use ${x[1]}. Solving for y gives $y=${x[2]}$.`,hint:'Move every y-factor with dy and every x-factor with dx.',commonMistake:'Losing a constant equilibrium when dividing by a y-factor.'})),
 ...[
  ["y'+y=1",'y(0)=0','1-e^{-x}'],["y'+2y=e^{-x}",'y(0)=1','e^{-x}'],["y'-y=e^{2x}",'y(0)=0','e^{2x}-e^x'],["y'+\\frac1x y=x",'y(1)=0','\\frac{x^3-1}{3x}'],["y'=y(3-y)",'equilibria','y=0,\\ 3'],
 ].map((x,i)=>({id:`de-lin-${i+1}`,topic:'de',subtopic:i===4?'Equilibria':'Linear first order',...meta(i+2),prompt:i===4?`${x[0]}.\\quad\\text{Find all equilibrium solutions.}`:`${x[0]},\\quad ${x[1]}.`,correctAnswer:x[2],workedSolution:i===4?'Set the autonomous rate y(3-y) equal to zero, giving y=0 and y=3.':`Write standard form and use the integrating factor $e^{\\int P(x)dx}$. After integration and ${x[1]}, obtain $y=${x[2]}$.`,hint:i===4?'Set y′=0.':'Compute the integrating factor before integrating.',commonMistake:i===4?'Dividing by y(3-y) and losing equilibria.':'Using an integrating factor before putting the equation in standard form.'})),
]

const applications:BankProblem[]=[
 ...[
  ['y=x,\\ 0\\le x\\le1','x\\text{-axis}','\\pi\\int_0^1x^2dx','\\frac{\\pi}{3}'],['y=\\sqrt{x},\\ 0\\le x\\le4','x\\text{-axis}','\\pi\\int_0^4x\\,dx','8\\pi'],['y=x^2,\\ 0\\le x\\le1','y\\text{-axis}','2\\pi\\int_0^1x^3dx','\\frac{\\pi}{2}'],['y=\\sqrt{x},\\ 0\\le x\\le4','y=3','\\pi\\int_0^4[9-(3-\\sqrt{x})^2]dx','24\\pi'],['y=2-x,\\ 0\\le x\\le2','x\\text{-axis}','\\pi\\int_0^2(2-x)^2dx','\\frac{8\\pi}{3}'],
 ].map((x,i)=>({id:`app-vol-${i+1}`,topic:'applications',subtopic:'Volumes of revolution',...meta(i),prompt:`\\text{Revolve }${x[0]}\\text{ about the }${x[1]}.\\text{ Find the volume.}`,correctAnswer:x[3],workedSolution:`A correct disk/washer/shell setup is $${x[2]}$. Evaluating it gives $${x[3]}$.`,hint:'Sketch a representative slice and measure radii as distances.',commonMistake:'Using a coordinate value instead of distance from the rotation axis.'})),
 ...[
  ['f(x)=x^2\\text{ on }[0,2]','\\frac43'],['f(x)=\\sin x\\text{ on }[0,\\pi]','\\frac2\\pi'],['f(x)=e^x\\text{ on }[0,1]','e-1'],['\\text{A spring has }k=4\\text{ and stretches from }1\\text{ to }3','16'],['\\text{Pump water with weight density }\\rho\\text{ from depths }0\\le y\\le h','\\frac12\\rho h^2'],
 ].map((x,i)=>({id:`app-acc-${i+1}`,topic:'applications',subtopic:i<3?'Average value':'Work',...meta(i+1),prompt:i<3?`\\text{Find the average value of }${x[0]}.`:`\\text{Find the work: }${x[0]}.`,correctAnswer:x[1],workedSolution:i<3?`Use $f_{avg}=\\frac1{b-a}\\int_a^bf(x)dx$. Evaluation gives $${x[1]}$.`:`Write work as the integral of force over distance. Evaluating the setup gives $${x[1]}$.`,hint:i<3?'Divide the definite integral by the interval length.':'Express force as a function of displacement or lifting distance.',commonMistake:i<3?'Forgetting the factor 1/(b-a).':'Using total force without accounting for changing displacement.'})),
]

const probability:BankProblem[]=[
 ...[
  ['cx,0\\le x\\le2','\\frac12'],['cx^2,0\\le x\\le1','3'],['c(1-x),0\\le x\\le1','2'],['ce^{-x},x\\ge0','1'],['c, -2\\le x\\le2','\\frac14'],
 ].map((x,i)=>({id:`prob-norm-${i+1}`,topic:'probability',subtopic:'Density normalization',...meta(i),prompt:`f(x)=${x[0]}.\\quad\\text{Find }c\\text{ so }f\\text{ is a density.}`,correctAnswer:`c=${x[1]}`,workedSolution:`Set the integral of f over its support equal to one and solve. This gives $c=${x[1]}$.`,hint:'A density has total area one.',commonMistake:'Using f(x)=1 at a point instead of total integrated area one.'})),
 ...[
  ['2x,0\\le x\\le1','P(X<\\frac12)','\\frac14'],['2x,0\\le x\\le1','E[X]','\\frac23'],['3x^2,0\\le x\\le1','P(X>\\frac12)','\\frac78'],['\\frac12,0\\le x\\le2','E[X]','1'],['2(1-x),0\\le x\\le1','\\operatorname{Var}(X)','\\frac1{18}'],
 ].map((x,i)=>({id:`prob-calc-${i+1}`,topic:'probability',subtopic:i===4?'Variance':x[1].startsWith('P')?'Continuous probability':'Expectation',...meta(i+1),prompt:`f(x)=${x[0]}.\\quad\\text{Find }${x[1]}.`,correctAnswer:x[2],workedSolution:`Integrate the appropriate quantity over the support: probability uses f, expectation uses xf, and variance uses E[X²]−E[X]². The result is $${x[2]}$.`,hint:'Translate the requested quantity into its defining integral.',commonMistake:'Treating density height as probability without integrating.'})),
]

// Each entry is [expression, limit, the limit being taken]. The last two are
// taken at zero, where the ordering of powers reverses.
const growth:BankProblem[]=[
 ['\\frac{\\ln n}{n}','0','n\\to\\infty'],['\\frac{n^4}{2^n}','0','n\\to\\infty'],['\\frac{3^n}{n!}','0','n\\to\\infty'],['\\frac{n!}{2^n}','\\infty','n\\to\\infty'],['\\frac{e^x}{x^{100}}','\\infty','x\\to\\infty'],['\\frac{x^5}{x^3+1}','\\infty','x\\to\\infty'],['\\frac{\\ln x}{\\sqrt{x}}','0','x\\to\\infty'],['\\frac{2^n+n^5}{2^n-n^5}','1','n\\to\\infty'],['\\frac{x^4}{x^3}','0','x\\to0'],['\\frac{1-\\cos x}{x}','0','x\\to0'],
].map((x,i)=>({id:`growth-${i+1}`,topic:'growth',subtopic:i<8?'Growth at infinity':'Growth near zero',...meta(i),prompt:`\\lim_{${x[2]}}${x[0]}`,choices:mc(['0','1','\\infty','\\text{does not exist}']),correctAnswer:x[1],workedSolution:`Use the hierarchy logarithm ≪ polynomial ≪ exponential ≪ factorial as ${x[2].replace('\\to','→')}, or compare leading powers near zero where that ordering reverses. The limit is $${x[1]}$.`,hint:i<8?'Identify the dominant growth scale before doing algebra.':'Near zero the higher power is the smaller one — expand or cancel rather than using the growth hierarchy.',commonMistake:'Comparing coefficients instead of growth classes, or applying the growth hierarchy at zero where it reverses.'}))

const linear:BankProblem[]=[
 ['\\begin{cases}x+y=5\\\\x-y=1\\end{cases}','(3,2)','Solve by adding the equations, then back-substitute.'],
 ['\\begin{pmatrix}1&2\\\\3&4\\end{pmatrix}\\begin{pmatrix}x\\\\y\\end{pmatrix}=\\begin{pmatrix}5\\\\11\\end{pmatrix}','(1,2)','Row reduction gives x=1 and y=2.'],
 ['(1,2)\\cdot(4,-2)','0','Compute 1·4+2·(−2)=0.'],
 ['\\det\\begin{pmatrix}2&3\\\\1&4\\end{pmatrix}','5','Use ad−bc=8−3=5.'],
 ['\\text{Classify }x+y=2,\\ 2x+2y=4','\\text{infinitely many solutions}','The second equation is twice the first, leaving one free variable.'],
].map((x,i)=>({id:`linear-${i+1}`,topic:'linear',subtopic:i<2?'Linear systems':i===2?'Dot products':i===3?'Determinants':'Solution classification',...meta(i),prompt:x[0],correctAnswer:x[1],workedSolution:x[2],hint:i<2?'Use elimination or row reduction.':i===2?'Multiply corresponding components and add.':i===3?'Use ad−bc.':'Row reduce and interpret the resulting rows.',commonMistake:'Performing an operation on only part of a row or misreading a free variable.'}))

const geometry:BankProblem[]=[
 ['225^\\circ\\text{ in radians}','\\frac{5\\pi}{4}','Multiply by π/180 and simplify.'],
 ['\\text{Arc length for }r=3,\\theta=\\frac{2\\pi}{3}','2\\pi','Use s=rθ.'],
 ['\\text{Distance from }(1,2)\\text{ to }(4,6)','5','Use √((4−1)²+(6−2)²)=5.'],
 ['\\text{Center of }x^2-4x+y^2+6y=3','(2,-3)','Complete both squares: (x−2)²+(y+3)²=16.'],
 ['\\sin^2\\theta+\\cos^2\\theta','1','Apply the Pythagorean identity.'],
].map((x,i)=>({id:`geometry-${i+1}`,topic:'geometry',subtopic:i===0?'Angle conversion':i===1?'Arc length':i===2?'Coordinate distance':i===3?'Circles':'Trigonometric identities',...meta(i),prompt:`\\text{Find }${x[0]}.`,correctAnswer:x[1],workedSolution:x[2],hint:'Choose the matching geometry or trigonometry formula.',commonMistake:'Using degrees where radians are required or treating a signed coordinate as a distance.'}))

export const practiceBank:BankProblem[]=[...taylor,...sequences,...power,...integration,...de,...applications,...probability,...growth,...linear,...geometry,...additionalProblems]

export const practiceCounts=practiceBank.reduce<Record<string,number>>((counts,p)=>{counts[p.topic]=(counts[p.topic]||0)+1;return counts},{})
