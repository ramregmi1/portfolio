'use client';
import {useEffect,useRef,useState} from 'react';
import {portfolio,githubHandle} from '@/data/portfolio';

type Profile = {public_repos:number;followers:number};
type Repo = {id:number;name:string;description:string|null;language:string|null;stargazers_count:number;updated_at:string;fork:boolean;archived:boolean};
export function GitHubRepos(){
 const [repos,setRepos]=useState<Repo[]>([]),[profile,setProfile]=useState<Profile|null>(null),[status,setStatus]=useState<'loading'|'ready'|'error'>('loading');
 useEffect(()=>{
  if(!githubHandle){setStatus('error');return}
  const controller=new AbortController();
  fetch('https://api.github.com/users/'+encodeURIComponent(githubHandle),{headers:{Accept:'application/vnd.github+json'},signal:controller.signal}).then(r=>r.ok?r.json():null).then((p:Profile|null)=>{if(p&&Number.isFinite(p.public_repos))setProfile(p)}).catch(()=>{});
  fetch('https://api.github.com/users/'+encodeURIComponent(githubHandle)+'/repos?sort=updated&direction=desc&per_page=100',{headers:{Accept:'application/vnd.github+json'},signal:controller.signal})
    .then(r=>{if(!r.ok)throw Error('GitHub unavailable');return r.json()})
    .then((data:unknown)=>{if(!Array.isArray(data))throw Error('Unexpected response');setRepos((data as Repo[]).filter(r=>!r.archived&&!r.fork&&typeof r.name==='string'));setStatus('ready')})
    .catch(()=>{if(!controller.signal.aborted)setStatus('error')});
  return()=>controller.abort();
 },[]);
 const languages=Object.entries(repos.reduce<Record<string,number>>((acc,repo)=>{if(repo.language)acc[repo.language]=(acc[repo.language]||0)+1;return acc},{})).sort((a,b)=>b[1]-a[1]);
 return <section className="section wrap" id="github"><div className="section-head"><div><p className="eyebrow">OPEN SOURCE</p><h2>Latest repositories.</h2></div><a className="button outline small" href={portfolio.github} target="_blank" rel="noopener noreferrer">View GitHub profile</a></div>
 {profile&&<div className="v3-github-stats"><article className="panel"><strong>{profile.public_repos}</strong><p>Public repositories</p></article><article className="panel"><strong>{profile.followers}</strong><p>Followers</p></article><article className="panel"><strong>{status==='ready'?repos.length:'…'}</strong><p>Recent public, non-fork repositories loaded</p></article></div>}
 {status==='ready'&&languages.length>0&&<div className="panel v3-language-panel"><h3>Primary languages in loaded repositories</h3>{languages.slice(0,8).map(([language,count])=><div className="v3-language-row" key={language}><span>{language}</span><progress value={count} max={repos.length}/><span>{count}</span></div>)}<p className="small-text">Counts by repository's primary language; not skill percentages.</p></div>}
 {status==='loading'&&<p role="status">Loading public repositories from GitHub…</p>}
 {status==='error'&&<div className="panel v3-fallback"><p>Live repository data is unavailable right now.</p><a href={portfolio.github} target="_blank" rel="noopener noreferrer">Explore repositories on GitHub →</a></div>}
 {status==='ready'&&(repos.length===0?<p>No recent public repositories returned. Visit the GitHub profile to explore.</p>:<div className="v3-repos">{repos.slice(0,6).map(repo=><article className="panel v3-repo" key={repo.id}><h3><a href={'https://github.com/'+encodeURIComponent(githubHandle)+'/'+encodeURIComponent(repo.name)} target="_blank" rel="noopener noreferrer">{repo.name} <span aria-hidden="true">↗</span></a></h3>{repo.description&&<p>{repo.description}</p>}<div className="v3-repo-meta">{repo.language&&<span className="chip">{repo.language}</span>}<span>★ {repo.stargazers_count}</span>{Number.isFinite(Date.parse(repo.updated_at))&&<time dateTime={repo.updated_at}>Updated {new Intl.DateTimeFormat('en',{year:'numeric',month:'short'}).format(new Date(repo.updated_at))}</time>}</div></article>)}</div>)}
 </section>
}
export function Credentials(){
 return <section className="section wrap" id="credentials"><div className="section-head"><div><p className="eyebrow">BACKGROUND</p><h2>Education &amp; certification.</h2></div></div><div className="v3-credentials"><article className="panel v3-credential"><div className="v3-credential-icon" aria-hidden="true">CS</div><div><p className="panel-label">EDUCATION · IN PROGRESS</p><h3>BSc. CSIT</h3><p>Bachelor of Science in Computer Science and Information Technology</p><p>Nepalaya College, Kalanki, Kathmandu</p></div></article><article className="panel v3-credential"><div className="v3-credential-icon" aria-hidden="true">W3</div><div><p className="panel-label">CERTIFICATE</p><h3>Certified React Developer</h3><p>W3Schools · Advanced level · June 16, 2025</p><p className="small-text">Issued to Ram Prasad Regmi</p><div className="v3-project-links"><a className="button outline small" href="https://verify.w3schools.com/1Q188PQU4U" target="_blank" rel="noopener noreferrer">Verify certificate ↗</a><a className="button outline small" href="/portfolio-v3/react-certificate.pdf" target="_blank" rel="noopener noreferrer">View certificate PDF</a></div></div></article></div></section>
}
const notes=[
 {title:'How Dijkstra’s algorithm finds a shortest path',tag:'C · DSA',content:'Start with distance zero at a source node and infinity elsewhere. Repeatedly choose the unvisited node with the smallest tentative distance and relax its outgoing edges. Track each predecessor to reconstruct the final path. Nonnegative weights are required.'},
 {title:'Comparing CPU scheduling policies',tag:'C++ · OS',content:'FCFS uses arrival order; non-preemptive SJF chooses the shortest available job; Round Robin distributes time in fixed slices. Compare their waiting and turnaround times using the same simulated workload.'},
 {title:'Building safer PHP forms',tag:'PHP · SQL',content:'Validate input on the server, use prepared SQL statements instead of concatenating input, escape data before HTML rendering, and use CSRF tokens for state-changing requests. Add authentication and authorization before public deployment.'}
];
export function LearningNotes(){
 return <section id="notes" className="section wrap"><div className="section-head"><div><p className="eyebrow">STUDY NOTES</p><h2>Concepts behind the code.</h2></div><p className="section-note">Learning references for the guided projects.</p><a className="button outline small" href="/blog/">Developer notes ↗</a></div><div className="v3-notes">{notes.map(note=><details className="panel v3-note" key={note.title}><summary><span><span className="panel-label">{note.tag}</span><strong>{note.title}</strong></span><span className="v3-note-plus" aria-hidden="true">+</span></summary><p>{note.content}</p></details>)}</div></section>
}
export function CommandPalette(){
 const dialog=useRef<HTMLDialogElement>(null), opener=useRef<HTMLElement|null>(null),input=useRef<HTMLInputElement>(null);
 const [query,setQuery]=useState('');
 const actions=[['Home','#home'],['About','#about'],['Skills','#skills'],['Projects','#projects'],['GitHub repositories','#github'],['Education and certification','#credentials'],['Learning notes','#notes'],['Resume','#resume'],['Contact','#contact']];
 if(portfolio.resume)actions.push(['Download CV',portfolio.resume]);
 const results=actions.filter(([name])=>name.toLowerCase().includes(query.toLowerCase()));
 const open=()=>{if(dialog.current?.open)return;opener.current=document.activeElement instanceof HTMLElement?document.activeElement:null;setQuery('');dialog.current?.showModal();input.current?.focus()};
 useEffect(()=>{const shortcut=(e:KeyboardEvent)=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();open()}};window.addEventListener('keydown',shortcut);return()=>window.removeEventListener('keydown',shortcut)},[]);
 const navigate=(href:string)=>{dialog.current?.close();if(href.startsWith('#'))location.hash=href;else{const a=document.createElement('a');a.href=href;a.download='';a.click()}};
 return <><button type="button" className="v3-command-trigger" aria-label="Quick navigation (Ctrl+K)" onClick={open}>Quick navigation <kbd>Ctrl K</kbd></button><dialog className="v3-command-dialog" ref={dialog} aria-labelledby="v3-command-title" onClose={()=>opener.current?.focus()} onClick={e=>{if(e.target===e.currentTarget)e.currentTarget.close()}}><div className="v3-command-inner"><div className="dialog-top"><h2 id="v3-command-title">Quick navigation</h2><button className="icon-button" onClick={()=>dialog.current?.close()} aria-label="Close">×</button></div><input ref={input} value={query} placeholder="Find a section…" aria-label="Find a section" onChange={e=>setQuery(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&results.length){e.preventDefault();navigate(results[0][1])}}}/><div className="v3-command-list">{results.map(([name,href])=><button key={name} type="button" onClick={()=>navigate(href)}>{name}<span aria-hidden="true">→</span></button>)}{results.length===0&&<p>No matching sections.</p>}</div></div></dialog></>
}
const marks:Record<string,string>={'c':'C','c++':'C++','javascript':'JS','html':'HTML','css':'CSS','php':'PHP','mysql':'SQL','sql':'SQL','git':'Git','github':'GH','react':'R','next.js':'N','typescript':'TS','npm':'npm','powershell':'PS','bootstrap':'B','jquery':'jQ','xml':'XML','json':'JSON','ajax':'AJAX'};
export function SkillTags({items}:{items:string[]}){
 return items.length?<div className="v3-skill-tags">{items.map(item=><span className="v3-skill-tag" key={item}>{marks[item.toLowerCase()]&&<span className="v3-tech-mark" aria-hidden="true">{marks[item.toLowerCase()]}</span>}{item}</span>)}</div>:<p className="small-text">Details to be added</p>
}
