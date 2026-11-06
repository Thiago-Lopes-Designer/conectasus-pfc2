import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {once} from 'node:events';
import {randomBytes} from 'node:crypto';
import {test} from 'node:test';
import {database} from '../server/db.js';
import {createApp} from '../server/app.js';
import {initialize} from '../db/seed.js';

test('Integração HTTP com MySQL real', async t => {
  assert.ok(process.env.TEST_DATABASE_URL, 'Configure TEST_DATABASE_URL para um banco de teste com permissão CREATE DATABASE.');
  const root = database(process.env.TEST_DATABASE_URL);
  const schema = 'conecta_test_' + randomBytes(6).toString('hex');
  const url = new URL(process.env.TEST_DATABASE_URL);
  url.pathname = '/' + schema;
  const password = 'Senha-Ficticia!2026';
  const adminEmail = 'admin@conecta.test';
  await root.query('CREATE DATABASE ?? CHARACTER SET utf8mb4', [schema]);
  const db = database(url.href);
  let server;
  t.after(async () => {
    if (server) await new Promise(resolve => server.close(resolve));
    await db.end();
    try {await root.query('DROP DATABASE ??', [schema]);}
    finally {await root.end();}
  });

  const legacy=(await readFile(new URL('../db/schema.sql',import.meta.url),'utf8')).split('\n').filter(line=>!line.includes('professional_name') && !line.includes('visit_type') && !line.includes('first_visit')).join('\n').replace('description VARCHAR(180) NOT NULL,','description VARCHAR(180) NOT NULL');
  for(const statement of legacy.split(';').map(s=>s.trim()).filter(Boolean)) await db.query(statement);
  await initialize(db,{adminEmail, adminPassword:password});
  const [[version]] = await db.query('SELECT VERSION() AS engine');
  t.diagnostic('Banco sob teste: MySQL ' + version.engine);
  server = createApp(db).listen(0,'127.0.0.1');
  await once(server,'listening');
  const base = 'http://127.0.0.1:' + server.address().port + '/api';
  async function call(path, {method='GET', data, cookie, headers={}} = {}) {
    const response = await fetch(base+path, {method,headers:{
      ...(method === 'GET' ? {} : {'Content-Type':'application/json'}),
      ...(cookie ? {Cookie:cookie} : {}), ...headers},
      body:method === 'GET' ? undefined : JSON.stringify(data ?? {})});
    return {status:response.status, body:await response.json(), cookie:response.headers.get('set-cookie')};
  }
  const register = (email,name='Pessoa Demo') => call('/register',{method:'POST',data:{name,email,password,role:'admin'}});
  const login = (email,value=password) => call('/login',{method:'POST',data:{email,password:value}});
  const reserve = (cookie,slotId) => call('/appointments',{method:'POST',cookie,data:{slotId}});
  const change = (cookie,id,status) => call('/admin/appointments/'+id+'/status',{method:'PATCH',cookie,data:{status}});
  const cancel = (cookie,id) => call('/appointments/'+id+'/cancel',{method:'PATCH',cookie});
  let a,b,admin,slots,first,owner,other,second;

  await t.test('Migração preserva contas e consultas existentes', async () => {
    const [[before]] = await db.query('SELECT COUNT(*) AS total FROM users');
    await initialize(db,{adminEmail, adminPassword:password});
    const [[after]] = await db.query('SELECT COUNT(*) AS total FROM users');
    assert.equal(after.total,before.total);
  });
  await t.test('Saúde da aplicação e acesso anônimo bloqueado', async () => {
    assert.equal((await call('/health')).status,200);
    assert.equal((await call('/appointments')).status,401);
  });
  await t.test('Cadastro fictício, unicidade e credencial inválida', async () => {
    assert.equal((await register('a@example.com')).status,400);
    assert.equal((await register('a@conecta.test','Ana Demo')).status,201);
    assert.equal((await register('A@conecta.test')).status,409);
    assert.equal((await register('b@conecta.test','Bia Demo')).status,201);
    assert.equal((await login('a@conecta.test','Senha-Errada!')).status,401);
  });
  await t.test('Sessões e separação dos papéis', async () => {
    const responses = await Promise.all([login('a@conecta.test'), login('b@conecta.test'), login(adminEmail)]);
    assert.deepEqual(responses.map(x=>x.status),[200,200,200]);
    assert.deepEqual(responses.map(x=>x.body.role),['patient','patient','admin']);
    assert.ok(responses.every(x=>x.cookie.includes('HttpOnly') && x.cookie.includes('SameSite=Strict')));
    [a,b,admin] = responses.map(x=>x.cookie.split(';')[0]);
    assert.equal((await call('/admin/appointments',{cookie:a})).status,403);
    assert.equal((await call('/appointments',{cookie:admin})).status,403);
    assert.equal((await call('/logout',{method:'POST',cookie:a,headers:{'Sec-Fetch-Site':'cross-site'}})).status,403);
  });
  await t.test('Catálogo futuro, reserva inválida e disputa pela mesma vaga', async () => {
    const catalog = await call('/catalog',{cookie:a});
    assert.equal(catalog.status,200);
    assert.ok(catalog.body.length > 2 && catalog.body.every(x=>Date.parse(x.startsAt) > Date.now()));
    slots = catalog.body;
    assert.equal((await reserve(a,'inválido')).status,400);
    assert.equal((await reserve(a,4294967295)).status,409);
    const results = await Promise.all([reserve(a,slots[0].id),reserve(b,slots[0].id)]);
    assert.deepEqual(results.map(x=>x.status).sort(),[201,409]);
    const winner = results.findIndex(x=>x.status === 201);
    first = results[winner].body;
    [owner,other] = winner === 0 ? [a,b] : [b,a];
    assert.equal(first.status,'scheduled');
    assert.equal((await call('/catalog',{cookie:owner})).body.some(x=>x.id===slots[0].id),false);
  });
  await t.test('Isolamento, cancelamento, histórico e reabertura da vaga', async () => {
    assert.equal((await call('/appointments',{cookie:owner})).body[0].id,first.id);
    assert.equal((await call('/appointments',{cookie:other})).body.length,0);
    assert.equal((await cancel(other,first.id)).status,404);
    assert.equal((await cancel(owner,first.id)).body.status,'cancelled');
    assert.equal((await cancel(owner,first.id)).status,200);
    assert.equal((await call('/appointments',{cookie:owner})).body[0].status,'cancelled');
    assert.equal((await call('/catalog',{cookie:other})).body.some(x=>x.id===slots[0].id),true);
    const retry = await reserve(other,slots[0].id);
    assert.equal(retry.status,201);
    second = retry.body;
    assert.notEqual(second.id,first.id);
    const [history] = await db.execute('SELECT status FROM appointment_history WHERE appointment_id=? ORDER BY id',[first.id]);
    assert.deepEqual(history.map(x=>x.status),['scheduled','cancelled']);
  });
  await t.test('Status administrativos e acompanhamento pelo paciente', async () => {
    assert.equal((await call('/admin/appointments',{cookie:admin})).body.length,2);
    assert.equal((await change(owner,second.id,'confirmed')).status,403);
    assert.equal((await change(admin,second.id,'completed')).status,409);
    assert.equal((await change(admin,second.id,'confirmed')).body.status,'confirmed');
    assert.equal((await call('/appointments',{cookie:other})).body[0].status,'confirmed');
    assert.equal((await change(admin,second.id,'in_progress')).body.status,'in_progress');
    assert.equal((await cancel(other,second.id)).status,409);
    assert.equal((await change(admin,second.id,'completed')).body.status,'completed');
    assert.equal((await change(admin,second.id,'cancelled')).status,409);
  });
  await t.test('Horário passado, restrição de cancelamento e logout', async () => {
    const fresh = await reserve(owner,slots[1].id);
    assert.equal(fresh.status,201);
    await db.execute('UPDATE slots SET starts_at=UTC_TIMESTAMP() - INTERVAL 1 DAY WHERE id=?',[slots[1].id]);
    assert.equal((await reserve(other,slots[1].id)).status,409);
    assert.equal((await cancel(owner,fresh.body.id)).status,409);
    assert.equal((await call('/logout',{method:'POST',cookie:owner})).status,200);
    assert.equal((await call('/session',{cookie:owner})).status,401);
  });
  await t.test('Novos campos são validados e persistidos', async () => {
    a=(await login('a@conecta.test')).cookie.split(';')[0];
    const available = await call('/catalog',{cookie:a});
    const slotId=available.body[0].id;
    assert.equal((await call('/appointments',{method:'POST',cookie:a,data:{slotId,visitType:'invalid'}})).status,400);
    const created=await call('/appointments',{method:'POST',cookie:a,data:{slotId,visitType:'referral',firstVisit:false}});
    assert.equal(created.status,201);
    assert.equal(created.body.visitType,'referral');
    assert.equal(created.body.firstVisit,false);
    assert.ok(created.body.professional);
    const [[stored]]=await db.execute('SELECT visit_type,first_visit FROM appointments WHERE id=?',[created.body.id]);
    assert.equal(stored.visit_type,'referral');
    assert.equal(stored.first_visit,0);
    await initialize(db,{adminEmail,adminPassword:password});
    const [[preserved]]=await db.execute('SELECT visit_type,first_visit FROM appointments WHERE id=?',[created.body.id]);
    assert.deepEqual(preserved,stored);
  });

});
