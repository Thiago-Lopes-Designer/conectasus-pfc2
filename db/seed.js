import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { database, transaction } from '../server/db.js';
import { hashPassword } from '../server/password.js';

export async function initialize(db, { adminEmail, adminPassword, patientPassword }) {
  if (!adminEmail?.endsWith('.test') || !adminPassword || adminPassword.length < 10)
    throw new Error('Defina ADMIN_EMAIL fictício (.test) e ADMIN_PASSWORD com 10 caracteres ou mais.');
  const schema = await readFile(new URL('./schema.sql', import.meta.url), 'utf8');
  for (const statement of schema.split(';').map(s => s.trim()).filter(Boolean)) await db.query(statement);
  // Idempotent upgrade: preserve existing appointments and credentials.
  const [columns] = await db.query("SHOW COLUMNS FROM appointments");
  if (!columns.some(c=>c.Field==='visit_type')) await db.query("ALTER TABLE appointments ADD visit_type ENUM('first','return','referral') NOT NULL DEFAULT 'first'");
  if (!columns.some(c=>c.Field==='first_visit')) await db.query("ALTER TABLE appointments ADD first_visit BOOLEAN NOT NULL DEFAULT TRUE");
  const [specialtyColumns] = await db.query("SHOW COLUMNS FROM specialties");
  if (!specialtyColumns.some(c=>c.Field==='professional_name')) await db.query("ALTER TABLE specialties ADD professional_name VARCHAR(100) NOT NULL DEFAULT 'Equipe demonstrativa'");
  const accounts = [['Administração Demo', adminEmail, adminPassword, 'admin']];
  if (patientPassword) accounts.push(['Paciente Demo', 'paciente@conecta.test', patientPassword, 'patient']);
  await transaction(db, async conn => {
    for (const [name,email,password,role] of accounts) {
      const [existing] = await conn.execute('SELECT role FROM users WHERE email=? FOR UPDATE', [email]);
      if (existing[0] && existing[0].role !== role) throw new Error('E-mail de demonstração já associado a outro perfil.');
      if (!existing.length) await conn.execute('INSERT INTO users (name,email,password_hash,role) VALUES (?,?,?,?)',
        [name,email,await hashPassword(password),role]);
    }
    await conn.query(`INSERT IGNORE INTO specialties (id,name,description) VALUES
      (1,'Clínica Geral','Avaliação inicial e acompanhamento de saúde'),
      (2,'Pediatria','Atendimento para crianças e adolescentes'),
      (3,'Cardiologia','Acompanhamento da saúde do coração'),
      (4,'Odontologia','Prevenção e cuidados com a saúde bucal'),
      (5,'Ginecologia','Acompanhamento da saúde da mulher'),
      (6,'Dermatologia','Cuidados com a saúde da pele')`);
    for (const [index,name] of ['Dra. Joana Demo','Dr. Pedro Demo','Dra. Luísa Demo','Dr. André Demo','Dra. Clara Demo','Dr. Rafael Demo'].entries()) await conn.execute('UPDATE specialties SET professional_name=? WHERE id=?',[name,index+1]);
    await conn.query(`INSERT IGNORE INTO units VALUES
      (1,'UBS Nova Marabá','Nova Marabá · Unidade simulada'),
      (2,'UBS Cidade Nova','Cidade Nova · Unidade simulada'),
      (3,'UBS Marabá Pioneira','Marabá Pioneira · Unidade simulada')`);
    const values = [];
    const today = new Date(Date.now() - 3 * 3600_000).toISOString().slice(0,10);
    const days = Array.from({length: 45}, (_, index) => new Date(Date.parse(today) + (index + 1) * 86400_000))
      .filter(day => day.getUTCDay() > 0 && day.getUTCDay() < 6);
    for (let specialty=1; specialty<=6; specialty++) {
      for (const unit of [1, 2 + specialty % 2]) {
        for (const day of days) {
          for (const time of ['08:00:00','09:30:00','14:00:00']) {
            const utc = new Date(day.toISOString().slice(0,10) + 'T' + time + '-03:00');
            values.push([specialty, unit, utc.toISOString().slice(0,19).replace('T',' ')]);
          }
        }
      }
    }
    await conn.query('INSERT IGNORE INTO slots (specialty_id,unit_id,starts_at) VALUES ?', [values]);
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const db = database();
  try {
    await initialize(db, {
      adminEmail: process.env.ADMIN_EMAIL,
      adminPassword: process.env.ADMIN_PASSWORD,
      patientPassword: process.env.DEMO_PATIENT_PASSWORD
    });
    console.log('Estrutura, catálogo e agenda fictícia prontos.');
  } finally {
    await db.end();
  }
}
