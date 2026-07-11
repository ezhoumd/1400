import { topics } from './data'

export type QuizAnswer={problemId:string;topicId:string;response:string;correct:boolean;seconds:number}
export type QuizAttempt={id:string;date:string;score:number;total:number;duration:number;timed:boolean;topics:string[];answers:QuizAnswer[]}
export type ProblemEvent={id:string;problemId:string;topicId:string;correct:boolean;at:string;seconds:number;source:'practice'|'topic'|'quiz'}
export type Mistake={id:string;problem:string;note:string;topic:string;date:string;resolved:boolean;sourceId?:string}
export type AppStore={completed:string[];attempted:string[];correct:string[];mistakes:Mistake[];streak:number;goal:number;examChecks:string[];quizAttempts:QuizAttempt[];bookmarks:string[];needsReview:string[];weakTopics:string[];timeByTopic:Record<string,number>;problemHistory:ProblemEvent[];activityDates:string[];readinessHistory:{date:string;score:number}[]}

export const initialStore:AppStore={completed:[],attempted:[],correct:[],mistakes:[],streak:0,goal:5,examChecks:[],quizAttempts:[],bookmarks:[],needsReview:[],weakTopics:[],timeByTopic:{},problemHistory:[],activityDates:[],readinessHistory:[]}

export function migrateStore(raw:unknown):AppStore{const value=raw&&typeof raw==='object'?raw as Partial<AppStore>:{};return{...initialStore,...value,timeByTopic:{...initialStore.timeByTopic,...(value.timeByTopic||{})},problemHistory:Array.isArray(value.problemHistory)?value.problemHistory:[],activityDates:Array.isArray(value.activityDates)?value.activityDates:[],weakTopics:Array.isArray(value.weakTopics)?value.weakTopics:[],readinessHistory:Array.isArray(value.readinessHistory)?value.readinessHistory:[]}}
export function dayKey(date=new Date()){return date.toISOString().slice(0,10)}
export function activityDates(dates:string[]){return [...new Set([...dates,dayKey()])].sort()}
export function streakFromDates(dates:string[]){const set=new Set(dates);let streak=0;const cursor=new Date();if(!set.has(dayKey(cursor))){cursor.setDate(cursor.getDate()-1);if(!set.has(dayKey(cursor)))return 0}while(set.has(dayKey(cursor))){streak++;cursor.setDate(cursor.getDate()-1)}return streak}

const topicWeights:Record<string,number>={taylor:1.7,sequences:1.55,power:1.55,de:1.4,techniques:1.4,applications:1.3,probability:1.25,improper:1,growth:.85,geometry:.55,linear:.55,strategy:.65}
export type TopicReadiness={id:string;score:number;attempts:number;accuracy:number;minutes:number;mistakes:number;weight:number}
export function calculateReadiness(data:AppStore){
  const now=Date.now();const rows:TopicReadiness[]=topics.map(topic=>{const events=data.problemHistory.filter(e=>e.topicId===topic.id);let earned=0,possible=0;for(const e of events){const ageDays=Math.max(0,(now-new Date(e.at).getTime())/86400000);const recency=Math.max(.22,Math.exp(-ageDays/35));possible+=recency;earned+=(e.correct?1:0)*recency}const accuracy=possible?earned/possible:.45;const completed=data.completed.includes(topic.id);const minutes=(data.timeByTopic[topic.id]||0)/60;const mistakes=data.mistakes.filter(m=>!m.resolved&&(m.topic===topic.title||m.sourceId?.includes(topic.id))).length;const evidence=Math.min(1,events.length/5);let score=completed?20:0;score+=(accuracy*evidence+(1-evidence)*.45)*60;score+=Math.min(10,minutes/30*10);score-=Math.min(18,mistakes*4);if(data.weakTopics.includes(topic.id))score-=4;return{id:topic.id,score:Math.round(Math.max(0,Math.min(100,score))),attempts:events.length,accuracy:Math.round(accuracy*100),minutes:Math.round(minutes),mistakes,weight:topicWeights[topic.id]||.7}});
  const weighted=rows.reduce((s,r)=>s+r.score*r.weight,0)/rows.reduce((s,r)=>s+r.weight,0);const recentFull=data.quizAttempts.filter(a=>a.timed&&a.total>=8).slice(0,3);const fullBonus=recentFull.length?Math.min(8,recentFull.reduce((s,a)=>s+a.score/a.total,0)/recentFull.length*8):0;const score=Math.round(Math.max(0,Math.min(100,weighted+fullBonus)));return{score,estimatedFinal:Math.round(score/100*8*10)/10,topics:rows.sort((a,b)=>b.score-a.score),strongest:rows.filter(r=>r.attempts>0||data.completed.includes(r.id)).slice(0,3),weakest:[...rows].sort((a,b)=>a.score-b.score).slice(0,3)}
}

export function withActivity(data:AppStore,patch:Partial<AppStore>):AppStore{const dates=activityDates(data.activityDates);return{...data,...patch,activityDates:dates,streak:streakFromDates(dates)}}
