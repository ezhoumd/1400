export type Topic = { id: string; title: string; unit: string; description: string; formulas: string[]; focus: string[] }
export type Problem = { id: string; topicId: string; difficulty: 'Core'|'Stretch'; prompt: string; answer: string; hint: string; solution: string; prose?: boolean }

export const topics: Topic[] = [
  { id:'taylor', title:'Taylor Series and Big-O', unit:'Series & approximation', description:'Approximate functions near a center and control the size of the remainder.', formulas:['f(x)=\\sum_{n=0}^{\\infty}\\frac{f^{(n)}(a)}{n!}(x-a)^n','e^x=1+x+\\frac{x^2}{2!}+O(x^3)'], focus:['Taylor polynomials','Remainder estimates','Big-O algebra'] },
  { id:'sequences', title:'Sequences and Series', unit:'Series & approximation', description:'Decide convergence using limits, comparison, ratio, root, and alternating tests.', formulas:['\\sum_{n=0}^{\\infty}ar^n=\\frac{a}{1-r},\\ |r|<1','\\sum a_n\\text{ converges }\\Rightarrow a_n\\to0'], focus:['Convergence tests','Absolute convergence','Error bounds'] },
  { id:'power', title:'Power Series', unit:'Series & approximation', description:'Find intervals of convergence and manipulate series by differentiation and integration.', formulas:['\\sum_{n=0}^{\\infty}c_n(x-a)^n','R=\\lim_{n\\to\\infty}\\left|\\frac{c_n}{c_{n+1}}\\right|'], focus:['Radius and interval','Endpoint checks','Series operations'] },
  { id:'techniques', title:'Integration Techniques', unit:'Integration', description:'Choose substitution, integration by parts, trigonometric methods, or partial fractions.', formulas:['\\int u\\,dv=uv-\\int v\\,du','\\int \\frac{1}{a^2+x^2}dx=\\frac1a\\arctan(x/a)+C'], focus:['Method selection','Partial fractions','Trig substitution'] },
  { id:'improper', title:'Improper Integrals', unit:'Integration', description:'Interpret infinite intervals and unbounded integrands through limits.', formulas:['\\int_1^{\\infty}x^{-p}dx\\text{ converges iff }p>1'], focus:['Infinite bounds','Singularities','Comparison'] },
  { id:'de', title:'Differential Equations', unit:'Models', description:'Solve separable and first-order linear equations and read qualitative behavior.', formulas:['y\' +P(x)y=Q(x)','y=Ce^{kt}'], focus:['Separation','Integrating factors','Equilibria'] },
  { id:'applications', title:'Applications of Integration', unit:'Models', description:'Set up volumes, work, average value, and accumulation from a physical description.', formulas:['V=\\pi\\int_a^b(R^2-r^2)dx','f_{avg}=\\frac1{b-a}\\int_a^b f(x)dx'], focus:['Volumes','Work','Average value'] },
  { id:'probability', title:'Probability', unit:'Models', description:'Use continuous densities, cumulative probabilities, expectation, and variance.', formulas:['\\int_{-\\infty}^{\\infty}f(x)dx=1','E[X]=\\int_{-\\infty}^{\\infty}xf(x)dx'], focus:['Density functions','Expectation','CDFs'] },
  { id:'growth', title:'Orders of Growth', unit:'Foundations', description:'Compare logarithmic, polynomial, exponential, and factorial growth.', formulas:['\\log n\\ll n^p\\ll a^n\\ll n!'], focus:['Limit comparison','Dominant terms','Asymptotics'] },
  { id:'geometry', title:'Geometry and Angles', unit:'Foundations', description:'Review radians, trigonometric identities, coordinates, and geometric setup.', formulas:['s=r\\theta','1+\\tan^2\\theta=\\sec^2\\theta'], focus:['Radians','Trig identities','Coordinates'] },
  { id:'linear', title:'Intro Linear Algebra', unit:'Foundations', description:'Work with vectors, matrices, systems, and the geometric meaning of linear combinations.', formulas:['A\\mathbf{x}=\\mathbf{b}','\\mathbf{u}\\cdot\\mathbf{v}=\\|u\\|\\|v\\|\\cos\\theta'], focus:['Row reduction','Vectors','Linear systems'] },
  { id:'strategy', title:'Exam Strategy', unit:'Exam readiness', description:'Budget time, show decisive work, check endpoints, and recover from a stalled solution.', formulas:['\\text{accuracy}\\times\\text{coverage}>\\text{perfection on one problem}'], focus:['Time budgeting','Error checks','Partial credit'] },
]

export const problems: Problem[] = [
  { id:'p1', topicId:'taylor', difficulty:'Core', prompt:'Find the degree-3 Maclaurin polynomial for \\ln(1+x).', answer:'x-\\frac{x^2}{2}+\\frac{x^3}{3}', hint:'Differentiate or recall the geometric series for 1/(1+x).', solution:'Integrate \\frac1{1+x}=1-x+x^2-\\cdots term-by-term from 0 to x.' },
  { id:'p2', topicId:'sequences', difficulty:'Core', prompt:'Determine whether \\sum_{n=1}^{\\infty}\\frac{n}{n^3+1} converges.', answer:'\\text{Converges by limit comparison with }1/n^2', hint:'Compare leading powers.', solution:'The ratio to 1/n² is n³/(n³+1), whose limit is 1.' },
  { id:'p3', topicId:'power', difficulty:'Stretch', prompt:'Find the interval of convergence of \\sum_{n=1}^{\\infty}\\frac{(x-2)^n}{n3^n}.', answer:'[-1,5)', hint:'Use the ratio test, then check both endpoints.', solution:'The radius is 3. At x=5 the harmonic series diverges; at x=-1 the alternating harmonic series converges.' },
  { id:'p4', topicId:'techniques', difficulty:'Core', prompt:'Evaluate \\int x e^{2x}\\,dx.', answer:'\\frac{e^{2x}}4(2x-1)+C', hint:'Use integration by parts with u=x.', solution:'Let u=x and dv=e^{2x}dx. Then v=e^{2x}/2 and simplify.' },
  { id:'p5', topicId:'improper', difficulty:'Core', prompt:'For which p does \\int_2^{\\infty}\\frac{dx}{x(\\ln x)^p} converge?', answer:'p>1', hint:'Substitute u=ln x.', solution:'The integral becomes ∫ from ln 2 to ∞ of u^{-p}du, a p-integral.' },
  { id:'p6', topicId:'de', difficulty:'Core', prompt:'Solve y\'=3y with y(0)=4.', answer:'y=4e^{3x}', hint:'Separate variables or use the exponential growth model.', solution:'The general solution is Ce^{3x}; the initial value gives C=4.' },
  { id:'p7', topicId:'applications', difficulty:'Stretch', prompt:'Set up the washer integral when y=\\sqrt{x}, 0\\le x\\le4 is revolved about y=3.', answer:'\\pi\\int_0^4[9-(3-\\sqrt{x})^2]dx', hint:'Both radii are vertical distances from y=3.', solution:'Outer radius is 3 and inner radius is 3-√x.' },
  { id:'p8', topicId:'probability', difficulty:'Core', prompt:'If f(x)=2x on 0\\le x\\le1, find E[X].', answer:'\\frac23', hint:'Integrate x f(x).', solution:'E[X]=∫₀¹2x²dx=2/3.' },
  { id:'p9', topicId:'growth', difficulty:'Core', prompt:'Evaluate \\lim_{x\\to\\infty}\\frac{\\ln x}{\\sqrt{x}}.', answer:'0', hint:'L’Hôpital’s rule applies.', solution:'Differentiate numerator and denominator to obtain 2/√x, which tends to 0.' },
  { id:'p10', topicId:'geometry', difficulty:'Core', prompt:'Convert 225^\\circ to radians.', answer:'\\frac{5\\pi}{4}', hint:'Multiply degrees by π/180.', solution:'225π/180 simplifies to 5π/4.' },
  { id:'p11', topicId:'linear', difficulty:'Core', prompt:'Solve x+y=5 and x-y=1.', answer:'(x,y)=(3,2)', hint:'Add the equations.', solution:'Adding gives 2x=6, so x=3 and then y=2.' },
  { id:'p12', topicId:'strategy', difficulty:'Core', prose:true, prompt:'You have 20 minutes and two 10-point problems left. What is the best first move?', answer:'Scan both, secure accessible setup and partial credit, then return to the harder steps.', hint:'Maximize expected points, not time spent per problem.', solution:'A brief scan prevents spending all remaining time on one blocked path.' },
]

export const exams = [
  { year:'2025', term:'Spring', label:'Final A', topics:'Series · integration · DEs', time:'120 min' },
  { year:'2024', term:'Fall', label:'Final A', topics:'Power series · probability · applications', time:'120 min' },
  { year:'2024', term:'Spring', label:'Final B', topics:'Taylor · improper integrals · growth', time:'120 min' },
  { year:'2023', term:'Fall', label:'Final A', topics:'Comprehensive mixed review', time:'120 min' },
]
