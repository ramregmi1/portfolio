'use client';
import {useRef,useState,type FormEvent} from 'react';
import {portfolio} from '@/data/portfolio';

export default function ServerContactForm(){
 const [sending,setSending]=useState(false),[notice,setNotice]=useState<{kind:'success'|'error';text:string}|null>(null);
 const busy=useRef(false);
 const submit=async(e:FormEvent<HTMLFormElement>)=>{
  e.preventDefault();
  if(busy.current)return;
  const form=e.currentTarget, data=new FormData(form);
  const payload=Object.fromEntries(['name','email','subject','message','website'].map(key=>[key,String(data.get(key)??'')]));
  busy.current=true;setSending(true);setNotice(null);
  try{
   const response=await fetch('/api/contact/',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:AbortSignal.timeout(20000)});
   const result=await response.json();
   if(!response.ok)throw Error(typeof result.message==='string'?result.message:'Unable to send your message.');
   setNotice({kind:'success',text:result.message||'Your message has been saved to my private inbox.'});form.reset();
  }catch(error){
   setNotice({kind:'error',text:error instanceof Error&&error.name!=='TimeoutError'&&error.name!=='AbortError'&&error.name!=='SyntaxError'&&error.name!=='TypeError'?error.message:'Unable to send your message right now. Please try again or email me directly.'});
  }finally{busy.current=false;setSending(false)}
 };
 return <form className="panel contact-form" onSubmit={submit} aria-busy={sending}>
  <h3>Send a message</h3>
  <div className="field-row"><label>Your name<input name="name" autoComplete="name" required minLength={2} maxLength={100} placeholder="Your name"/></label><label>Email address<input name="email" type="email" autoComplete="email" required maxLength={254} placeholder="you@example.com"/></label></div>
  <label>Subject<input name="subject" required minLength={3} maxLength={120} placeholder="What's on your mind?"/></label>
  <label>Message<textarea name="message" required minLength={10} maxLength={3000} rows={5} placeholder="Tell me a little about your idea..."/></label>
  <div className="contact-honeypot" aria-hidden="true"><label>Leave blank<input name="website" tabIndex={-1} autoComplete="off"/></label></div>
  <p className="small-text">Your message is saved in my private inbox so I can reply by email. Please don't include passwords or sensitive information.</p>
  <button className="button primary" type="submit" disabled={sending}>{sending?'Sending…':'Send message'}</button>
  {notice&&<p className={'contact-notice '+notice.kind} role={notice.kind==='error'?'alert':'status'}>{notice.text}</p>}
  {portfolio.email&&<a className="small-text" href={'mailto:'+portfolio.email}>Prefer email? Contact me directly →</a>}
 </form>
}
