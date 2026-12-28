import test from 'node:test';
import assert from 'node:assert/strict';
import {DEFAULT_PROFILE,matchJob,extractSkills,draftApplication,safeUrl,emailOk,day,classifyReply,mimeMessage,jobFingerprint} from './core.mjs';
import {discover} from './run.mjs';
const profile={...DEFAULT_PROFILE,verified:true};
const prefs={titles:['Frontend Developer','Software Engineer'],locations:['Kathmandu','Nepal'],types:['internship','entry-level'],remote_ok:true,excluded_companies:[]};
const job={title:'Frontend Developer Intern',company:'Example Co',description:'Internship learning React, TypeScript and CSS.',location:'Kathmandu, Nepal',employment_type:'Internship',url:'https://example.com/jobs/1'};
test('verified junior local match scores 100; never estimates hiring probability',()=>{
 const m=matchJob(job,profile,prefs);assert.equal(m.score,100);assert.deepEqual(m.flags,[]);assert.match(m.explanation,/not a hiring probability/);
});
test('unconfirmed CV and unknown skills block autonomous selection',()=>{
 const m=matchJob({...job,description:'React and Python'},DEFAULT_PROFILE,prefs);assert.ok(m.score<80);assert.ok(m.missing.includes('Python'));assert.ok(m.flags.length>=2);
});
test('senior, restricted remote and completed degree flags',()=>{
 const m=matchJob({...job,title:'Senior Frontend Developer',description:'React, 5 years of experience. Bachelor’s degree required.',location:'Remote US only'},profile,prefs);assert.ok(m.flags.length>=2);assert.ok(m.score<80);
});
test('remote worldwide eligible; remote US only not eligible',()=>{
 assert.equal(matchJob({...job,location:'Remote worldwide'},profile,prefs).score,100);
 assert.ok(matchJob({...job,location:'Remote US only'},profile,prefs).flags.length);
});
test('fraud and excluded company, deadline and unknown source block',()=>{
 const m=matchJob({...job,description:'React. Pay an application fee.',deadline:'2020-01-01',url:'http://example.com'},profile,{...prefs,excluded_companies:['Example Co']});
 assert.ok(m.flags.length>=4);
});
test('AI cannot inflate match or change qualification',()=>{
 const a=matchJob(job,profile,prefs),b=matchJob(job,profile,prefs,['Python']);assert.equal(a.score,b.score);assert.deepEqual(a.flags,b.flags);
});
test('skill boundaries; C++ not C, JavaScript not Java',()=>{
 assert.deepEqual(extractSkills('C++ JavaScript Next.js'),['C++','JavaScript','Next.js']);
});
test('draft lists only confirmed skills, does not fabricate employment',()=>{
 const draft=draftApplication(job,profile,{matched:['React','Python']});assert.match(draft.body,/React/);assert.doesNotMatch(draft.body,/Python|years of experience/);assert.match(draft.body,/BSc/);
});
test('canonical URLs and email validation',()=>{
 assert.equal(safeUrl('https://example.org/job?utm_source=x&role=2#top'),'https://example.org/job?role=2');assert.equal(safeUrl('https://127.0.0.1/a'),null);assert.equal(safeUrl('javascript:alert(1)'),null);assert.equal(emailOk('a@example.com\nBcc: b@example.com'),false);
});
test('Nepal calendar and fingerprint changes',()=>{
 assert.equal(day('Asia/Kathmandu',new Date('2026-12-27T18:15:00Z')),'2026-12-28');assert.notEqual(jobFingerprint(job,profile,prefs),jobFingerprint(job,{...profile,verified:false},prefs));
});
test('reply categorization is advisory',()=>{
 assert.equal(classifyReply('Unfortunately, not selected'),'Rejected');assert.equal(classifyReply('Schedule an interview'),'Interview invitation');assert.equal(classifyReply('Thank you for applying'),'Application acknowledged');assert.equal(classifyReply('Hello'),'Unknown response');
});
test('PDF mime and header injection rejection',()=>{
 const pdf=Buffer.from('%PDF-1.4\nExample');
 const raw=mimeMessage({to:'recruiter@example.com',subject:'Application',body:'Hello',pdf});
 const msg=Buffer.from(raw,'base64url').toString();assert.match(msg,/application\/pdf/);assert.match(msg,new RegExp(pdf.toString('base64')));assert.throws(()=>mimeMessage({to:'a@example.com',subject:'hi\nBcc: b@example.com',body:'x'}));assert.throws(()=>mimeMessage({to:'a@example.com',subject:'hi',body:'x',pdf:Buffer.from('x')}));
});
test('Greenhouse adapter GET only, rejects unsafe URLs and irrelevant titles',async()=>{
 const real=globalThis.fetch;
 try{globalThis.fetch=async(url,options)=>{assert.match(url,/^https:\/\/boards-api\.greenhouse\.io/);assert.equal(options.method,undefined);return Response.json({jobs:[{id:1,title:'React Developer Intern',absolute_url:'https://example.com/job/1',content:'<p>React</p>',location:{name:'Nepal'}},{id:2,title:'Chef',absolute_url:'https://example.com/job/2'},{id:3,title:'Web Developer',absolute_url:'http://example.com/3'}]})};
 const jobs=await discover({id:'mock',kind:'greenhouse',token:'example',company:'Example Co'});assert.equal(jobs.length,1);assert.equal(jobs[0].description,'React');await assert.rejects(discover({kind:'greenhouse',token:'../bad'}));
 }finally{globalThis.fetch=real}
});
