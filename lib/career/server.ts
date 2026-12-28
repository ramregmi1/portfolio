import 'server-only';
import {cookies} from 'next/headers';

export const SESSION='rpr_career_session';
export type Row=Record<string,unknown>;
export type User={id:string;email?:string};
export class CareerError extends Error{constructor(public code:string,public status=400){super(code)}}
export function config(){
 const base=process.env.CAREER_SUPABASE_URL?.replace(/\/$/,'');
 const key=process.env.CAREER_SUPABASE_ANON_KEY;
 const owner=process.env.CAREER_OWNER_ID;
 if(!base||!/^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(base)||!key||!owner||!/^[-0-9a-f]{36}$/i.test(owner))return null;
 return {base,key,owner};
}
export const text=(value:unknown,max=120)=>typeof value==='string'?value.trim().replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g,'').slice(0,max):'';
export const str=(r:Row|undefined,k:string)=>text(r?.[k],12000);
export const num=(r:Row|undefined,k:string)=>typeof r?.[k]==='number'?r[k] as number:0;
export const arr=(r:Row|undefined,k:string)=>Array.isArray(r?.[k])?(r[k] as unknown[]).filter(x=>typeof x==='string') as string[]:[];
export function url(value:unknown){
 try{const u=new URL(String(value));if(u.protocol!=='https:'||u.username||u.password||u.port||!u.hostname.includes('.')||/^(localhost|127\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.)/.test(u.hostname))return '';
 for(const k of [...u.searchParams.keys()])if(/^utm_|^(ref|source|fbclid|gclid)$/i.test(k))u.searchParams.delete(k);u.hash='';return u.href.length<=2000?u.href:'';}catch{return ''}
}
export const validEmail=(v:string)=>v.length<=254&&/^[A-Z0-9._%+\-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(v)&&!v.includes('..');
export const validId=(s:string)=>/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);
export const split=(v:unknown)=>[...new Set(text(v,3000).split(/[,\n]/).map(s=>text(s,120)).filter(Boolean))].slice(0,40);
export async function call(path:string,token:string,options:RequestInit={}){
 const cfg=config();if(!cfg)throw new CareerError('configuration_required',503);
 const r=await fetch(cfg.base+path,{...options,cache:'no-store',redirect:'error',signal:AbortSignal.timeout(10000),headers:{apikey:cfg.key,...(token?{Authorization:'Bearer '+token}:{}),'Content-Type':'application/json',...options.headers}});
 if(!r.ok)throw new CareerError('service_request_failed',r.status);
 return r;
}
export async function login(email:string,password:string){
 const cfg=config();if(!cfg)throw new CareerError('configuration_required',503);
 const response=await call('/auth/v1/token?grant_type=password','',{method:'POST',body:JSON.stringify({email,password})});
 const r=await response.json() as {access_token?:string;expires_in?:number;user?:User};
 if(!r.access_token||r.user?.id!==cfg.owner)throw new CareerError('not_authorized',403);
 // Revalidate the returned token with Supabase before accepting the session.
 const check=await (await call('/auth/v1/user',r.access_token)).json() as User;
 if(check.id!==cfg.owner)throw new CareerError('not_authorized',403);
 return {token:r.access_token,ttl:Math.min(3600,Math.max(60,r.expires_in??3600))};
}
export async function session(){
 const cfg=config();if(!cfg)return null;
 const token=(await cookies()).get(SESSION)?.value;if(!token)return null;
 try{const user=await (await call('/auth/v1/user',token)).json() as User;
  if(user.id!==cfg.owner)return null;return {token,user,db:new Store(user.id,token)};
 }catch{return null}
}
export class Store{
 constructor(public owner:string,public token:string){}
 async rows(table:string,params:Record<string,string>={}):Promise<Row[]>{
  const q=new URLSearchParams({owner_id:'eq.'+this.owner,...params});
  return (await call('/rest/v1/'+table+'?'+q,this.token)).json();
 }
 async one(table:string,params:Record<string,string>={}):Promise<Row|undefined>{return (await this.rows(table,{...params,limit:'1'}))[0]}
 async write(table:string,body:Row,conflict?:string,ignore=false):Promise<Row[]>{
  const q=conflict?'?'+new URLSearchParams({on_conflict:conflict}):'';
  return (await call('/rest/v1/'+table+q,this.token,{method:'POST',headers:{Prefer:(conflict?'resolution='+(ignore?'ignore':'merge')+'-duplicates,':'')+'return=representation'},body:JSON.stringify({...body,owner_id:this.owner})})).json();
 }
 async patch(table:string,params:Record<string,string>,body:Row):Promise<Row[]>{
  const q=new URLSearchParams({owner_id:'eq.'+this.owner,...params});
  return (await call('/rest/v1/'+table+'?'+q,this.token,{method:'PATCH',headers:{Prefer:'return=representation'},body:JSON.stringify(body)})).json();
 }
 async rpc(name:string,body:Row){return call('/rest/v1/rpc/'+name,this.token,{method:'POST',body:JSON.stringify(body)})}
 async count(table:string,params:Record<string,string>={}){
  const q=new URLSearchParams({owner_id:'eq.'+this.owner,...params,select:'owner_id',limit:'1'});
  const r=await call('/rest/v1/'+table+'?'+q,this.token,{method:'HEAD',headers:{Prefer:'count=exact'}});
  const total=r.headers.get('content-range')?.split('/').pop();return total&&/^\d+$/.test(total)?Number(total):null;
 }
}
export const defaults={
 name:'Ram Prasad Remi', education:'BSc. CSIT in progress, Nepalaya College, Kalanki, Kathmandu',
 cv_summary:'Student developer interested in web development, software projects and practical problem-solving. Learning through hands-on projects and seeking internship and entry-level opportunities. W3Schools React certificate.',
 skills:['Next.js','React','TypeScript','CSS','Git','GitHub','npm','PowerShell'],
 portfolio_url:'https://ram-prasad-remi-portfolio.vercel.app/',github_url:'https://github.com/ramregmi1',linkedin_url:'https://www.linkedin.com/in/ram-undefined-0724b5456/',verified:false
};
