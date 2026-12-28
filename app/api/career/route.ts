import {NextRequest,NextResponse} from 'next/server';
import {SESSION,session,login,config,call,defaults,text,url,validEmail,validId,split,str,CareerError} from '@/lib/career/server';
export const runtime='nodejs';
export const dynamic='force-dynamic';
const dashboard='/admin/career/';
const noStore={'Cache-Control':'private, no-store','X-Robots-Tag':'noindex, nofollow'};
function back(req:NextRequest,notice:string,hash=''){
 const target=new URL(dashboard,req.url);target.searchParams.set('notice',notice);if(hash)target.hash=hash;
 return NextResponse.redirect(target,{status:303,headers:noStore});
}
function sameOrigin(req:NextRequest){
 const origin=req.headers.get('origin');
 const expected=process.env.CAREER_PUBLIC_ORIGIN||new URL(req.url).origin;
 try{return !!origin&&new URL(origin).origin===new URL(expected).origin}catch{return false}
}
const fail=(code:string,status=400):never=>{throw new CareerError(code,status)};
const integer=(value:unknown,min:number,max:number)=>{const n=Number(value);if(!Number.isInteger(n)||n<min||n>max)fail('invalid_input');return n};
export async function GET(req:NextRequest){
 const auth=await session();if(!auth)return new NextResponse('Unauthorized',{status:401,headers:noStore});
 const id=req.nextUrl.searchParams.get('cv')||'';
 if(!validId(id))return new NextResponse('Not found',{status:404,headers:noStore});
 try{
  const cv=await auth.db.one('career_cvs',{id:'eq.'+id});const path=str(cv,'storage_path');
  if(!path.startsWith(auth.user.id+'/')||!/^[-a-zA-Z0-9_/]+\.pdf$/.test(path))return new NextResponse('Not found',{status:404,headers:noStore});
  const r=await call('/storage/v1/object/career-cvs/'+path.split('/').map(encodeURIComponent).join('/'),auth.token);
  return new NextResponse(await r.arrayBuffer(),{headers:{...noStore,'Content-Type':'application/pdf','Content-Disposition':'attachment; filename="CV.pdf"','X-Content-Type-Options':'nosniff'}});
 }catch{return new NextResponse('Unable to retrieve CV',{status:404,headers:noStore})}
}
export async function POST(req:NextRequest){
 if(!sameOrigin(req))return new NextResponse('Invalid request origin',{status:403,headers:noStore});
 if(Number(req.headers.get('content-length')||0)>2_200_000)return new NextResponse('Request too large',{status:413,headers:noStore});
 if(!config())return back(req,'not_configured');
 let form:FormData;
 try{form=await req.formData()}catch{return back(req,'invalid_input')}
 const get=(key:string,max=120)=>text(form.get(key),max);
 const checked=(key:string)=>form.get(key)==='on';
 const action=get('action');
 if(action==='login'){
  try{
   const email=get('email',254),password=typeof form.get('password')==='string'?String(form.get('password')):'';
   if(!validEmail(email)||!password||password.length>512)fail('invalid_login');
   const result=await login(email,password);
   const res=back(req,'signed_in');
   res.cookies.set(SESSION,result.token,{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'strict',path:'/',maxAge:result.ttl});
   return res;
  }catch{return back(req,'invalid_login')}
 }
 const auth=await session();if(!auth)return back(req,'session_required');
 const {db,user,token}=auth;
 const id=get('id');
 const requireId=()=>{if(!validId(id))fail('invalid_input')};
 const jobById=async()=>{requireId();const job=await db.one('career_jobs',{id:'eq.'+id});if(!job)fail('not_found');return job!};
 const appById=async()=>{requireId();const app=await db.one('career_applications',{id:'eq.'+id});if(!app)fail('not_found');return app!};
 try{
  switch(action){
   case 'logout':{
    try{await call('/auth/v1/logout?scope=local',token,{method:'POST'})}catch{}
    const res=back(req,'signed_out');res.cookies.set(SESSION,'',{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'strict',path:'/',maxAge:0});return res;
   }
   case 'initialize':
    await db.write('career_profiles',defaults,'owner_id',true);
    await db.write('career_preferences',{},'owner_id',true);
    await db.write('career_settings',{},'owner_id',true);
    return back(req,'initialized','settings');
   case 'profile':{
    const name=get('name',120),summary=get('cv_summary',4000),education=get('education',400),skills=split(form.get('skills'));
    if(!name||!summary||!education||!skills.length||!checked('verified'))fail('confirm_cv_facts');
    const links=['portfolio_url','github_url','linkedin_url'].map(k=>{const v=get(k,2000);if(v&&!url(v))fail('invalid_input');return url(v)});
    await db.write('career_profiles',{name,cv_summary:summary,education,skills,portfolio_url:links[0],github_url:links[1],linkedin_url:links[2],verified:true,updated_at:new Date().toISOString()},'owner_id');
    return back(req,'saved','settings');
   }
   case 'preferences':
    await db.write('career_preferences',{titles:split(form.get('titles')),locations:split(form.get('locations')),types:split(form.get('types')),excluded_companies:split(form.get('excluded_companies')),salary_note:get('salary_note',300),remote_ok:checked('remote_ok')},'owner_id');return back(req,'saved','settings');
   case 'settings':{
    const mode=get('mode');
    if(!['manual','approval','autonomous'].includes(mode))fail('invalid_input');
    const enabled=checked('enabled'),stop=checked('emergency_stop'),send=checked('send_enabled')&&enabled&&!stop&&mode!=='manual';
    if(send&&!checked('confirm_sending'))fail('confirm_sending');
    await db.write('career_settings',{enabled,emergency_stop:stop,mode,min_score:integer(form.get('min_score'),0,100),daily_limit:integer(form.get('daily_limit'),1,20),send_enabled:send,ai_enabled:checked('ai_enabled'),monitor_enabled:checked('monitor_enabled'),summary_enabled:checked('summary_enabled'),updated_at:new Date().toISOString()},'owner_id');
    return back(req,'saved','settings');
   }
   case 'stop':
    await db.write('career_settings',{enabled:false,emergency_stop:true,send_enabled:false,updated_at:new Date().toISOString()},'owner_id');
    return back(req,'stopped','settings');
   case 'source':{
    const kind=get('kind'),tokenValue=kind==='remotive'?'software-dev':get('token',80),company=kind==='remotive'?'Remotive':get('company',120);
    if(!['greenhouse','lever','remotive'].includes(kind)||!company||!/^[-a-zA-Z0-9_]{1,80}$/.test(tokenValue)||!checked('source_permission'))fail('invalid_source');
    await db.write('career_sources',{kind,token:tokenValue,company,enabled:true},'owner_id,kind,token');
    return back(req,'source_saved','sources');
   }
   case 'source_toggle':
    requireId();await db.patch('career_sources',{id:'eq.'+id},{enabled:checked('enabled')});return back(req,'saved','sources');
   case 'manual_job':{
    const jobUrl=url(get('url',2000)),title=get('title',180),company=get('company',160),description=get('description',10000),deadline=get('deadline',10);
    if(!jobUrl||!title||!company||!description||deadline&&!/^\d{4}-\d{2}-\d{2}$/.test(deadline))fail('invalid_input');
    await db.write('career_jobs',{source:'Manual / '+get('source',100),external_id:jobUrl,title,company,description,location:get('location',240),employment_type:get('employment_type',100),salary:get('salary',200)||null,deadline:deadline||null,url:jobUrl,last_seen_at:new Date().toISOString()},'owner_id,url',true);
    return back(req,'job_saved','jobs');
   }
   case 'job_status':{
    const job=await jobById(),status=get('status');
    if(!['saved','rejected','new'].includes(status)||job.status==='expired')fail('invalid_input');
    await db.patch('career_jobs',{id:'eq.'+id},{status});return back(req,'saved','jobs');
   }
   case 'prepare':{
    const job=await jobById();if(job.status==='rejected'||job.status==='expired')fail('invalid_input');
    const cv=await db.one('career_cvs',{active:'eq.true'});const profile=await db.one('career_profiles');
    if(!cv||!profile?.verified)fail('cv_required');
    await db.write('career_applications',{job_id:id,cv_id:cv!.id,status:'draft'},'owner_id,job_id',true);
    // Worker generates documents on next cloud run. No email is sent here.
    return back(req,'queued','applications');
   }
   case 'verify_recipient':{
    const a=await appById();if(!['draft','approved'].includes(String(a.status))||a.attempt_at)fail('invalid_input');
    const j=await db.one('career_jobs',{id:'eq.'+str(a,'job_id')});
    const recipient=get('recipient',254).toLowerCase();
    if(!j||!validEmail(recipient)||!checked('verify_source')||!checked('verify_open'))fail('verify_recipient');
    await db.patch('career_applications',{id:'eq.'+id,status:'in.(draft,approved)',attempt_at:'is.null'},{recipient,verified_source_url:j!.url,verified_at:new Date().toISOString(),status:'draft'});
    // The owner has just checked the original listing and confirmed it remains open.
    await db.patch('career_jobs',{id:'eq.'+str(a,'job_id'),status:'in.(new,saved)'},{last_seen_at:new Date().toISOString()});
    return back(req,'verified','applications');
   }
   case 'approve':{
    const a=await appById(),doc=await db.one('career_documents',{application_id:'eq.'+id});
    if(a.status!=='draft'||a.attempt_at||!a.verified_at||!doc||!checked('approve_message'))fail('review_required');
    await db.patch('career_applications',{id:'eq.'+id,status:'eq.draft',attempt_at:'is.null'},{status:'approved'});return back(req,'approved','applications');
   }
   case 'edit_document':{
    const a=await appById();if(a.status!=='draft'||a.attempt_at)fail('review_required');
    const subject=get('subject',220),body=get('body',6000);
    if(!subject||/[\r\n]/.test(subject)||!body)fail('invalid_input');
    await db.write('career_documents',{application_id:id,subject,body,cover_letter:body},'owner_id,application_id');return back(req,'saved','applications');
   }
   case 'cancel':case 'manual_submitted':{
    const a=await appById();if(!['draft','approved'].includes(String(a.status))||a.attempt_at)fail('review_required');
    if(action==='manual_submitted'&&!checked('confirm_manual'))fail('review_required');
    await db.patch('career_applications',{id:'eq.'+id,status:'in.(draft,approved)',attempt_at:'is.null'},action==='cancel'?{status:'cancelled'}:{status:'manual_submitted',submitted_at:new Date().toISOString()});return back(req,'saved','applications');
   }
   case 'upload_cv':{
    const file=form.get('cv');
    if(!(file instanceof File)||file.size<5||file.size>2097152||file.type!=='application/pdf')fail('invalid_pdf');
    const buffer=Buffer.from(await (file as File).arrayBuffer());
    if(buffer.subarray(0,5).toString()!=='%PDF-')fail('invalid_pdf');
    const name=crypto.randomUUID()+'.pdf',path=user.id+'/'+name;
    await call('/storage/v1/object/career-cvs/'+path,token,{method:'POST',headers:{'Content-Type':'application/pdf','x-upsert':'false'},body:buffer});
    const created=(await db.write('career_cvs',{label:get('label',100)||'CV upload',storage_path:path}))[0];
    await db.rpc('career_activate_cv',{p_id:created.id});
    return back(req,'cv_uploaded','settings');
   }
   case 'activate_cv':
    requireId();await db.rpc('career_activate_cv',{p_id:id});return back(req,'saved','settings');
   case 'contact_read':
    requireId();await db.patch('portfolio_contact_messages',{id:'eq.'+id},{read_at:new Date().toISOString()});return back(req,'saved','messages');
   case 'seen':
    requireId();await db.patch('career_notifications',{id:'eq.'+id},{seen:true});return back(req,'saved','notifications');
   default:fail('invalid_input');
  }
 }catch(e){return back(req,e instanceof CareerError&&e.status<500?e.code:'service_error')}
}
