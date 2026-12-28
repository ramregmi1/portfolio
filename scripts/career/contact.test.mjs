import test from 'node:test';
import assert from 'node:assert/strict';
import {POST} from '../../app/api/contact/route.js';
const origin='https://ram-prasad-remi-portfolio.vercel.app';
const base={name:'Test Visitor',email:'visitor@example.com',subject:'Test subject',message:'A private contact test message.',website:''};
let serial=0;
function request(body=base, source=origin){return new Request(origin+'/api/contact/',{method:'POST',headers:{origin:source,'content-type':'application/json','x-vercel-forwarded-for':'test-'+serial++},body:JSON.stringify(body)});}
test('private contact inbox validation and database responses', async()=>{
 const origFetch=globalThis.fetch; const oldURL=process.env.CAREER_SUPABASE_URL;const oldKey=process.env.CAREER_SUPABASE_ANON_KEY;
 try{
  delete process.env.CAREER_SUPABASE_URL;delete process.env.CAREER_SUPABASE_ANON_KEY;
  assert.equal((await POST(request())).status,503);
  assert.equal((await POST(request(base,'https://other.example'))).status,403);
  assert.equal((await POST(request({...base,email:'bad'}))).status,400);
  assert.equal((await POST(request({...base,website:'bot'}))).status,400);
  process.env.CAREER_SUPABASE_URL='https://example.supabase.co';process.env.CAREER_SUPABASE_ANON_KEY='mock-key';
  globalThis.fetch=async (url,opts)=>{
   assert.equal(url,'https://example.supabase.co/rest/v1/rpc/portfolio_submit_contact');
   assert.equal(opts.headers.apikey,'mock-key');assert.equal(opts.headers.Authorization,undefined);
   assert.deepEqual(JSON.parse(opts.body),{p_name:base.name,p_email:base.email,p_subject:base.subject,p_message:base.message});
   return Response.json(true);
  };
  const ok=await POST(request());assert.equal(ok.status,200);assert.match((await ok.json()).message,/saved to my private inbox/);
  globalThis.fetch=async()=>Response.json({message:'portfolio_contact_limit'},{status:400});
  assert.equal((await POST(request())).status,429);
  globalThis.fetch=async()=>Response.json(false);
  assert.equal((await POST(request())).status,502);
 }finally{globalThis.fetch=origFetch;if(oldURL===undefined)delete process.env.CAREER_SUPABASE_URL;else process.env.CAREER_SUPABASE_URL=oldURL;if(oldKey===undefined)delete process.env.CAREER_SUPABASE_ANON_KEY;else process.env.CAREER_SUPABASE_ANON_KEY=oldKey;}
});
