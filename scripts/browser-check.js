import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {randomBytes} from 'node:crypto';
import {chromium} from 'playwright';
import AxeBuilder from '@axe-core/playwright';

const base=process.env.BROWSER_TEST_URL??'http://127.0.0.1:3000';
const {ADMIN_EMAIL,ADMIN_PASSWORD}=process.env;
assert.ok(ADMIN_EMAIL&&ADMIN_PASSWORD,'Configure as credenciais administrativas de demonstração para o teste.');
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:process.env.CHROMIUM_ARGS?JSON.parse(process.env.CHROMIUM_ARGS):[]});
const adminBrowser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:process.env.CHROMIUM_ARGS?JSON.parse(process.env.CHROMIUM_ARGS):[]});
const patient=await browser.newContext({viewport:{width:390,height:844}}),staff=await adminBrowser.newContext({viewport:{width:1800,height:1100}});
const page=await patient.newPage(),admin=await staff.newPage();
const errors=[],inspections=[];let number=0;
for(const tab of [page,admin]){tab.setDefaultTimeout(12000);tab.on('pageerror',e=>errors.push(e.message));}
const button=(tab,name)=>tab.getByRole('button',{name,exact:true});
const heading=(tab,name)=>tab.getByRole('heading',{name,exact:true}).waitFor();
const email='visual-'+randomBytes(5).toString('hex')+'@conecta.test',password='Senha-Visual!2026';
const screenshots='docs/screenshots-v2';
await mkdir(screenshots,{recursive:true});
async function inspect(tab,name){
 await tab.evaluate(()=>document.fonts.ready);
 await tab.locator('img').evaluateAll(async imgs=>{await Promise.all(imgs.map(i=>i.decode().catch(()=>{})));});
 const broken=await tab.locator('img').evaluateAll(imgs=>imgs.filter(i=>!i.complete||i.naturalWidth===0).map(i=>i.getAttribute('src')));
 assert.deepEqual(broken,[],'Recursos quebrados em '+name);
 const titleLayout=await tab.locator('.portal-title').evaluate(el=>{const title=el.querySelector('strong').getBoundingClientRect(),subtitle=el.querySelector('small').getBoundingClientRect();return subtitle.top>=title.bottom-1;});
 assert.ok(titleLayout,'Título e subtítulo do cabeçalho devem ocupar linhas separadas em '+name);
 assert.ok(await tab.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Rolagem horizontal em '+name);
 const axe=await new AxeBuilder({page:tab}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();
 await tab.screenshot({path:`${screenshots}/${String(++number).padStart(2,'0')}-${name}.png`,fullPage:true});
 const violations=axe.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))}));
 inspections.push({screen:name,width:tab.viewportSize().width,violations});
 await writeFile('docs/evidencias/inspecoes-v2.json',JSON.stringify(inspections,null,2));
 assert.deepEqual(violations,[],name);
 console.log(name+' — axe: 0 violações; imagens carregadas; sem rolagem horizontal');
}
async function login(tab,mail,secret,professional=false){
 await heading(tab,professional?'Login do Médico':'Login do Paciente');
 await tab.getByLabel('E-mail fictício').fill(mail);await tab.getByLabel('Senha',{exact:true}).fill(secret);
 await button(tab,'Mostrar senha').click();assert.equal(await tab.locator('[name=password]').getAttribute('type'),'text');await button(tab,'Ocultar senha').click();
 await tab.locator('form').getByRole('button',{name:'Entrar',exact:true}).click();
}
async function logout(tab){await tab.getByRole('button',{name:/Olá,/}).click();await tab.getByRole('dialog',{name:'Sua conta'}).getByRole('button',{name:'Sair',exact:true}).click();}
try{
 console.log('Chromium '+browser.version());
 await page.goto(base);await heading(page,'Agende com antecedência e sem sair de casa.');await inspect(page,'home-mobile');
 await page.setViewportSize({width:1800,height:1100});await inspect(page,'home-desktop');
 await button(page,'Criar conta').click();await page.getByLabel('Nome fictício').fill('Paciente Visual');await page.getByLabel('E-mail fictício').fill(email);await page.getByLabel('Senha',{exact:true}).fill(password);await page.locator('form').getByRole('button',{name:'Criar conta',exact:true}).click();await page.getByText('Conta criada.',{exact:false}).waitFor();
 await inspect(page,'login-paciente-desktop');await login(page,email,password);await heading(page,'Olá, Paciente!');
 await inspect(page,'painel-paciente-vazio-desktop');
 await page.setViewportSize({width:390,height:844});await inspect(page,'painel-paciente-mobile');
 await button(page,'Abrir menu').click();await page.getByRole('dialog',{name:'Menu principal'}).getByText('Vacinação',{exact:true}).click();await inspect(page,'menu-mobile');await page.keyboard.press('Escape');
 await button(page,'Ver histórico').click();await heading(page,'Nenhuma consulta encontrada');await inspect(page,'historico-vazio-mobile');
 await button(page,'Novo agendamento').click();await page.getByRole('button',{name:/Clínica Geral/}).click();await inspect(page,'profissionais-mobile');
 await page.setViewportSize({width:1800,height:1100});await inspect(page,'profissionais-desktop');
 await page.getByRole('button',{name:/Dra\. Joana Demo.*UBS Nova Marabá/}).click();await page.getByLabel('Data da consulta').selectOption({index:1});await page.getByRole('radio').first().check();await button(page,'Revisar agendamento').click();await heading(page,'Confira os dados da consulta');
 await page.getByRole('radio',{name:'Encaminhamento',exact:true}).check();await page.getByRole('radio',{name:'Não',exact:true}).check();await inspect(page,'confirmacao-desktop');
 await page.setViewportSize({width:390,height:844});await inspect(page,'confirmacao-mobile');await button(page,'Confirmar agendamento').click();await page.getByText('Consulta agendada com sucesso.').waitFor();await page.locator('.badge').getByText('Agendada',{exact:true}).waitFor();
 const code=await page.locator('.appointment-title .eyebrow').textContent();
 await admin.goto(base);await button(admin,'Área do profissional').first().click();await inspect(admin,'login-profissional-desktop');await login(admin,ADMIN_EMAIL,ADMIN_PASSWORD,true);await heading(admin,'Suas consultas');
 const card=admin.locator('article.appointment').filter({hasText:code});await card.getByLabel('Novo status').selectOption('confirmed');await button(card,'Salvar status').click();await card.locator('.badge').getByText('Confirmada',{exact:true}).waitFor();await inspect(admin,'area-profissional-desktop');
 await admin.setViewportSize({width:390,height:844});await inspect(admin,'area-profissional-mobile');
 await button(page,'Atualizar lista').click();await page.locator('.badge').getByText('Confirmada',{exact:true}).waitFor();await inspect(page,'consulta-confirmada-mobile');
 // Confirm database values return through the authenticated API, not static labels.
 const appointments=await page.evaluate(async()=>{const r=await fetch('/api/appointments');return r.json();});assert.equal(appointments[0].visitType,'referral');assert.equal(appointments[0].firstVisit,false);
 await button(page,'Cancelar consulta').click();await page.getByRole('dialog').waitFor();await button(page,'Manter consulta').click();await button(page,'Cancelar consulta').click();await button(page,'Confirmar cancelamento').click();await page.locator('.badge').getByText('Cancelada',{exact:true}).waitFor();await inspect(page,'consulta-cancelada-mobile');
 await page.getByRole('button',{name:'ConectaSUS+, página inicial',exact:true}).click();await heading(page,'Olá, Paciente!');
 // A second booking exercises real direct time buttons and dashboard cancellation.
 await button(page,'Novo agendamento').click();await page.getByRole('button',{name:/Clínica Geral/}).click();await page.getByRole('button',{name:/^Agendar UBS Nova Marabá às/}).first().click();await button(page,'Confirmar agendamento').click();await page.getByText('Consulta agendada com sucesso.').waitFor();await page.getByRole('button',{name:'ConectaSUS+, página inicial',exact:true}).click();await page.locator('.next-card').getByRole('heading',{name:'Dra. Joana Demo'}).waitFor();
 await page.setViewportSize({width:1800,height:1100});await inspect(page,'painel-paciente-com-consulta-desktop');await button(page,'Cancelar').click();await button(page,'Confirmar cancelamento').click();await page.getByText('Você ainda não tem consultas futuras.').waitFor();
 await page.getByRole('button',{name:/Olá,/}).click();await inspect(page,'menu-conta-desktop');await page.keyboard.press('Escape');
 await button(page,'Política de privacidade').click();await heading(page,'Privacidade e segurança');await inspect(page,'privacidade-desktop');await button(page,'← Voltar ao início').click();
 // Populate extra demonstration records to verify pagination against actual API results.
 await page.evaluate(async()=>{const catalog=await (await fetch('/api/catalog')).json();for(const slot of catalog.slice(0,3)){const response=await fetch('/api/appointments',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({slotId:slot.id})});if(!response.ok)throw new Error('Falha ao preparar paginação');}});
 await button(page,'Ver histórico').click();await page.getByLabel('Itens por página — Consultas').selectOption('2');const previous=await page.locator('.appointment-title .eyebrow').first().textContent();await button(page,'Próxima página — Consultas').click();assert.notEqual(await page.locator('.appointment-title .eyebrow').first().textContent(),previous);await inspect(page,'historico-paginado-desktop');
 await page.getByLabel('Filtrar por status').selectOption('completed');await heading(page,'Nenhuma consulta encontrada');await page.getByLabel('Filtrar por status').selectOption('cancelled');assert.equal(await page.locator('article.appointment').count(),2);
 await logout(page);await heading(page,'Agende com antecedência e sem sair de casa.');await button(page,'Alto contraste').click();assert.equal(await page.locator('html').getAttribute('data-contrast'),'high');await button(page,'Alto contraste').click();await page.locator('.skip').focus();await page.keyboard.press('Enter');assert.equal(await page.evaluate(()=>document.activeElement.id),'conteudo');assert.deepEqual(errors,[]);
 console.log('Fluxos completos aprovados; os recursos PNG originais e demais imagens locais carregaram sem erro. Nenhum erro JavaScript de página.');
}finally{await Promise.all([browser.close(),adminBrowser.close()]);}
