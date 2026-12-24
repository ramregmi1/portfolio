'use client';

import {useMemo,useRef,useState} from 'react';
import {portfolio,type Project} from '@/data/portfolio';

const sourceSlugs:Record<string,string>={
 'Graph Route Engine':'route-engine','CPU Scheduling Simulator':'cpu-scheduler','Algorithm Lab':'algorithm-lab',
 'Campus Issue Tracker':'issue-tracker','Student Records Manager':'student-records','Library Book Manager':'library-manager',
 'Study Planner':'study-planner','Course Notes Manager':'course-notes'
};
const sourceFiles:Record<string,string>={
 'Graph Route Engine':'/advanced-csit/route-engine.zip','CPU Scheduling Simulator':'/advanced-csit/cpu-scheduler.zip','Algorithm Lab':'/advanced-csit/algorithm-lab.zip',
 'Campus Issue Tracker':'/advanced-csit/issue-tracker.zip','Student Records Manager':'/csit-projects/student-records.zip','Library Book Manager':'/csit-projects/library-manager.zip',
 'Course Notes Manager':'/csit-projects/course-notes.zip'
};
function repo(p:Project){return p.github||(sourceSlugs[p.title]?'https://github.com/ramregmi1/portfolio/tree/main/project-source/'+sourceSlugs[p.title]:'')}
function download(p:Project){const value='source' in p&&typeof p.source==='string'?p.source:'';return value||sourceFiles[p.title]||''}
function guided(p:Project){return Boolean(sourceSlugs[p.title])||p.category.toLowerCase().includes('practice')}
function Metric({value,label}:{value:string;label:string}){return <div className="mp-metric"><strong>{value}</strong><small>{label}</small></div>}
function Top({label,right}:{label:string;right:string}){return <div className="mp-preview-top"><span>{label}</span><span>{right}</span></div>}
function Preview({p}:{p:Project}){
 if(p.image)return <div className="mp-preview mp-image"><img src={p.image} alt={p.title+' preview'} loading="lazy"/></div>;
 switch(p.title){
 case 'Graph Route Engine':return <div className="mp-preview mp-route" aria-label="Example route: Campus, Library, Lab, Cafeteria, Station. Cost 10, four edges."><Top label="GRAPH ROUTING" right="TESTED RUN"/><div className="mp-route-flow">{['Campus','Library','Lab','Cafe','Station'].map((name,i)=><div className={'mp-node '+(i===4?'mp-node-end':'')} key={name}><i/><span>{name}</span></div>)}</div><div className="mp-metric-row"><Metric value="10" label="Route cost"/><Metric value="4" label="Edges traversed"/></div></div>;
 case 'CPU Scheduling Simulator':return <div className="mp-preview mp-cpu" aria-label="Round Robin scheduling example"><Top label="ROUND ROBIN" right="TESTED RUN"/><div className="mp-gantt">{[['P1',2],['P2',2],['P3',1],['P1',2],['P2',1],['P1',1],['P4',2]].map(([id,n],i)=><div key={i} className={'mp-process '+id} style={{flex:Number(n)}}>{id}</div>)}</div><div className="mp-gantt-scale"><span>0</span><span>Simulated time</span><span>11</span></div><div className="mp-metric-row"><Metric value="2.75" label="Avg. waiting"/><Metric value="5.50" label="Avg. turnaround"/></div></div>;
 case 'Algorithm Lab':return <div className="mp-preview mp-sort" aria-label="Illustrative sorting data visualization"><Top label="SORTING VISUALIZER" right="SAMPLE ARRAY"/><div className="mp-sort-bars">{[36,74,48,92,60,28,81,50,100,65,40,87].map((h,i)=><i key={i} style={{height:h+'%'}} className={i===3||i===4?'mp-compare':''}/>)}</div><div className="mp-preview-caption">Bubble · Insertion · Selection</div></div>;
 case 'Study Planner':return <div className="mp-preview mp-planner"><Top label="STUDY PLANNER" right="SAMPLE DATA"/><div className="mp-task done"><i>✓</i><span>Review C arrays</span><small>Done</small></div><div className="mp-task"><i/><span>Practice JavaScript</span><small>Pending</small></div><div className="mp-progress"><i/></div><div className="mp-preview-caption">1 of 2 tasks complete</div></div>;
 case 'Campus Issue Tracker':return <div className="mp-preview mp-issues"><Top label="ISSUE DASHBOARD" right="SAMPLE DATA"/><div className="mp-issue-stats"><Metric value="2" label="Open"/><Metric value="1" label="In progress"/><Metric value="1" label="Resolved"/></div><div className="mp-issue-line"><span>Improve form validation</span><small className="mp-high">High</small></div><div className="mp-issue-line"><span>Update project documentation</span><small className="mp-mid">Medium</small></div></div>;
 case 'Course Notes Manager':return <div className="mp-preview mp-notes"><Top label="COURSE NOTES" right="SAMPLE DATA"/><div className="mp-note-tile"><span className="mp-note-dot"/> <div><strong>Database normalization</strong><small>DBMS · Study notes</small></div></div><div className="mp-note-tile"><span className="mp-note-dot"/> <div><strong>PHP forms &amp; SQL</strong><small>Web technology · Lab</small></div></div></div>;
 case 'Student Records Manager':return <div className="mp-preview mp-records"><Top label="STUDENT RECORDS" right="TESTED RUN"/><div className="mp-metric-row"><Metric value="1" label="Records"/><Metric value="85.00" label="Average mark"/></div><div className="mp-issue-line"><span>Ram</span><strong>85 / 100</strong></div><div className="mp-preview-caption">C structures &amp; arrays</div></div>;
 case 'Library Book Manager':return <div className="mp-preview mp-library"><Top label="LIBRARY MANAGER" right="TESTED RUN"/><div className="mp-book"><div className="mp-book-cover">B</div><div><strong>Book</strong><small>Borrow / return tracking</small><span className="mp-book-status">Borrowed</span></div></div><div className="mp-preview-caption">Classes · Object state · C++</div></div>;
 case 'Personal Developer Portfolio':return <div className="mp-preview mp-personal"><Top label="PERSONAL WEBSITE" right="PORTFOLIO"/><div className="mp-personal-content"><div><span>BSc. CSIT · Developer</span><strong>Ram Prasad<br/>Remi<span>.</span></strong><small>Skills · Projects · CV</small></div><div className="mp-rpr">RPR.</div></div></div>;
 default:return <div className="mp-preview mp-generic"><Top label={p.category} right={p.placeholder?'PLANNED':'PROJECT'}/><strong>{p.title}</strong><div className="mp-preview-caption">{p.stack.slice(0,3).join(' · ')}</div></div>;
 }
}
export default function ModernProjects(){
 const [filter,setFilter]=useState('All'),[query,setQuery]=useState(''),[selected,setSelected]=useState<Project|null>(null);
 const dialog=useRef<HTMLDialogElement>(null),opener=useRef<HTMLButtonElement|null>(null);
 const categories=['All',...new Set(portfolio.projects.map(p=>p.category))];
 const shown=useMemo(()=>portfolio.projects.filter(p=>!p.placeholder&&(filter==='All'||p.category===filter)&&[p.title,p.description,p.category,...p.stack].join(' ').toLowerCase().includes(query.trim().toLowerCase())),[filter,query]);
 // Keep planned entries visible only if the user actually has no implemented project entries.
 const planned=portfolio.projects.every(p=>p.placeholder);
 const visible=planned?portfolio.projects.filter(p=>(filter==='All'||p.category===filter)&&p.title.toLowerCase().includes(query.trim().toLowerCase())):shown;
 function open(p:Project,button:HTMLButtonElement){opener.current=button;setSelected(p);dialog.current?.showModal()}
 return <div className="mp-showcase">
  <div className="mp-toolbar"><div className="mp-filters" role="group" aria-label="Filter projects">{categories.filter(c=>c==='All'||planned||portfolio.projects.some(p=>p.category===c&&!p.placeholder)).map(c=><button key={c} type="button" aria-pressed={filter===c} className={filter===c?'mp-active':''} onClick={()=>setFilter(c)}>{c}</button>)}</div><input className="mp-search" placeholder="Search projects..." aria-label="Search projects" value={query} onChange={e=>setQuery(e.target.value)}/></div>
  <div className="mp-grid">{visible.map(p=><article className="mp-card" key={p.title}><Preview p={p}/><div className="mp-body"><div className="mp-meta"><span>{p.category}</span>{guided(p)&&p.category!=='Guided practice'&&<small>Guided practice</small>}{p.placeholder&&<small>Planned</small>}</div><h3>{p.title}</h3><p className="mp-description">{p.description}</p><div className="mp-stack" aria-label="Technologies">{p.stack.map(t=><span key={t}>{t}</span>)}</div><div className="mp-actions">
   {p.demo?<a className="mp-primary" href={p.demo} target="_blank" rel="noopener noreferrer">Live demo <span aria-hidden="true">↗</span></a>:repo(p)?<a className="mp-primary" href={repo(p)} target="_blank" rel="noopener noreferrer">Browse code <span aria-hidden="true">↗</span></a>:download(p)?<a className="mp-primary" href={download(p)} download>Source code ↓</a>:null}
   {p.demo&&repo(p)&&<a className="mp-secondary" href={repo(p)} target="_blank" rel="noopener noreferrer">Code</a>}
   <button className="mp-secondary mp-detail" onClick={e=>open(p,e.currentTarget)}>Details <span aria-hidden="true">→</span></button>
  </div></div></article>)}</div>
  {visible.length===0&&<div className="mp-empty"><p>No projects match your search.</p><button type="button" className="mp-secondary" onClick={()=>{setQuery('');setFilter('All')}}>Clear filters</button></div>}
  <p className="mp-footnote">Guided projects are learning examples; sample previews are labeled and do not represent fabricated achievements.</p>
  <dialog ref={dialog} className="mp-dialog" aria-labelledby="mp-project-title" onClose={()=>opener.current?.focus()} onClick={e=>{if(e.target===e.currentTarget)e.currentTarget.close()}}>
   {selected&&<div className="mp-dialog-content"><div className="mp-dialog-top"><span className="mp-meta">{selected.category}</span><button className="mp-secondary" type="button" onClick={()=>dialog.current?.close()} aria-label="Close project details">×</button></div><h2 id="mp-project-title">{selected.title}</h2><p>{selected.description}</p><div className="mp-stack">{selected.stack.map(t=><span key={t}>{t}</span>)}</div>{selected.problem&&<section><h3>Problem &amp; approach</h3><p>{selected.problem}</p></section>}{selected.contribution&&<section><h3>Contribution</h3><p>{selected.contribution}</p></section>}{selected.lessons&&<section><h3>Learning concepts</h3><p>{selected.lessons}</p></section>}{guided(selected)&&!selected.demo&&<p className="mp-footnote">This guided program runs locally. Follow the setup instructions in its source folder.</p>}<div className="mp-actions">{selected.demo&&<a className="mp-primary" href={selected.demo} target="_blank" rel="noopener noreferrer">Live demo ↗</a>}{repo(selected)&&<a className="mp-secondary" href={repo(selected)} target="_blank" rel="noopener noreferrer">Browse code ↗</a>}{download(selected)&&<a className="mp-secondary" href={download(selected)} download>Download source ↓</a>}</div></div>}
  </dialog>
 </div>
}
