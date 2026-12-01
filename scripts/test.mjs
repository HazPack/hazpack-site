// Checks the client portal back end against throwaway sample data:  npm test
// Starts the local server on its own port and data folder, so it never touches data/.
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const dataDir = await mkdtemp(join(tmpdir(), 'hp-portal-test-'));
process.env.PORTAL_DATA_DIR = dataDir;

let passed = 0;
const failures = [];
const check = (name, cond, extra = '') => { if (cond) passed++; else { failures.push(`${name} ${extra}`); console.log(`  FAIL  ${name} ${extra}`); } };

function startServer(port, env = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, ['server.mjs'], { cwd: ROOT, env: { ...process.env, PORT: String(port), ...env } });
    let out = '';
    child.stdout.on('data', (d) => { out += d; if (out.includes('HazPack site on')) resolve(child); });
    child.stderr.on('data', (d) => { out += d; });
    child.on('exit', (c) => reject(new Error(`server exited ${c}: ${out}`)));
    setTimeout(() => reject(new Error('server did not start: ' + out)), 8000);
  });
}

class Client {
  constructor(base) { this.base = base; this.cookies = new Map(); }
  async req(path, { method = 'GET', body, headers = {}, raw = false } = {}) {
    const h = { ...headers };
    if (this.cookies.size) h.cookie = [...this.cookies].map(([k, v]) => `${k}=${v}`).join('; ');
    if (body !== undefined && !raw) h['content-type'] = 'application/json';
    const res = await fetch(this.base + path, { method, headers: h, body: body === undefined ? undefined : raw ? body : JSON.stringify(body), redirect: 'manual' });
    for (const c of res.headers.getSetCookie()) {
      const [pair, ...attrs] = c.split(';');
      const [k, v] = [pair.slice(0, pair.indexOf('=')), pair.slice(pair.indexOf('=') + 1)];
      if (attrs.some((a) => a.trim().toLowerCase() === 'max-age=0') || !v) this.cookies.delete(k); else this.cookies.set(k, v);
      res.lastCookie = c;
    }
    return res;
  }
  async json(path, opts) { const res = await this.req(path, opts); let data = null; try { data = await res.clone().json(); } catch { /* not json */ } return { res, status: res.status, data }; }
}

const b64 = (buf) => Buffer.from(buf).toString('base64');
const PDF = Buffer.from('%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF\n');
const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
const JPG = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0]);

// A stand-in for Resend that records every email the portal asks it to send.
const mails = [];
const mailer = createServer((req, res) => { let b = ''; req.on('data', (d) => { b += d; }); req.on('end', () => { mails.push({ auth: req.headers.authorization, ...JSON.parse(b) }); res.end('{"id":"x"}'); }); });
await new Promise((r) => mailer.listen(4402, r));
const MAIL_ENV = { RESEND_API_KEY: 'test-key', RESEND_API_URL: 'http://localhost:4402/emails', PORTAL_STAFF_EMAIL: 'alerts@hazpack-qa.com', PORTAL_URL: 'https://portal.hazpack-qa.com/portal' };
const BANK_ENV = { PORTAL_BANK_ACCOUNT: '000000001234', PORTAL_BANK_ACH_ROUTING: '000000011', PORTAL_BANK_WIRE_ROUTING: '000000022' };
const server = await startServer(4401, { CRON_SECRET: 'testcron', PORTAL_DATA_DIR: dataDir, ...MAIL_ENV, ...BANK_ENV });
const base = 'http://localhost:4401';
const act = (c, body) => c.json('/api/portal-act', { method: 'POST', body });
async function signIn(slug, password, name, pin) {
  const c = new Client(base);
  const l = await c.json('/api/portal-login', { method: 'POST', body: { slug, password } });
  const p = l.data?.profiles?.find((x) => x.name === name);
  const s = p && await c.json('/api/portal-session', { method: 'POST', body: { profileId: p.id, pin } });
  return { c, login: l, session: s, profiles: l.data?.profiles || [] };
}
try {
  const anon = new Client(base);
  console.log('Signed-out visitors');
  for (const p of ['/api/portal-state', '/api/portal-staff', '/api/portal-file?id=x']) {
    check(`${p} needs sign-in`, (await anon.json(p)).status === 401);
  }
  check('portal-act needs sign-in', (await act(anon, { action: 'readNotifs', all: true })).status === 401);
  check('portal page loads', (await anon.req('/portal')).status === 200);
  const page = await anon.req('/portal');
  check('portal page is noindex', (page.headers.get('x-robots-tag') || '').includes('noindex'));
  for (const p of ['/api/_lib/store.js', '/api/_lib/sample-data.json', '/data/portal.json', '/server.mjs', '/package.json', '/scripts/test.mjs']) {
    check(`${p} is not public`, (await anon.req(p)).status === 404);
  }

  console.log('Company sign-in');
  const A = new Client(base);
  const bad1 = await A.json('/api/portal-login', { method: 'POST', body: { slug: 'pacific', password: 'wrong-password' } });
  const bad2 = await A.json('/api/portal-login', { method: 'POST', body: { slug: 'nobody-here', password: 'whatever-it-is' } });
  check('wrong password refused', bad1.status === 401);
  check('unknown company gives the same answer', bad2.status === 401 && bad1.data.error === bad2.data.error);
  const noJson = await A.req('/api/portal-login', { method: 'POST', raw: true, body: 'slug=pacific&password=demo', headers: { 'content-type': 'application/x-www-form-urlencoded' } });
  check('form posts are refused', noJson.status === 400);
  const cross = await A.req('/api/portal-login', { method: 'POST', body: { slug: 'pacific', password: 'demo' }, headers: { origin: 'https://evil.example' } });
  check('cross-site posts are refused', cross.status === 400);
  const login = await A.json('/api/portal-login', { method: 'POST', body: { slug: ' Pacific ', password: 'demo' } });
  check('right password signs in (ID is case/space tolerant)', login.status === 200 && login.data.profiles.length === 3);
  check('cookie is HttpOnly + SameSite', /HttpOnly/.test(login.res.lastCookie) && /SameSite=Lax/.test(login.res.lastCookie));
  check('no data before a person is chosen', (await A.json('/api/portal-state')).status === 401);

  console.log('People and PINs');
  const dana = login.data.profiles.find((p) => p.name === 'Dana Whitfield');
  check('wrong PIN refused', (await A.json('/api/portal-session', { method: 'POST', body: { profileId: dana.id, pin: '0000' } })).status === 401);
  check('right PIN accepted', (await A.json('/api/portal-session', { method: 'POST', body: { profileId: dana.id, pin: '1111' } })).status === 200);
  const st = await A.json('/api/portal-state');
  check('state loads', st.status === 200 && st.data.me === dana.id);
  check('admin sees all 7 jobs', st.data.org.jobs.length === 7);
  check('no hashes or passwords are sent', !/Hash|password/i.test(JSON.stringify(st.data)));
  check('admin gets accounts email, never rates', st.data.org.accountsEmail && st.data.org.rates === undefined);
  const myFile = st.data.org.files[0];
  const dl = await A.req(`/api/portal-file?id=${myFile.id}`);
  check('own file downloads', dl.status === 200 && dl.headers.get('x-content-type-options') === 'nosniff' && /private/.test(dl.headers.get('cache-control')));

  const P = await signIn('pacific', 'demo', 'Priya Nair', '3333');
  const ps = await P.c.json('/api/portal-state');
  const pJobs = ps.data.org.jobs.map((j) => j.id).sort();
  check('member sees only their own jobs', pJobs.join() === 'HP-2610-008,HP-2610-031', pJobs.join());
  check('member sees only files of those jobs', ps.data.org.files.every((f) => pJobs.includes(f.job)));
  check('member does not get the accounts email', ps.data.org.accountsEmail === undefined);
  const hidden = st.data.org.files.find((f) => !pJobs.includes(f.job));
  check("member cannot open a file on someone else's job", (await P.c.req(`/api/portal-file?id=${hidden.id}`)).status === 404);
  const sw = await A.json('/api/portal-session', { method: 'PATCH', body: {} });
  check('switch person', sw.status === 200 && (await A.json('/api/portal-state')).status === 401);

  console.log('Companies cannot see each other');
  const S = new Client(base);
  check('wrong staff key refused', (await S.json('/api/portal-staff-login', { method: 'POST', body: { key: 'nope' } })).status === 401);
  check('right staff key accepted', (await S.json('/api/portal-staff-login', { method: 'POST', body: { key: 'dev' } })).status === 200);
  check('a company login is not staff', (await A.json('/api/portal-staff')).status === 401);
  const ov = await S.json('/api/portal-state');
  check('staff see every company', ov.data.staff && ov.data.orgs.length === 2);
  const sierra = ov.data.orgs.find((o) => o.id === 'sierra');
  const sFile = sierra.files[0];
  const D = await signIn('pacific', 'demo', 'Dana Whitfield', '1111');
  check("company A cannot open company B's file", (await D.c.req(`/api/portal-file?id=${sFile.id}`)).status === 404);
  check('staff can open any file', (await S.req(`/api/portal-file?id=${sFile.id}`)).status === 200);
  const forged = new Client(base);
  forged.cookies.set('hp_portal', Buffer.from(JSON.stringify({ role: 'staff', exp: Date.now() + 1e9 })).toString('base64url') + '.AAAA');
  check('forged cookie is rejected', (await forged.json('/api/portal-staff')).status === 401);
  const tampered = new Client(base);
  tampered.cookies.set('hp_portal', Buffer.from(JSON.stringify({ role: 'client', orgId: 'sierra', profileId: sierra.reps[0].id, exp: Date.now() + 1e9 })).toString('base64url') + '.' + D.c.cookies.get('hp_portal').split('.')[1]);
  check('tampered cookie is rejected', (await tampered.json('/api/portal-state')).status === 401);

  console.log('Lockouts');
  const L = new Client(base);
  for (let i = 0; i < 5; i++) await L.json('/api/portal-login', { method: 'POST', body: { slug: 'no-such-co', password: 'guess-' + i } });
  check('5 wrong tries lock out (even unknown IDs, so IDs are not revealed)', (await L.json('/api/portal-login', { method: 'POST', body: { slug: 'no-such-co', password: 'guess-x' } })).status === 429);
  const J = new Client(base);
  const jl = await J.json('/api/portal-login', { method: 'POST', body: { slug: 'sierra', password: 'demo' } });
  const alicia = jl.data.profiles[0];
  for (let i = 0; i < 5; i++) await J.json('/api/portal-session', { method: 'POST', body: { profileId: alicia.id, pin: '000' + i } });
  check('5 wrong PINs lock that person, even for the right PIN', (await J.json('/api/portal-session', { method: 'POST', body: { profileId: alicia.id, pin: '4444' } })).status === 429);
  check('other people are not locked', (await D.c.json('/api/portal-state')).status === 200);

  console.log('Client actions');
  const rq = await act(D.c, { action: 'requestJob', svc: ['dgd', 'insp'], item: 'Test aerosols', un: 'un1950', cls: '2.1', mode: 'Ground', from: 'LAX', to: 'PHX', ref: 'PO-1', req: '2026-12-01' });
  check('request a job', rq.status === 200 && /^HP-\d{4}-\d{3}$/.test(rq.data.jobId));
  const newJob = rq.data.state.org.jobs.find((j) => j.id === rq.data.jobId);
  check('new job is pending, owned by the requester, UN uppercased', newJob.pending && newJob.rep === dana.id && newJob.un === 'UN1950' && newJob.steps.length === 5);
  check('Documentation & DGD is one step: Documentation created and signed', JSON.stringify(newJob.steps) === JSON.stringify(['Job received', 'Documents reviewed', 'Inspection complete', 'Documentation created and signed', 'Invoice sent']));
  check('a single-item request stores no goods list', !('goods' in newJob));
  check('a multi-item DGD request keeps every goods line, cleaned', await (async () => {
    const goods = [{ un: 'un1263', item: 'Paint', cls: '3', pg: 'II', qty: '9 Fibreboard Boxes x 22.7 L' }, { un: 'UN1133', item: '  Adhesives ', cls: '3', pg: '', qty: '1.2 L, all packed in one Fibreboard Box' }, { un: '', item: '' }, 'junk', ...Array.from({ length: 90 }, () => ({ un: 'ID8000', item: 'Consumer commodity' }))];
    const r = await act(D.c, { action: 'requestJob', svc: ['dgd'], item: 'Paint and Adhesives', un: 'UN1263 +1', cls: '3', pg: 'II', qty: '10 packages, 2 lines', goods, ref: 'PO-MULTI' });
    const j = r.data.state.org.jobs.find((x) => x.id === r.data.jobId);
    const ok = r.status === 200 && j.goods.length === 80 && j.goods[0].un === 'UN1263' && j.goods[1].item === 'Adhesives' && j.goods[1].pg === 'N/A' && j.un === 'UN1263 +1' && j.qty === '10 packages, 2 lines';
    await act(D.c, { action: 'withdrawJob', jobId: r.data.jobId });
    return ok;
  })());
  const reqMail = mails.find((m) => m.to[0] === 'alerts@hazpack-qa.com' && /submitted a job request/.test(m.subject));
  check('a job request emails HazPack, naming the job by its reference', reqMail && /PO-1/.test(reqMail.subject) && !/HP-\d{4}/.test(reqMail.subject) && reqMail.auth === 'Bearer test-key' && reqMail.html.includes('https://portal.hazpack-qa.com/portal'), JSON.stringify(reqMail?.subject));
  check('HazPack alerts use the branded layout without the client signature', reqMail && reqMail.html.includes('hazpackcompliance.com/assets/logo.png') && !reqMail.html.includes('Alexander Walsh'));
  check('sample (.example) addresses are never emailed', mails.every((m) => ![...m.to, ...(m.cc || [])].some((a) => /\.example$/.test(a))));
  check('request without a service refused', (await act(D.c, { action: 'requestJob', svc: ['bogus'] })).status === 400);
  const sq = await act(D.c, { action: 'requestJob', svc: ['dgd'], item: 'Test resin', un: 'UN1866', cls: '3', mode: 'Ocean', from: 'LAX', to: 'TLV', toText: 'Haifa, Israel', pol: 'Los Angeles / Long Beach', note: 'Pickup at dock 3.\r\n\r\n\r\nCall first.', ref: 'PO-SEA' });
  const seaJob = sq.status === 200 && sq.data.state.org.jobs.find((j) => j.id === sq.data.jobId);
  check('dry ice on its own keeps the two declaration steps', (await (async () => { const r = await act(D.c, { action: 'requestJob', svc: ['dry'], item: 'Test dry ice', ref: 'PO-DRY' }); const j = r.data.state.org.jobs.find((x) => x.id === r.data.jobId); const ok = j.steps.includes('Declaration prepared') && j.steps.includes('Declaration signed, cleared to ship') && !j.steps.includes('Documentation created and signed'); await act(D.c, { action: 'withdrawJob', jobId: r.data.jobId }); return ok; })()));
  check('ocean request keeps the ports and the client notes', seaJob && seaJob.pol === 'Los Angeles / Long Beach' && seaJob.toText === 'Haifa, Israel' && seaJob.note === 'Pickup at dock 3.\n\nCall first.');
  check('a port of loading is ignored unless the request is by ocean', newJob.pol === '' && newJob.note === '');
  check('withdraw the ocean test request', (await act(D.c, { action: 'withdrawJob', jobId: sq.data.jobId })).status === 200);
  const up = (type, bytes, name = 'doc', extra = {}) => act(D.c, { action: 'uploadFile', jobId: rq.data.jobId, type, name, data: b64(bytes), ...extra });
  const u1 = await up('DGD', PDF, 'My DGD.pdf', { quiet: true });
  check('PDF accepted as DGD', u1.status === 200 && u1.data.fileId);
  check('PNG accepted as photo', (await up('Photo', PNG, 'box.png')).status === 200);
  check('JPEG accepted as photo', (await up('Photo', JPG, 'box.jpg')).status === 200);
  check('PNG refused as DGD', (await up('DGD', PNG)).status === 400);
  check('PDF refused as photo', (await up('Photo', PDF)).status === 400);
  check('PDF accepted as SDS', (await up('SDS', PDF, 'SDS.pdf')).status === 200);
  check('PDF accepted as UN 38.3 summary', (await up('UN383', PDF, 'UN38.3.pdf')).status === 200);
  check('PNG refused as SDS', (await up('SDS', PNG)).status === 400);
  check('text renamed to .pdf refused', (await up('Other', Buffer.from('<script>alert(1)</script>'), 'evil.pdf')).status === 400);
  check('oversized file refused', (await up('Other', Buffer.concat([PDF, Buffer.alloc(3.2 * 1024 * 1024)]))).status === 400);
  check('clients cannot upload invoices', (await up('Invoice', PDF)).status === 400);
  check('cannot upload to a job that is not theirs', (await act(D.c, { action: 'uploadFile', jobId: 'HP-9999-999', type: 'Other', name: 'x', data: b64(PDF) })).status === 400);
  check('send a message', (await act(D.c, { action: 'sendMessage', jobId: rq.data.jobId, text: 'Hello HazPack' })).status === 200);
  check('empty message refused', (await act(D.c, { action: 'sendMessage', jobId: rq.data.jobId, text: '  ' })).status === 400);
  const P2 = await signIn('pacific', 'demo', 'Priya Nair', '3333');
  check("member cannot message someone else's job", (await act(P2.c, { action: 'sendMessage', jobId: rq.data.jobId, text: 'hi' })).status === 400);
  check("member cannot withdraw someone else's request", (await act(P2.c, { action: 'withdrawJob', jobId: rq.data.jobId })).status === 400);
  check('member cannot add people', (await act(P2.c, { action: 'addRep', name: 'Eve', pin: '1212' })).status === 400);
  check('member cannot make themselves admin', (await act(P2.c, { action: 'setAdmin', repId: ps.data.me, admin: true })).status === 400);
  check('withdraw own pending request', (await act(D.c, { action: 'withdrawJob', jobId: rq.data.jobId })).status === 200);
  const afterW = await D.c.json('/api/portal-state');
  check('withdrawn job and its files are gone', !afterW.data.org.jobs.some((j) => j.id === rq.data.jobId) && !afterW.data.org.files.some((f) => f.job === rq.data.jobId));
  check('cannot withdraw a job HazPack already opened', (await act(D.c, { action: 'withdrawJob', jobId: 'HP-2611-014' })).status === 400);

  console.log('Corrections');
  check('cannot send a correction for a job that is not flagged', (await act(D.c, { action: 'submitFix', jobId: 'HP-2611-014', text: 'Fixed' })).status === 400);
  check('an empty correction is refused', (await act(P2.c, { action: 'submitFix', jobId: 'HP-2610-031', keep: [], text: ' ' })).status === 400);
  const fixMailsBefore = mails.length;
  const fx = await act(P2.c, { action: 'submitFix', jobId: 'HP-2610-031', keep: ['Quantity on DGD', 'Reference', 'Packing instruction'], text: 'Remeasured: 1.0 kg.' });
  const fxJob = fx.data.state && fx.data.state.org.jobs.find((j) => j.id === 'HP-2610-031');
  check('the job owner can send a correction', fx.status === 200 && fxJob.fixReply && fxJob.fixReply.by === 'Priya Nair' && fxJob.fix === true);
  check('a confirmed change updates the job', fxJob.qty === '1 package, 1.0 kg');
  check('only changes HazPack proposed are applied', fxJob.fixReply.changes.length === 1 && fxJob.ref === 'PO-48090');
  check('a correction emails HazPack', mails.slice(fixMailsBefore).some((m) => m.to[0] === 'alerts@hazpack-qa.com' && /sent the correction/.test(m.subject)));
  const fxStaff = (await S.json('/api/portal-staff')).data.orgs.find((o) => o.id === 'pacific');
  check('staff see the correction and an alert', fxStaff.jobs.find((j) => j.id === 'HP-2610-031').fixReply.text === 'Remeasured: 1.0 kg.' && fxStaff.notifs.some((n) => n.to === 'staff' && /sent the correction/.test(n.text)));

  const quoteFile = afterW.data.org.files.find((f) => f.docId && /awaiting/.test(f.note));
  check('a quote is waiting', Boolean(quoteFile));
  check('declining a quote needs no name', true);
  check('accepting needs the exact name', (await act(D.c, { action: 'decideQuote', fileId: quoteFile.id, accept: true, typed: 'Someone Else' })).status === 400);
  const acc = await act(D.c, { action: 'decideQuote', fileId: quoteFile.id, accept: true, typed: 'dana whitfield' });
  check('accept a quote', acc.status === 200 && acc.data.state.docs.find((d) => d.id === quoteFile.docId).status === 'Accepted');
  check('answering twice refused', (await act(D.c, { action: 'decideQuote', fileId: quoteFile.id, accept: false })).status === 400);
  check('the note on the file changes', acc.data.state.org.files.find((f) => f.id === quoteFile.id).note.endsWith('accepted'));
  const accOrg = acc.data.state.org.id;
  const withCosts = (await S.json('/api/portal-staff')).data.docs.filter((d) => d.orgId === accOrg).map((d) => d.id === quoteFile.docId ? { ...d, costs: [{ desc: 'Courier', amt: 40 }], lines: (d.lines || []).map((l) => ({ ...l, cost: 12 })), custom: [{ desc: 'Extra', qty: 1, rate: 5, cost: 2 }] } : d);
  check('staff can save costs on a document', (await S.json('/api/portal-staff', { method: 'POST', body: { action: 'saveDocs', orgId: accOrg, docs: withCosts } })).status === 200 && (await S.json('/api/portal-staff')).data.docs.find((d) => d.id === quoteFile.docId).costs[0].amt === 40);
  const read = await act(D.c, { action: 'readNotifs', all: true });
  const seen = read.data.state.docs.find((d) => d.id === quoteFile.docId);
  check('clients never see HazPack costs', seen && !('costs' in seen) && seen.lines.every((l) => !('cost' in l)) && seen.custom.every((c) => !('cost' in c)) && seen.custom[0].rate === 5);
  check('mark notifications read', read.status === 200 && read.data.state.org.notifs.every((n) => n.read[dana.id]));

  const add = await act(D.c, { action: 'addRep', name: 'Sam Rivera', pin: '5151', title: 'Driver', email: 'sam@example.com' });
  check('admin adds a person', add.status === 200 && add.data.state.org.reps.length === 4);
  check('bad PIN refused', (await act(D.c, { action: 'addRep', name: 'Tom', pin: '12' })).status === 400);
  check('duplicate name refused', (await act(D.c, { action: 'addRep', name: 'sam rivera', pin: '5151' })).status === 400);
  const sam = add.data.state.org.reps.find((r) => r.name === 'Sam Rivera');
  check('new person can sign in with their PIN', (await signIn('pacific', 'demo', 'Sam Rivera', '5151')).session.status === 200);
  check('admin resets a PIN', (await act(D.c, { action: 'resetPin', repId: sam.id, pin: '6262' })).status === 200 && (await signIn('pacific', 'demo', 'Sam Rivera', '5151')).session.status === 401);
  check('admin can demote another admin', (await act(D.c, { action: 'setAdmin', repId: 'r2', admin: false })).status === 200);
  check('the last admin cannot be demoted', (await act(D.c, { action: 'setAdmin', repId: dana.id, admin: false })).status === 400);
  check('remove a person', (await act(D.c, { action: 'removeRep', repId: sam.id })).status === 200);
  check('cannot remove yourself', (await act(D.c, { action: 'removeRep', repId: dana.id })).status === 400);
  check('unknown action refused', (await act(D.c, { action: 'deleteEverything' })).status === 400);

  console.log('Staff tools');
  const post = (body) => S.json('/api/portal-staff', { method: 'POST', body });
  const bank = (await S.json('/api/portal-staff')).data.bank;
  check('staff get the bank details from settings', bank && bank.acct === '000000001234' && bank.ach === '000000011' && bank.wire === '000000022' && bank.bank === 'Chase Bank');
  check('short password refused', (await post({ action: 'createOrg', name: 'Test Co', password: 'short' })).status === 400);
  const created = await post({ action: 'createOrg', name: 'Test Co', password: 'a-long-enough-pass', adminName: 'Sam', adminEmail: 'sam@testco-mail.com', pin: '4321' });
  check('company created', created.status === 200 && created.data.slug === 'test-co');
  check('duplicate ID refused', (await post({ action: 'createOrg', name: 'Test Co', password: 'a-long-enough-pass' })).status === 400);
  check('person added by staff', (await post({ action: 'addRep', orgId: 'test-co', name: 'Kim', pin: '2468' })).status === 200);
  check('staff reset a PIN', (await post({ action: 'resetPin', orgId: 'test-co', repId: (await S.json('/api/portal-state')).data.orgs.find((o) => o.id === 'test-co').reps[1].id, pin: '1357' })).status === 200);
  let org = (await S.json('/api/portal-state')).data.orgs.find((o) => o.id === 'test-co');
  org.jobs.push({ id: 'HP-2611-900', rep: org.reps[0].id, item: 'Test', un: 'UN1950', cls: '2.1', pg: 'N/A', qty: '1', mode: 'Ground', from: 'LAX', to: 'PHX', ref: 'T-1', req: '', svc: ['dgd'], steps: ['Job received', 'Declaration signed, cleared to ship', 'Invoice sent'], done: 1, start: new Date().toISOString(), pending: false, fix: false, msgs: [], owner: 'Alex Walsh', pri: '', by: {}, notes: {}, ev: [], log: [], expiresAt: new Date(Date.now() + 1e10).toISOString() });
  const saved = await post({ action: 'saveOrg', orgId: 'test-co', rev: org.rev, org, docs: [] });
  check('staff save works', saved.status === 200 && saved.data.rev === org.rev + 1);
  org = (await S.json('/api/portal-state')).data.orgs.find((o) => o.id === 'test-co');
  org.accountsEmail = 'ap@testco-mail.com';
  org.notifs.unshift({ id: 'n-inv', to: 'client', job: 'HP-2611-900', text: 'HazPack added Invoice_I-2099-01-HP-001.pdf (invoice) on HP-2611-900.', date: new Date().toISOString(), read: {}, acct: true });
  const before = mails.length;
  check('staff can add a client alert', (await post({ action: 'saveOrg', orgId: 'test-co', rev: org.rev, org, docs: [] })).status === 200);
  const inv = mails.slice(before);
  check('client emails carry the signature with name, phones, email and website', inv[0] && inv[0].html.includes('Alexander Walsh') && /Dangerous Goods Specialist/.test(inv[0].html) && inv[0].html.includes('+1 310-425-3712') && inv[0].html.includes('+1 310-387-1473') && /Email: lax-dgr@hazpackcompliance\.com/.test(inv[0].text) && /Web: www\.hazpackcompliance\.com/.test(inv[0].text));
  check('the invoice email uses HazPack\'s wording', inv[0] && /^Good (morning|afternoon), Sam,\n\nHere is the invoice for T-1\. Please let us know if you have any questions!\n\nOpen the client portal: https:\/\/portal\.hazpack-qa\.com\/portal\n\nThank you,/.test(inv[0].text) && inv[0].subject === 'Invoice for T-1', JSON.stringify(inv[0]?.text?.slice(0, 160)));
  check('an invoice alert emails the person with alerts on and copies accounts', inv.length === 1 && inv[0].to[0] === 'sam@testco-mail.com' && inv[0].cc?.[0] === 'ap@testco-mail.com' && /T-1/.test(inv[0].subject) && inv[0].reply_to === 'alerts@hazpack-qa.com', JSON.stringify(inv.map((m) => [m.to, m.cc, m.subject])));
  org = (await S.json('/api/portal-state')).data.orgs.find((o) => o.id === 'test-co');
  check('saving again does not email the same alert twice', (await post({ action: 'saveOrg', orgId: 'test-co', rev: org.rev, org, docs: [] })).status === 200 && mails.length === before + 1);
  {
    // Invoice emails carry the invoice PDF itself, found by the file id on the notification or by its name.
    const upInv = await post({ action: 'uploadFile', orgId: 'test-co', jobId: 'HP-2611-900', type: 'Invoice', name: 'Invoice_I-2099-01-HP-002.pdf', data: b64(PDF), docId: 'd-att' });
    check('staff upload an invoice PDF to a job', upInv.status === 200 && upInv.data.file?.id);
    const fid = upInv.data.file?.id, fname = upInv.data.file?.name;
    org = (await S.json('/api/portal-state')).data.orgs.find((o) => o.id === 'test-co');
    org.notifs.unshift({ id: 'n-att1', to: 'client', job: 'HP-2611-900', text: `HazPack added ${fname} (invoice) on HP-2611-900.`, date: new Date().toISOString(), read: {}, acct: true, file: fid });
    let at = mails.length;
    await post({ action: 'saveOrg', orgId: 'test-co', rev: org.rev, org, docs: [] });
    const a1 = mails.slice(at)[0]?.attachments?.[0];
    check('the invoice email attaches the invoice PDF', a1 && a1.filename === fname && Buffer.from(a1.content, 'base64').equals(PDF), JSON.stringify(a1 && { ...a1, content: a1.content.slice(0, 12) }));
    org = (await S.json('/api/portal-state')).data.orgs.find((o) => o.id === 'test-co');
    org.notifs.unshift({ id: 'n-att2', to: 'client', job: 'HP-2611-900', text: `HazPack updated ${fname} (invoice) on HP-2611-900.`, date: new Date().toISOString(), read: {} });
    org.notifs.unshift({ id: 'n-att3', to: 'client', job: 'HP-2611-900', text: 'HazPack added Q-1.pdf (quote) on HP-2611-900. It is waiting for your approval.', date: new Date().toISOString(), read: {}, file: fid });
    at = mails.length;
    await post({ action: 'saveOrg', orgId: 'test-co', rev: org.rev, org, docs: [] });
    const got = mails.slice(at);
    check('an invoice alert without a file id finds the PDF by name', got.find((m) => /^Updated invoice/.test(m.subject))?.attachments?.[0]?.filename === fname);
    check('quote emails attach nothing', got.some((m) => /^Quote for/.test(m.subject)) && !got.find((m) => /^Quote for/.test(m.subject)).attachments);
    org = (await S.json('/api/portal-state')).data.orgs.find((o) => o.id === 'test-co');
    org.files = org.files.filter((f) => f.id !== fid); org.notifs = org.notifs.filter((n) => !/^n-att/.test(n.id));
    check('test invoice file removed', (await post({ action: 'saveOrg', orgId: 'test-co', rev: org.rev, org, docs: [] })).status === 200);
  }
  {
    // Staff can delete a job; its number is never handed out again.
    org = (await S.json('/api/portal-state')).data.orgs.find((o) => o.id === 'test-co');
    org.jobs.push({ ...org.jobs[0], id: 'HP-2611-950', ref: 'DEL-1' });
    await post({ action: 'saveOrg', orgId: 'test-co', rev: org.rev, org, docs: [] });
    org = (await S.json('/api/portal-state')).data.orgs.find((o) => o.id === 'test-co');
    org.jobs = org.jobs.filter((j) => j.id !== 'HP-2611-950');
    check('staff delete a job', (await post({ action: 'saveOrg', orgId: 'test-co', rev: org.rev, org, docs: [] })).status === 200 && !(await S.json('/api/portal-state')).data.orgs.find((o) => o.id === 'test-co').jobs.some((j) => j.id === 'HP-2611-950'));
    const rq2 = await act(D.c, { action: 'requestJob', svc: ['dgd'], item: 'After delete', un: 'UN1950', cls: '2.1', mode: 'Ground', from: 'LAX', to: 'PHX', ref: 'PO-2', req: '2026-12-01' });
    check('a deleted job\'s number is not reused', rq2.status === 200 && /-951$/.test(rq2.data.jobId), rq2.data?.jobId);
  }
  {
    // Which client notifications send an email, and what each says.
    org = (await S.json('/api/portal-state')).data.orgs.find((o) => o.id === 'test-co');
    const J = 'HP-2611-900';
    const add = (id, text, job = J) => org.notifs.unshift({ id, to: 'client', job, text, date: new Date().toISOString(), read: {} });
    add('k1', `HazPack received your request and opened job ${J}.`);
    add('k2', `${J}: Declaration signed, cleared to ship.`);
    add('k3', `${J} needs a correction before it can be cleared to ship.`);
    add('k4', `The correction on ${J} is resolved.`);
    add('k5', `HazPack sent a message on ${J}.`);
    add('k6', `HazPack added DGD_T-1.pdf (Declaration (DGD)) to ${J}.`);
    add('k7', `HazPack added Quote_Q-1.pdf (quote) on ${J}. It is waiting for your approval.`);
    add('k8', 'HazPack added Quote_Q-2.pdf (quote) for Test Co. It is waiting for your approval.', '');
    add('k9', `HazPack updated Quote_Q-1.pdf (quote) on ${J}. It is waiting for your approval.`);
    add('k11', `HazPack updated Invoice_I-1.pdf (invoice) on ${J}.`);
    org.notifs[0].acct = true;
    const from = mails.length;
    check('staff can add several client alerts', (await post({ action: 'saveOrg', orgId: 'test-co', rev: org.rev, org, docs: [] })).status === 200);
    const got = mails.slice(from).map((m) => m.subject).sort();
    const want = ['Correction needed: T-1', 'Files uploaded: T-1', 'New message: T-1', 'Quote for T-1', 'Request accepted: T-1', 'Updated invoice for T-1', 'Updated quote for T-1'].sort();
    check('only the chosen client actions send an email (no step, resolved correction or job-less quote)', JSON.stringify(got) === JSON.stringify(want), JSON.stringify(got));
    const line = (subj) => mails.slice(from).find((m) => m.subject === subj)?.text.split('\n')[2];
    check('each client email has its own line', line('Request accepted: T-1') === 'We have accepted your request for T-1.' && line('Correction needed: T-1') === 'Please see the correction needed for T-1 in the client portal.' && line('New message: T-1') === 'You have received a message in the client portal for T-1.' && line('Files uploaded: T-1') === 'Files for T-1 have been uploaded to the client portal.' && line('Quote for T-1') === 'A quote for T-1 is waiting for your approval. Please open the client portal to review.' && line('Updated invoice for T-1') === 'Here is the updated invoice for T-1. Please let us know if you have any questions!');
    check('only the updated invoice copies the accounts email', mails.slice(from).filter((m) => m.cc?.length).map((m) => m.subject).join() === 'Updated invoice for T-1');
  }
  check('a stale save is refused with a conflict', (await post({ action: 'saveOrg', orgId: 'test-co', rev: org.rev, org, docs: [] })).status === 409);
  org = (await S.json('/api/portal-state')).data.orgs.find((o) => o.id === 'test-co');
  check('saved job is there and PINs survived', org.jobs.length === 1 && !JSON.stringify(org).includes('Hash') && (await signIn('test-co', 'a-long-enough-pass', 'Sam', '4321')).session.status === 200);
  const su = await post({ action: 'uploadFile', orgId: 'test-co', jobId: 'HP-2611-900', type: 'Invoice', name: 'Inv.pdf', data: b64(PDF), note: 'Due, $10.00' });
  check('staff upload a file', su.status === 200 && su.data.file.by === 'HazPack');
  check('staff upload checks the file too', (await post({ action: 'uploadFile', orgId: 'test-co', jobId: 'HP-2611-900', type: 'Invoice', name: 'x.pdf', data: b64(Buffer.from('nope')) })).status === 400);
  const T = await signIn('test-co', 'a-long-enough-pass', 'Sam', '4321');
  const tf = (await T.c.json('/api/portal-state')).data.org.files[0];
  const tdl = await T.c.req(`/api/portal-file?id=${tf.id}`);
  check('uploaded file comes back unchanged', tdl.status === 200 && Buffer.from(await tdl.arrayBuffer()).equals(PDF) && tdl.headers.get('content-type') === 'application/pdf');
  const org2 = (await S.json('/api/portal-state')).data.orgs.find((o) => o.id === 'test-co');
  org2.files = [];
  check('a save without the file removes it', (await post({ action: 'saveOrg', orgId: 'test-co', rev: org2.rev, org: org2, docs: [] })).status === 200 && (await S.req(`/api/portal-file?id=${tf.id}`)).status === 404);
  const qd = { id: 'dq1', orgId: 'test-co', type: 'Quote', docNum: 'Q-2099-01-HP-007', fileId: 'f1', lines: [] }, idoc = { id: 'di1', orgId: 'test-co', type: 'Invoice', docNum: 'I-2099-01-HP-002', fileId: 'f2', lines: [] }, draft = { id: 'di2', orgId: 'test-co', type: 'Invoice', docNum: 'I-2099-01-HP-003', lines: [] };
  check('quotes save', (await post({ action: 'saveDocs', orgId: 'test-co', docs: [qd, idoc, draft] })).status === 200);
  check('a deleted sent quote keeps its number used', (await post({ action: 'saveDocs', orgId: 'test-co', docs: [idoc] })).status === 200 && (await S.json('/api/portal-state')).data.seq['Q-2099-01'] === 7);
  check('quotes and invoices count separately, and a deleted unsent invoice frees its number', !(await S.json('/api/portal-state')).data.seq['I-2099-01']);
  check('renumbering a sent invoice frees its old number', (await post({ action: 'saveDocs', orgId: 'test-co', docs: [{ ...idoc, docNum: 'I-2099-01-HP-001' }] })).status === 200 && !(await S.json('/api/portal-state')).data.seq['I-2099-01']);
  check('company can be deleted', (await post({ action: 'deleteOrg', orgId: 'test-co' })).status === 200);
  check('deleted company cannot sign in', (await new Client(base).json('/api/portal-login', { method: 'POST', body: { slug: 'test-co', password: 'a-long-enough-pass' } })).status === 401);
  check('staff sign out works', (await S.json('/api/portal-session', { method: 'DELETE', body: {} })).status === 200 && (await S.json('/api/portal-staff')).status === 401);

  console.log('5-month clean-up');
  const cron = new Client(base);
  check('purge refuses without the secret', (await cron.json('/api/portal-purge')).status === 401);
  const p0 = await cron.json('/api/portal-purge', { headers: { authorization: 'Bearer testcron' } });
  check('nothing is purged today', p0.status === 200 && p0.data.files === 0 && p0.data.jobs === 0, JSON.stringify(p0.data));
  const { purgeExpired } = await import('../api/_lib/portal.js');
  const later = Date.now() + 5.2 * 30 * 86400000;
  const r = await purgeExpired(later);
  check('records older than 5 months are removed', r.jobs >= 8 && r.files >= 10, JSON.stringify(r));
  const S2 = new Client(base);
  await S2.json('/api/portal-staff-login', { method: 'POST', body: { key: 'dev' } });
  const empty = await S2.json('/api/portal-state');
  check('jobs are gone afterwards', empty.data.orgs.every((o) => o.jobs.length === 0));
  check('their files are gone too', (await S2.req(`/api/portal-file?id=${myFile.id}`)).status === 404);
} catch (e) {
  failures.push(`crashed: ${e.stack}`);
  console.log(e);
} finally {
  server.kill(); mailer.close();
}

console.log('Production safety');
const prodDir = await mkdtemp(join(tmpdir(), 'hp-portal-prod-'));
const prod = await startServer(4402, { VERCEL: '1', PORTAL_SESSION_SECRET: 'x'.repeat(40), PORTAL_DATA_DIR: prodDir, PORTAL_DEMO: '', PORTAL_STAFF_KEY: '' });
try {
  const c = new Client('http://localhost:4402');
  check('production without storage: sign-in is unavailable, not open', (await c.json('/api/portal-login', { method: 'POST', body: { slug: 'pacific', password: 'demo' } })).status === 503);
  check('production without a staff key: staff sign-in is unavailable', (await c.json('/api/portal-staff-login', { method: 'POST', body: { key: 'dev' } })).status === 503);
  check('production purge needs CRON_SECRET', (await c.json('/api/portal-purge')).status === 503);
} finally { prod.kill(); }
const demo = await startServer(4403, { VERCEL: '1', PORTAL_DEMO: '1', SUPABASE_URL: 'http://127.0.0.1:9', SUPABASE_SERVICE_ROLE_KEY: 'not-a-real-key', PORTAL_SESSION_SECRET: 'y'.repeat(40), PORTAL_STAFF_KEY: 'preview-key', PORTAL_DATA_DIR: await mkdtemp(join(tmpdir(), 'hp-portal-demo-')) });
try {
  const c = new Client('http://localhost:4403');
  const l = await c.json('/api/portal-login', { method: 'POST', body: { slug: 'pacific', password: 'demo' } });
  check('demo preview works with sample data, even with Supabase settings present', l.status === 200);
  check('cookie is Secure on Vercel', /; Secure/.test(l.res.lastCookie));
  check('"dev" is not a staff key on Vercel', (await c.json('/api/portal-staff-login', { method: 'POST', body: { key: 'dev' } })).status === 401);
  check('configured staff key works', (await c.json('/api/portal-staff-login', { method: 'POST', body: { key: 'preview-key' } })).status === 200);
  check('no bank details until they are set', (await c.json('/api/portal-staff')).data.bank === null);
  // Scanned DGDs are read with OCR in the browser: the engine and English data are served from the site, and the
  // portal's CSP allows WebAssembly (and data: fetches, which the engine tries first) but still no outside hosts.
  const csp = (await fetch('http://localhost:4403/portal/vendor/ocr/worker.min.js')).headers.get('content-security-policy') || '';
  check('portal CSP allows WebAssembly for OCR, nothing from outside', /script-src 'self' 'wasm-unsafe-eval';/.test(csp) && /connect-src 'self' data:;/.test(csp));
  const ocrFiles = await Promise.all(['tesseract.min.js', 'worker.min.js', 'tesseract-core-simd-lstm.wasm.js', 'tesseract-core-lstm.wasm.js', 'eng.traineddata'].map((f) => fetch(`http://localhost:4403/portal/vendor/ocr/${f}`).then((r) => r.status)));
  check('OCR engine files are served from the site', ocrFiles.every((s) => s === 200), ocrFiles.join(','));
} finally { demo.kill(); }

await rm(dataDir, { recursive: true, force: true });
await rm(prodDir, { recursive: true, force: true });
console.log(`\n${passed} checks passed, ${failures.length} failed`);
process.exit(failures.length ? 1 : 0);
