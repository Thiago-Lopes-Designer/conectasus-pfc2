import express from 'express';
import { rateLimit } from 'express-rate-limit';
import { createHash, randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { transaction } from './db.js';
import { hashPassword, verifyPassword } from './password.js';
import { transitions } from '../shared.js';

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const sessionKey = 'conecta_session';
const sessionAge = 8 * 60 * 60 * 1000;
const tokenHash = token => createHash('sha256').update(token).digest('hex');
const fakeEmail = /^[a-z0-9._+-]+@[a-z0-9.-]+\.test$/i;
const publicUser = ({ id, name, email, role }) => ({ id, name, email, role });
const dummyHash = await hashPassword(randomBytes(32).toString('hex'));
const dist = fileURLToPath(new URL('../dist/', import.meta.url));

function id(value) {
  const number = Number(value);
  if (!/^\d+$/.test(String(value)) || !Number.isSafeInteger(number) || number < 1 || number > 4294967295) {
    throw new HttpError(400, 'Seleção inválida. Confira os dados e tente novamente.');
  }
  return number;
}

function credentialInput(body) {
  const { email, password } = body ?? {};
  if (typeof email !== 'string' || email.length > 190 || !fakeEmail.test(email.trim()))
    throw new HttpError(400, 'Use um e-mail fictício terminado em .test.');
  if (typeof password !== 'string' || password.length < 10 || password.length > 128)
    throw new HttpError(400, 'Informe uma senha entre 10 e 128 caracteres.');
  return { email: email.trim().toLowerCase(), password };
}

function requestToken(req) {
  return req.headers.cookie?.match(/(?:^|;\s*)conecta_session=([a-f0-9]{64})(?:;|$)/)?.[1];
}

const appointmentSelect = `
  SELECT a.id, a.status, a.visit_type AS visitType, a.first_visit AS firstVisit, s.starts_at AS startsAt, sp.name AS specialty, sp.professional_name AS professional,
         u.name AS unit, u.address, p.name AS patient,
         (s.starts_at > UTC_TIMESTAMP() AND a.status IN ('scheduled','confirmed')) AS canCancel
  FROM appointments a JOIN slots s ON s.id = a.slot_id
  JOIN specialties sp ON sp.id = s.specialty_id JOIN units u ON u.id = s.unit_id
  JOIN users p ON p.id = a.patient_id`;

function serializeAppointment(row) {
  return {...row, startsAt: row.startsAt.replace(' ', 'T') + 'Z', firstVisit: Boolean(row.firstVisit), canCancel: Boolean(row.canCancel)};
}

export function createApp(db, { secureCookies = false, trustProxy = false } = {}) {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', trustProxy);
  app.use((_req, res, next) => {
    res.set({
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
      'Content-Security-Policy': "default-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'"
    });
    next();
  });

  const api = express.Router();
  app.use('/api', api);
  api.use((req, res, next) => {
    res.set('Cache-Control', 'no-store');
    if (!['GET','HEAD','OPTIONS'].includes(req.method)) {
      if (req.get('Sec-Fetch-Site') === 'cross-site')
        throw new HttpError(403, 'Origem da solicitação inválida.');
      if (!req.is('application/json')) throw new HttpError(415, 'Envie os dados em formato JSON.');
    }
    next();
  });
  api.use(express.json({limit:'16kb'}));
  const limit = rateLimit({
    windowMs: 15 * 60_000, limit: 40, standardHeaders: 'draft-8', legacyHeaders: false,
    message: {error:'Muitas tentativas. Aguarde alguns minutos e tente novamente.'}
  });
  const cookies = { httpOnly: true, sameSite: 'strict', secure: secureCookies, path: '/' };

  api.get('/health', async (_req, res) => {
    try {
      await db.query('SELECT 1 FROM specialties LIMIT 1');
      res.json({status:'ok'});
    } catch {
      res.status(503).json({status:'unavailable'});
    }
  });

  api.post('/register', limit, async (req, res) => {
    const { email, password } = credentialInput(req.body);
    const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';
    if (name.length < 2 || name.length > 100)
      throw new HttpError(400, 'Informe um nome fictício entre 2 e 100 caracteres.');
    try {
      await db.execute('INSERT INTO users (name,email,password_hash) VALUES (?,?,?)',
        [name,email,await hashPassword(password)]);
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') throw new HttpError(409, 'Esse e-mail já tem uma conta. Faça login.');
      throw error;
    }
    res.status(201).json({registered:true});
  });

  api.post('/login', limit, async (req, res) => {
    const { email, password } = credentialInput(req.body);
    const [[user]] = await db.execute('SELECT id,name,email,role,password_hash FROM users WHERE email=?', [email]);
    const valid = await verifyPassword(password, user?.password_hash ?? dummyHash);
    if (!user || !valid) throw new HttpError(401, 'E-mail ou senha incorretos.');
    const token = randomBytes(32).toString('hex');
    const previous = requestToken(req);
    await db.execute('DELETE FROM sessions WHERE expires_at <= UTC_TIMESTAMP()');
    await transaction(db, async conn => {
      if (previous) await conn.execute('DELETE FROM sessions WHERE token_hash=?', [tokenHash(previous)]);
      await conn.execute('INSERT INTO sessions VALUES (?,?,UTC_TIMESTAMP() + INTERVAL 8 HOUR)', [tokenHash(token), user.id]);
    });
    res.cookie(sessionKey, token, {...cookies, maxAge:sessionAge}).json(publicUser(user));
  });

  api.use(async (req, _res, next) => {
    const token = requestToken(req);
    if (token) {
      const [[user]] = await db.execute(`SELECT u.id,u.name,u.email,u.role
        FROM sessions s JOIN users u ON u.id=s.user_id
        WHERE s.token_hash=? AND s.expires_at>UTC_TIMESTAMP()`, [tokenHash(token)]);
      req.user = user;
    }
    if (!req.user) throw new HttpError(401, 'Entre na sua conta para continuar.');
    next();
  });
  const requireRole = role => (req, _res, next) => {
    if (req.user.role !== role) throw new HttpError(403, 'Seu perfil não tem acesso a essa ação.');
    next();
  };
  const patient = requireRole('patient');
  const admin = requireRole('admin');

  api.get('/session', (req, res) => res.json(req.user));
  api.post('/logout', async (req, res) => {
    await db.execute('DELETE FROM sessions WHERE token_hash=?', [tokenHash(requestToken(req))]);
    res.clearCookie(sessionKey, cookies).json({loggedOut:true});
  });

  api.get('/catalog', patient, async (_req, res) => {
    const [rows] = await db.query(`SELECT s.id, s.starts_at AS startsAt,
      sp.id AS specialtyId, sp.name AS specialty, sp.professional_name AS professional, sp.description,
      u.id AS unitId, u.name AS unit, u.address
      FROM slots s JOIN specialties sp ON sp.id=s.specialty_id JOIN units u ON u.id=s.unit_id
      LEFT JOIN appointments a ON a.occupied_slot=s.id
      WHERE s.starts_at>UTC_TIMESTAMP() AND a.id IS NULL ORDER BY s.starts_at, s.id`);
    res.json(rows.map(row => ({...row, startsAt: row.startsAt.replace(' ', 'T') + 'Z'})));
  });

  api.get('/appointments', patient, async (req, res) => {
    const [rows] = await db.execute(appointmentSelect + ' WHERE a.patient_id=? ORDER BY s.starts_at DESC, a.id DESC', [req.user.id]);
    res.json(rows.map(serializeAppointment));
  });

  api.get('/admin/appointments', admin, async (_req, res) => {
    const [rows] = await db.query(appointmentSelect + ' ORDER BY s.starts_at DESC, a.id DESC');
    res.json(rows.map(serializeAppointment));
  });

  api.post('/appointments', patient, async (req, res) => {
    const slot = id(req.body?.slotId);
    const visitType = req.body?.visitType ?? 'first';
    const firstVisit = req.body?.firstVisit ?? true;
    if (!['first','return','referral'].includes(visitType) || typeof firstVisit !== 'boolean') throw new HttpError(400,'Tipo de atendimento inválido.');
    try {
      const appointment = await transaction(db, async conn => {
        const [[available]] = await conn.execute('SELECT id FROM slots WHERE id=? AND starts_at>UTC_TIMESTAMP() FOR UPDATE', [slot]);
        if (!available) throw new HttpError(409, 'Este horário não está disponível. Escolha outro.');
        const [result] = await conn.execute("INSERT INTO appointments (patient_id,slot_id,status,visit_type,first_visit) VALUES (?,?,'scheduled',?,?)", [req.user.id,slot,visitType,firstVisit]);
        await conn.execute("INSERT INTO appointment_history (appointment_id,actor_id,status) VALUES (?,?,'scheduled')", [result.insertId,req.user.id]);
        const [[row]] = await conn.execute(appointmentSelect + ' WHERE a.id=?', [result.insertId]);
        return serializeAppointment(row);
      });
      res.status(201).json(appointment);
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') throw new HttpError(409, 'Outra pessoa reservou este horário. Escolha outro.');
      throw error;
    }
  });

  async function changeStatus(req, res, nextStatus, ownerOnly) {
    const appointmentId = id(req.params.id);
    const updated = await transaction(db, async conn => {
      const [[row]] = await conn.execute(`SELECT a.patient_id, a.status, s.starts_at>UTC_TIMESTAMP() AS future
        FROM appointments a JOIN slots s ON s.id=a.slot_id WHERE a.id=? FOR UPDATE OF a`, [appointmentId]);
      if (!row || (ownerOnly && row.patient_id !== req.user.id)) throw new HttpError(404, 'Consulta não encontrada.');
      if (row.status !== nextStatus) {
        if (!transitions[row.status].includes(nextStatus) || (ownerOnly && !row.future))
          throw new HttpError(409, 'Não é possível aplicar essa mudança no estado atual da consulta.');
        await conn.execute('UPDATE appointments SET status=? WHERE id=?', [nextStatus,appointmentId]);
        await conn.execute('INSERT INTO appointment_history (appointment_id,actor_id,status) VALUES (?,?,?)',
          [appointmentId,req.user.id,nextStatus]);
      }
      const [[current]] = await conn.execute(appointmentSelect + ' WHERE a.id=?', [appointmentId]);
      return serializeAppointment(current);
    });
    res.json(updated);
  }

  api.patch('/appointments/:id/cancel', patient, (req,res) => changeStatus(req,res,'cancelled',true));
  api.patch('/admin/appointments/:id/status', admin, (req,res) => changeStatus(req,res,req.body?.status,false));
  api.use((_req,res) => res.status(404).json({error:'Rota da API não encontrada.'}));

  app.use(express.static(dist));
  app.get('/', (_req,res) => res.sendFile(dist + 'index.html'));
  app.use((error, _req, res, _next) => {
    if (error instanceof HttpError) return res.status(error.status).json({error:error.message});
    if (error.type === 'entity.parse.failed') return res.status(400).json({error:'Dados inválidos.'});
    if (error.type === 'entity.too.large') return res.status(413).json({error:'Dados acima do limite.'});
    console.error(error.code || error.name);
    res.status(500).json({error:'Algo deu errado. Tente novamente em instantes.'});
  });
  return app;
}
