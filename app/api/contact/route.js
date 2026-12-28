export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const attempts = new Map();
const windowMs = 10 * 60 * 1000;
const limit = 4;
const maxBytes = 16000;
const emailPattern = /^[A-Z0-9._%+\-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;
const json = (body, status = 200, headers = {}) => Response.json(body, {
  status, headers: {'Cache-Control': 'no-store', ...headers}
});

function allowAttempt(request) {
  const now = Date.now();
  // Vercel provides the forwarded address; local development uses a shared bucket.
  const key = (request.headers.get('x-vercel-forwarded-for') || 'unknown').split(',')[0].trim().slice(0, 100);
  for (const [id, rec] of attempts) if (rec.end <= now) attempts.delete(id);
  if (attempts.size >= 10000 && !attempts.has(key)) return false;
  const rec = attempts.get(key) || {count: 0, end: now + windowMs};
  if (rec.count >= limit) return false;
  rec.count++;
  attempts.set(key, rec);
  return true;
}
async function readBody(request) {
  const length = Number(request.headers.get('content-length') || 0);
  if (length > maxBytes) throw new Error('too-large');
  if (!request.body) throw new Error('bad-json');
  const reader = request.body.getReader(), decoder = new TextDecoder('utf-8', {fatal: true});
  let total = 0, text = '';
  try {
    while (true) {
      const {done, value} = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) { await reader.cancel(); throw new Error('too-large'); }
      text += decoder.decode(value, {stream: true});
    }
    text += decoder.decode();
  } finally { reader.releaseLock(); }
  return JSON.parse(text);
}
function clean(value, min, max, singleLine = false) {
  if (typeof value !== 'string') return null;
  const result = value.trim();
  if (result.length < min || result.length > max || /\0/.test(result) ||
      (singleLine && /[\r\n\u0000-\u001f\u007f]/.test(result))) return null;
  return result;
}
export async function POST(request) {
  let origin;
  try { origin = new URL(request.url).origin; } catch { return json({message:'Invalid request.'},400); }
  const browserOrigin = request.headers.get('origin');
  if (browserOrigin !== origin && browserOrigin !== 'https://ram-prasad-remi-portfolio.vercel.app') {
    return json({message: 'Open the contact form on this website and try again.'}, 403);
  }
  if (!request.headers.get('content-type')?.toLowerCase().startsWith('application/json')) {
    return json({message: 'Unsupported request format.'}, 415);
  }
  let body;
  try { body = await readBody(request); } catch(error) {
    return json({message: 'The message could not be read or is too large.'}, error instanceof Error && error.message==='too-large'?413:400);
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) return json({message:'Invalid form data.'},400);
  if (typeof body.website !== 'string' || body.website !== '') return json({message:'This submission was rejected.'},400);
  const name = clean(body.name, 2, 100, true);
  const email = clean(body.email, 3, 254, true);
  const subject = clean(body.subject, 3, 120, true);
  const message = clean(body.message, 10, 3000);
  if (!name || !email || !emailPattern.test(email) || email.includes('..') || !subject || !message) {
    return json({message: 'Check your name, email, subject and message (10–3000 characters).'}, 400);
  }
  const base = process.env.CAREER_SUPABASE_URL?.trim().replace(/\/$/, '');
  const key = process.env.CAREER_SUPABASE_ANON_KEY?.trim();
  if (!base || !/^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(base) || !key) {
    return json({message: 'The private inbox is temporarily unavailable. Please email Ram directly.'}, 503);
  }
  if (!allowAttempt(request)) {
    return json({message: 'Too many messages. Please wait before trying again.'}, 429, {'Retry-After':'600'});
  }
  try {
    // The public key can call only the validated, bounded inbox RPC. No service role is used.
    const response = await fetch(base + '/rest/v1/rpc/portfolio_submit_contact', {
      method: 'POST', headers: {'apikey': key, 'Content-Type': 'application/json'},
      body: JSON.stringify({p_name:name, p_email:email, p_subject:subject, p_message:message}),
      cache:'no-store', redirect:'error', signal: AbortSignal.timeout(10000)
    });
    if (!response.ok) {
      const result = await response.json().catch(()=>null);
      if (result?.message === 'portfolio_contact_limit') {
        return json({message:'The inbox has reached its submission limit. Please try later or email Ram directly.'},429);
      }
      console.error('Contact inbox rejected request. HTTP:', response.status);
      return json({message:'The private inbox could not accept your message. Please email Ram directly or try later.'},502);
    }
    if (await response.json() !== true) return json({message:'Your message could not be confirmed. Please email Ram directly.'},502);
    return json({message:'Thank you! Your message has been saved to my private inbox.'});
  } catch {
    console.error('Contact inbox request failed.');
    return json({message:'The private inbox is temporarily unavailable. Please email Ram directly.'},502);
  }
}
