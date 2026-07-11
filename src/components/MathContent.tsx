import type { ReactNode } from 'react'
import katex from 'katex'

function render(latex:string, displayMode:boolean){
  return {__html:katex.renderToString(latex,{displayMode,throwOnError:false,strict:'warn',output:'htmlAndMathml'})}
}

export function MathInline({children}:{children:string}){return <span className="math-inline" dangerouslySetInnerHTML={render(children,false)}/>}
export function MathBlock({children}:{children:string}){return <div className="math-block" dangerouslySetInnerHTML={render(children,true)}/>}

type BoxProps={title?:string;children:ReactNode}
function ContentBox({kind,label,title,children}:{kind:string;label:string}&BoxProps){return <aside className={`content-box ${kind}`}><div className="box-label">{label}</div>{title&&<h4>{title}</h4>}<div className="box-body">{children}</div></aside>}
export function DefinitionBox(p:BoxProps){return <ContentBox kind="definition" label="Definition" {...p}/>}
export function TheoremBox(p:BoxProps){return <ContentBox kind="theorem" label="Theorem" {...p}/>}
export function ExampleBox(p:BoxProps){return <ContentBox kind="example" label="Quick example" {...p}/>}
export function CommonMistakeBox(p:BoxProps){return <ContentBox kind="mistake" label="Common mistake" {...p}/>}
export function PennTipBox(p:BoxProps){return <ContentBox kind="penn-tip" label="Penn final tip" {...p}/>}

export function RecognitionGuide({items}:{items:{cue:string;move:string}[]}){return <section className="recognition-guide"><div className="chapter-kicker">Recognition guide</div><h3>See the cue. Choose the move.</h3><div>{items.map((item,i)=><article key={item.cue}><b>{String(i+1).padStart(2,'0')}</b><div><span>WHEN YOU SEE</span><p>{item.cue}</p></div><div><span>THINK</span><p>{item.move}</p></div></article>)}</div></section>}

export type WorkedStep={title:string;text?:string;math?:string}
export function WorkedExample({number,title,prompt,steps,answer}:{number:number;title:string;prompt:string;steps:WorkedStep[];answer:string}){return <article className="worked-example"><div className="worked-head"><span>Worked example {String(number).padStart(2,'0')}</span><b>Final-style</b></div><h3>{title}</h3><MathBlock>{prompt}</MathBlock><div className="worked-steps">{steps.map((s,i)=><div key={s.title}><b>{i+1}</b><div><h4>{s.title}</h4>{s.text&&<p>{s.text}</p>}{s.math&&<MathBlock>{s.math}</MathBlock>}</div></div>)}</div><div className="worked-answer"><span>Conclusion</span><MathBlock>{answer}</MathBlock></div></article>}

export type PracticeCardProblem={id:string;difficulty:string;prompt:string;hint:string;answer:string;solution:string}
export function PracticeProblemCard({problem,onAttempt,onSolved,solved=false}:{problem:PracticeCardProblem;onAttempt?:()=>void;onSolved?:()=>void;solved?:boolean}){const detailsId=`solution-${problem.id}`;return <article className="practice-problem-card"><div className="problem-meta"><span>Practice problem</span><b>{problem.difficulty}</b></div><MathBlock>{problem.prompt}</MathBlock><details onToggle={e=>{if((e.currentTarget as HTMLDetailsElement).open)onAttempt?.()}}><summary>Show hint</summary><p>{problem.hint}</p></details><details id={detailsId} onToggle={e=>{if((e.currentTarget as HTMLDetailsElement).open)onAttempt?.()}}><summary>Check solution</summary><MathBlock>{problem.answer}</MathBlock><p>{problem.solution}</p></details><button className={solved?'secondary solved-button':'primary'} onClick={onSolved}>{solved?'Solved ✓':'Mark as solved'}</button></article>}
