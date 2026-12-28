// Pure functions for matching, evidence-based drafting and safe parsing.
import {createHash} from 'node:crypto';
export const SKILLS=['C','C++','JavaScript','TypeScript','HTML','CSS','React','Next.js','PHP','MySQL','SQL','Git','GitHub','Node.js','Python','Java','Laravel','Vue','Angular','Docker','AWS','PostgreSQL','MongoDB','REST','GraphQL','Tailwind','Bootstrap','jQuery','Linux','Flutter','Dart','Redis','Kubernetes','Go','Rust','C#','.NET','Figma','PowerShell','npm'];
export const DEFAULT_PROFILE={
 name:'Ram Prasad Remi',education:'BSc. CSIT in progress, Nepalaya College, Kalanki, Kathmandu',
 skills:['Next.js','React','TypeScript','CSS','Git','GitHub','npm','PowerShell'],
 cv_summary:'Student developer interested in web development, software projects and practical problem-solving. Learning through hands-on projects and seeking internship and entry-level opportunities. W3Schools React certificate. Project technologies and development tools are learning exposure, not professional employment.',
 portfolio_url:'https://ram-prasad-remi-portfolio.vercel.app/',github_url:'https://github.com/ramregmi1',linkedin_url:'https://www.linkedin.com/in/ram-undefined-0724b5456/',
 verified:false
};
export const sha=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
export const clean=(x,max=500)=>String(x??'').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g,'').trim().slice(0,max);
export function plain(value,max=10000){
 return clean(String(value??'').replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi,' ').replace(/<[^>]+>/g,' ').replace(/&(?:nbsp|amp|lt|gt|quot|#39);/gi,e=>({'&nbsp;':' ','&amp;':'&','&lt;':'<','&gt;':'>','&quot;':'"','&#39;':"'"})[e.toLowerCase()]||' ').replace(/\s+/g,' '),max);
}
export function safeUrl(value){
 try{const u=new URL(String(value));if(u.protocol!=='https:'||u.username||u.password||u.port||!u.hostname.includes('.')||/^(localhost|127\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.)/i.test(u.hostname))return null;
 for(const k of [...u.searchParams.keys()])if(/^utm_|^(ref|source|fbclid|gclid)$/i.test(k))u.searchParams.delete(k);u.hash='';return u.href.slice(0,2000);
 }catch{return null}
}
export const emailOk=(v)=>typeof v==='string'&&v.length<=254&&/^[A-Z0-9._%+\-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(v)&&!v.includes('..');
export const day=(tz='Asia/Kathmandu',now=new Date())=>new Intl.DateTimeFormat('en-CA',{timeZone:tz,year:'numeric',month:'2-digit',day:'2-digit'}).format(now);
const escaped=s=>s.replace(/[.*+?^$${}()|[\]\\]/g,'\\$&');
const has=(text,word)=>new RegExp('(^|[^a-z0-9+#])'+escaped(word)+'(?=$|[^a-z0-9+#])','i').test(text);
const alias={JavaScript:['JS'],TypeScript:['TS'],'Next.js':['NextJS'],React:['ReactJS','React.js'],'C++':['CPP'],'Node.js':['NodeJS'],'PostgreSQL':['Postgres']};
const mentions=(text,skill)=>[skill,...(alias[skill]||[])].some(w=>has(text,w));
export const extractSkills=text=>SKILLS.filter(s=>mentions(text,s));
export function matchJob(job,profile,prefs,ai=[]){
 const title=job.title||'',desc=job.description||'',all=title+' '+desc;
 const skills=extractSkills(all); // AI suggestions are displayed but cannot change automated qualification.
 const known=(profile.skills||[]).map(x=>x.toLowerCase());
 const matched=skills.filter(s=>known.includes(s.toLowerCase()));
 const missing=skills.filter(s=>!known.includes(s.toLowerCase()));
 const flags=[];
 const words=title.toLowerCase().replace(/[^a-z0-9+#]+/g,' ');
 const preferred=(prefs.titles||[]).some(t=>{const key=t.toLowerCase().replace(/[^a-z0-9+#]+/g,' ');return words.includes(key)||key.includes(words)&&words.length>5});
 const junior=/\b(intern(?:ship)?|junior|entry[ -]level|graduate|trainee|fresher)\b/i.test(all);
 const senior=/\b(senior|staff|principal|lead|manager|director|architect)\b/i.test(title);
 const yrs=[...all.matchAll(/\b(\d+)\s*(?:[-–]\s*\d+\s*)?\+?\s*(?:years?|yrs?)\s*(?:of\s+)?(?:professional\s+)?experience/gi)].map(x=>Number(x[1]));
 const years=yrs.length?Math.max(...yrs):null;
 const requiredExperience=senior||years!==null&&years>=2;
 const loc=job.location||'';
 const country=(prefs.locations||[]).filter(l=>l.toLowerCase()!=='remote').some(l=>has(loc,l));
 const remote=/\bremote\b/i.test(loc+' '+job.employment_type);
 const global=/\b(worldwide|anywhere|global|nepal|asia)\b/i.test(loc);
 const locationOk=country||Boolean(prefs.remote_ok&&remote&&global);
 const type=(job.employment_type||'').toLowerCase();
 const typeOk=(prefs.types||[]).some(t=>type.includes(t.toLowerCase())||t==='entry-level'&&junior||t==='internship'&&/intern/i.test(title));
 const degreeRequired=/\b(?:completed|earned|must have|minimum of (?:a|an))\s+(?:a\s+)?(?:bachelor'?s|degree)|\b(?:bachelor'?s|degree)\s+(?:is\s+)?required/i.test(desc);
 const suspicious=/\b(?:upfront (?:fee|payment)|pay (?:an? |the )?(?:registration|training|application) fee|send (?:your )?(?:bank details|password|otp)|purchase gift cards|crypto deposit)\b/i.test(desc);
 if(!preferred)flags.push('Outside preferred role titles');
 if(requiredExperience)flags.push('Experience or seniority above confirmed student profile');
 if(!locationOk)flags.push('Location/remote eligibility needs verification');
 if(!skills.length)flags.push('Required technical skills unclear');
 if(missing.length)flags.push('Some mentioned technologies are not in confirmed CV skills');
 if(!typeOk)flags.push('Employment type needs verification');
 if(degreeRequired)flags.push('Completed degree may be required; BSc is in progress');
 if(suspicious)flags.push('Potential payment or sensitive-data request; inspect original source');
 if((prefs.excluded_companies||[]).some(x=>x.toLowerCase()===String(job.company||'').toLowerCase()))flags.push('Company excluded');
 if(!profile.verified)flags.push('CV profile not confirmed');
 if(job.deadline&&job.deadline<day())flags.push('Application deadline has passed');
 if(!safeUrl(job.url))flags.push('Invalid source link');
 const points={role:preferred?20:0,technical:skills.length?Math.round(40*matched.length/skills.length):0,experience:requiredExperience?0:junior||years===0?15:8,location:locationOk?15:0,employment:typeOk?5:0,education:degreeRequired?0:5};
 let score=Object.values(points).reduce((s,x)=>s+x,0);
 if(flags.length) score=Math.min(score,79);
 const explanation='Role '+points.role+'/20 · documented skill terms '+points.technical+'/40 · experience '+points.experience+'/15 · location '+points.location+'/15 · employment type '+points.employment+'/5 · education '+points.education+'/5. '+(flags.length?'Review required: '+flags.join('; ')+'.':'No deterministic blockers found; verify the listing before applying.')+' Keyword evidence only; not a hiring probability.';
 return {score,explanation,matched,missing,flags,ai_requirements:ai};
}
export function jobFingerprint(job,profile,prefs){
 return sha([job.title,job.description,job.company,job.url,job.location,job.employment_type,job.deadline,profile,prefs]);
}
export function draftApplication(job,profile,match){
 const name=clean(profile.name,120).replace(/\s+/g,' '), title=clean(job.title,150).replace(/\s+/g,' '), company=clean(job.company,120).replace(/\s+/g,' ');
 const relevant=match.matched.filter(s=>(profile.skills||[]).some(x=>x.toLowerCase()===s.toLowerCase())).slice(0,6);
 const evidence=relevant.length?'My hands-on learning and portfolio include exposure to '+relevant.join(', ')+'. ':'I am building practical software development experience through coursework and hands-on projects. ';
 const links=[profile.portfolio_url,profile.github_url,profile.linkedin_url].map(safeUrl).filter(Boolean);
 const body='Dear '+company+' recruitment team,\n\nI am writing to apply for the '+title+' opportunity. My current education is '+clean(profile.education,400)+'. I am seeking to develop my skills in a practical team environment. '+evidence+'I would welcome the opportunity to discuss how my learning and project work relate to this role.\n\nPlease find my CV attached. You can explore my work at:\n'+links.join('\n')+'\n\nThank you for your consideration.\n\nBest regards,\n'+name;
 return {subject:'Application: '+title+' — '+name,body,cover_letter:body};
}
export function classifyReply(text){
 const s=String(text||'');
 if(/\b(unfortunately|not selected|not moving forward|unsuccessful|regret to inform)\b/i.test(s))return 'Rejected';
 if(/\b(job offer|offer letter|offer you the position)\b/i.test(s))return 'Job offer';
 if(/\b(interview|schedule a call)\b/i.test(s))return 'Interview invitation';
 if(/\b(technical assessment|coding test|take.home|assignment)\b/i.test(s))return 'Technical assessment';
 if(/\b(shortlisted|shortlist)\b/i.test(s))return 'Shortlisted';
 if(/\b(additional information|provide (?:your|more)|additional documents)\b/i.test(s))return 'Additional information required';
 if(/\b(under review|reviewing your)\b/i.test(s))return 'Under review';
 if(/\b(received your application|thank you for applying|application received)\b/i.test(s))return 'Application acknowledged';
 return 'Unknown response';
}
export function replyDraft(kind){return kind==='Interview invitation'?'Thank you for the invitation. I appreciate the opportunity. I will review the proposed details and confirm my availability shortly.':kind==='Rejected'?'Thank you for your consideration and for letting me know. I appreciate the opportunity to apply.':'Thank you for your update. I appreciate your time and will review the information before responding further.'}
export function mimeMessage({to,subject,body,pdf}){
 if(!emailOk(to)||/[\r\n]/.test(subject)||!body)throw Error('invalid_message');
 const enc=s=>Buffer.from(s,'utf8').toString('base64');
 const wrap=s=>s.match(/.{1,76}/g)?.join('\r\n')||'';
 const headers=['To: '+to,'Subject: =?UTF-8?B?'+enc(subject)+'?=','MIME-Version: 1.0'];
 if(!pdf)return Buffer.from([...headers,'Content-Type: text/plain; charset=UTF-8','Content-Transfer-Encoding: base64','',wrap(enc(body))].join('\r\n')).toString('base64url');
 if(!Buffer.isBuffer(pdf)||pdf.length>2097152||pdf.subarray(0,5).toString()!=='%PDF-')throw Error('invalid_cv');
 const boundary='rpr_'+sha([to,subject,Date.now()]).slice(0,24);
 return Buffer.from([...headers,'Content-Type: multipart/mixed; boundary="'+boundary+'"','','--'+boundary,'Content-Type: text/plain; charset=UTF-8','Content-Transfer-Encoding: base64','',wrap(enc(body)),'--'+boundary,'Content-Type: application/pdf; name="CV.pdf"','Content-Disposition: attachment; filename="CV.pdf"','Content-Transfer-Encoding: base64','',wrap(pdf.toString('base64')),'--'+boundary+'--',''].join('\r\n')).toString('base64url');
}
