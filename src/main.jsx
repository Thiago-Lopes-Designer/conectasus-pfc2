import React, {useEffect, useRef, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {ArrowLeft, ArrowRight, CalendarCheck, CalendarDays, Check, ChevronRight, ClipboardList, Clock3, HeartPulse, Info, LogOut, MapPin, Plus, RefreshCw, ShieldCheck, Stethoscope, UserRound} from 'lucide-react';
import {api, date, time, day} from './api.js';
import {statuses, transitions} from '../shared.js';
import {ProfessionalIdentity,ProviderCard,Pagination,EmptyHistory,CancelAppointment,Confirmation,visitLabels} from './Medical.jsx';
import './style.css';
import './figma.css';
import './fidelity.css';
import {Asset, Logo as FigmaLogo, Header, Footer, Original, Information} from './Layout.jsx';

const Icon = ({as: Component, size = 20}) => <Component size={size} aria-hidden="true"/>;
const steps = ['Especialidade', 'Unidade', 'Data e horário', 'Confirmação'];
const unique = (rows, key) => [...new Map(rows.map(row => [row[key], row])).values()];
const Btn = ({children, variant='primary', ...props}) => <button type="button" className={'btn ' + variant} {...props}>{children}</button>;
const Logo = FigmaLogo;
const Notice = ({error, success}) => <>{error && <p role="alert" className="notice error"><Icon as={Info}/>{error}</p>}{success && <p role="status" className="notice success"><Icon as={Check}/>{success}</p>}</>;
const Badge = ({status}) => <span className={'badge ' + status}><span aria-hidden="true"/>{statuses[status]}</span>;

function App() {
  const [user, setUser] = useState(undefined);
  const [page, setPage] = useState('home');
  const [authError, setAuthError] = useState('');
  const [flash, setFlash] = useState('');
  const [bookingQuery,setBookingQuery]=useState('');
  const heading = useRef(null);

  function go(next, message = '', query = '') {
    if(next==='book') setBookingQuery(query);
    setAuthError('');
    setFlash(message);
    setPage(next);
    window.scrollTo({top:0,behavior:'instant'});
  }

  function restore() {
    setUser(undefined);
    setAuthError('');
    api('/session').then(account => {
      setUser(account);
      go(account.role === 'admin' ? 'admin' : 'dashboard');
    }).catch(error => {
      setUser(null);
      if (error.status !== 401) setAuthError(error.message);
    });
  }

  useEffect(restore, []);
  useEffect(() => { if (page !== 'home') heading.current?.focus(); }, [page, user?.id]);

  async function logout() {
    try {
      await api('/logout','POST');
      setUser(null);
      go('home');
    } catch (error) {
      if (error.status === 401) {
        setUser(null);
        go('home');
      } else {
        setAuthError(error.message);
      }
    }
  }

  const initial = user?.role === 'admin' ? 'admin' : user ? 'dashboard' : 'home';
  return <>
    <a className="skip" href="#conteudo">Ir para o conteúdo</a>
    <Header user={user} go={go} logout={logout} page={page}/>
    <main id="conteudo" tabIndex="-1">
      {authError && <div className="wrap"><Notice error={authError}/>{!user && <Btn variant="outline" onClick={restore}>Tentar novamente</Btn>}</div>}
      {page.startsWith('info:') && <Information topic={page.slice(5)} go={go} user={user} heading={heading}/>}
      {user === undefined && <div className="wrap section" role="status">Carregando…</div>}
      {user === null && page === 'home' && <Home go={go}/>}
      {user === null && (page === 'login' || page === 'register' || page === 'staff-login') &&
        <Auth key={page} staff={page === 'staff-login'} register={page === 'register'} go={go} flash={flash} heading={heading}
          onLogin={account => {setUser(account); go(account.role === 'admin' ? 'admin' : 'dashboard');}}/>}
      {user?.role === 'patient' && page === 'dashboard' && <Dashboard user={user} go={go} heading={heading}/>}
      {user?.role === 'patient' && page === 'book' && <Booking go={go} heading={heading} initialSearch={bookingQuery}/>}
      {user && (page === 'appointments' || page === 'admin') &&
        <Appointments key={page} admin={page === 'admin'} flash={flash} go={go} heading={heading}/>}
    </main>
    {!page.startsWith('info:') && ['login','staff-login','register'].includes(page) ? null : <Footer go={go} user={user}/>}
  </>;
}

function Home({go}) {
  return <>
    <section className="hero public-hero"><div className="wrap hero-grid">
      <div>
        <h1><strong>Agende com<br/>antecedência</strong> e<br/>sem sair de casa.</h1>
        <div className="actions"><Btn onClick={() => go('login')}>Agendar consulta <Icon as={ArrowRight}/></Btn></div>
      </div>
    </div></section>
    <section className="wrap section centered"><p className="eyebrow">PASSO A PASSO</p><h2>Como funciona?</h2>
      <div className="feature-grid">
        {[[UserRound,'Faça seu login no sistema','Acesse sua conta de demonstração.'],[CalendarDays,'Escolha especialidade, unidade e horário','Encontre um atendimento disponível.'],[Check,'Agora é só aguardar o dia da sua consulta!','Acompanhe o status pelo portal.']].map(([icon,title,description], index) =>
          <article className="feature" key={title}><span className="feature-icon"><Icon as={icon} size={26}/></span><h3>{index+1}. {title}</h3><p>{description}</p></article>)}
      </div>
    </section>
    <section className="blue-band"><div className="wrap feature-grid">
      {[[Clock3,'Agilidade'],[CalendarCheck,'Comodidade'],[ShieldCheck,'Segurança']].map(([icon,title]) => <div key={title}><Icon as={icon} size={29}/><strong>{title}</strong></div>)}
    </div></section>
  </>;
}

function Auth({register, staff, go, onLogin, flash, heading}) {
  const [showPassword,setShowPassword]=useState(false);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState('');
  async function submit(event) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError('');
    try {
      const account = await api(register ? '/register' : '/login','POST',fields);
      if (register) go('login','Conta criada. Entre com seu e-mail fictício e senha.');
      else if (staff && account.role !== 'admin') { await api('/logout','POST'); setError('Este acesso é exclusivo do perfil administrativo. Use o acesso do paciente.'); } else onLogin(account);
    } catch (error) { setError(error.message); }
    finally { setBusy(false); }
  }
  return <section className="wrap section auth-grid">
    <aside className="auth-art"><Asset name="originais/login-govbr.png" alt="Imagem gov.br presente na referência visual do Figma"/><p>Referência visual do protótipo. O acesso abaixo é próprio e não utiliza uma conta gov.br.</p></aside>
    <div className="panel auth">
      <Btn variant="plain" onClick={() => go('home')}><Icon as={ArrowLeft} size={17}/> Voltar ao início</Btn>
      <Logo/><p className="eyebrow">{staff ? "ACESSO DO PROFISSIONAL / ADMINISTRADOR" : "ACESSO DO PACIENTE"}</p>
      <h1 ref={heading} tabIndex="-1">{register ? 'Criar conta' : staff ? 'Login do Médico' : 'Login do Paciente'}</h1>
      <p className="auth-description">{register ? "Crie sua conta de demonstração" : staff ? "Acesse sua conta para visualizar consultas" : "Acesse sua conta para agendar consultas"}</p><p className="auth-demo">Autenticação acadêmica própria · use e-mail <strong>.test</strong></p>
      <Notice error={error} success={flash}/>
      <form onSubmit={submit}>
        {register && <label>Nome fictício<input name="name" required minLength={2} maxLength={100} autoComplete="off" placeholder="Ex.: Ana Demo"/></label>}
        <label>E-mail fictício<input name="email" type="email" required maxLength={190} autoComplete="username" placeholder="ana@conecta.test"/></label>
        <div className="password-control"><label htmlFor="auth-password">Senha</label><span className="password-field"><input id="auth-password" name="password" type={showPassword?"text":"password"} required minLength={10} maxLength={128} autoComplete={register ? 'new-password' : 'current-password'} aria-describedby="password-hint"/><button type="button" aria-label={showPassword?"Ocultar senha":"Mostrar senha"} aria-pressed={showPassword} onClick={()=>setShowPassword(!showPassword)}>{showPassword?"Ocultar":"Mostrar"}</button></span></div>
        <small id="password-hint">Use pelo menos 10 caracteres e uma senha criada para esta demonstração.</small>
        <Btn type="submit" disabled={busy}>{busy ? 'Enviando…' : register ? 'Criar conta' : 'Entrar'} <Icon as={ArrowRight}/></Btn>
      </form>
      <button className="privacy-link text-link" onClick={()=>go('info:privacidade')}>Termos de uso e aviso de privacidade</button><details className="login-help"><summary>Precisa de ajuda para acessar?</summary><p>Use as credenciais fictícias configuradas no seu ambiente. A recuperação de senha não faz parte desta demonstração.</p></details><div className="auth-switch">{staff ? <>É paciente? <Btn variant="plain" onClick={()=>go('login')}>Acesse sua conta</Btn></> : <>{register ? 'Já tem conta?' : 'Ainda não tem conta?'} <Btn variant="plain" onClick={() => go(register ? 'login' : 'register')}>{register ? 'Fazer login' : 'Cadastre-se'}</Btn></>}</div>
    </div>
  </section>;
}

function CatalogSearch({go}) {
  const [rows,setRows]=useState([]),[specialty,setSpecialty]=useState(''),[error,setError]=useState('');
  useEffect(()=>{api('/catalog').then(setRows).catch(e=>setError(e.message));},[]);
  return <><form className="dashboard-search" onSubmit={e=>{e.preventDefault();go('book','',specialty);}}><p>Escolha sua especialidade e localização</p><div><label><span className="sr-only">Especialidade médica</span><select required value={specialty} onChange={e=>setSpecialty(e.target.value)}><option value="">Especialidade médica</option>{unique(rows,'specialtyId').map(row=><option key={row.specialtyId}>{row.specialty}</option>)}</select></label><label><span className="sr-only">Cidade</span><select><option>Marabá, PA</option></select></label><button aria-label="Buscar horários" type="submit"><Asset name="icon-1.png" width="25" height="25" alt=""/></button></div></form><Notice error={error}/></>;
}

function Dashboard({user,go,heading}) {
 const [rows,setRows]=useState([]),[error,setError]=useState(''),[loading,setLoading]=useState(true),[current,setCurrent]=useState(0),[success,setSuccess]=useState('');
 useEffect(()=>{api('/appointments').then(setRows).catch(e=>setError(e.message)).finally(()=>setLoading(false));},[]);
 const upcoming=rows.filter(r=>new Date(r.startsAt)>new Date()&&!['cancelled','completed'].includes(r.status)).sort((a,b)=>a.startsAt.localeCompare(b.startsAt));
 const active=upcoming[Math.min(current,Math.max(0,upcoming.length-1))];
 async function cancel(){try{const updated=await api('/appointments/'+active.id+'/cancel','PATCH');setRows(prev=>prev.map(row=>row.id===updated.id?updated:row));setSuccess('Consulta cancelada. O registro permanece no seu histórico.');return true;}catch(e){setError(e.message);return false;}}
 return <>
  <section className="patient-hero"><div className="shell patient-hero-grid"><div><h1 className="patient-greeting" ref={heading} tabIndex="-1">Olá, {user.name.split(' ')[0]}!</h1><h2><strong>Agende agora</strong><br/>sua consulta</h2><CatalogSearch go={go}/><button className="text-link new-booking" aria-label="Novo agendamento" onClick={()=>go('book')}>Novo agendamento →</button></div><Original name="painel-paciente.png" className="patient-illustration" alt="Ilustração de agendamento de saúde pelo celular"/></div></section>
  <section className="shell patient-cards"><Notice error={error} success={success}/><div className="patient-card-grid"><div className="next-consultation"><h2>Minha consulta</h2>{loading?<p role="status">Carregando consultas…</p>:active?<><article className="next-card"><div className="consultation-symbol"><Stethoscope size={70} aria-hidden="true"/></div><div className="next-copy"><h3>{active.professional||active.specialty}</h3><p>{active.unit}</p><p className="next-date">{date(active.startsAt)} | {time(active.startsAt)}</p><Badge status={active.status}/><div className="actions"><Btn onClick={()=>go('appointments')}>Ver consulta</Btn>{active.canCancel&&<CancelAppointment item={active} label="Cancelar" onConfirm={cancel}/>}</div></div></article>{upcoming.length>1&&<nav className="consultation-carousel" aria-label="Consultas futuras"><button aria-label="Consulta anterior" disabled={current===0} onClick={()=>setCurrent(current-1)}>‹</button>{upcoming.map((row,i)=><button key={row.id} aria-label={'Consulta futura '+(i+1)} aria-current={current===i?'page':undefined} onClick={()=>setCurrent(i)}>{i+1}</button>)}<button aria-label="Próxima consulta" disabled={current>=upcoming.length-1} onClick={()=>setCurrent(current+1)}>›</button></nav>}</>:<div className="next-card no-next"><CalendarDays size={42} aria-hidden="true"/><p>Você ainda não tem consultas futuras.</p><Btn onClick={()=>go('book')}>Agendar consulta</Btn></div>}</div><article className="history-card"><h2>Histórico de consultas</h2><div><ClipboardList size={90} aria-hidden="true"/><div><p>Acesse <strong>o seu histórico</strong> de consultas agendadas</p><button className="btn outline" onClick={()=>go('appointments')}>Ver histórico</button></div></div></article></div></section>
  <section className="shell campaign-section"><h2>Ministério da Saúde</h2><p className="image-disclosure">Banners do protótipo · conteúdo ilustrativo, sem integração oficial</p><div className="campaign-banners"><Original name="banner-vacinacao.png" alt="Movimento Nacional pela Vacinação: vacina é vida, vacina é para todos"/><Original name="banner-ze-gotinha.png" alt="Zé Gotinha na exposição dos 50 anos do Programa Nacional de Imunizações"/></div></section>
 </>;
}

function Booking({go, heading, initialSearch}) {
  const [step,setStep] = useState(0);
  const [search,setSearch] = useState(initialSearch || '');
  const [city,setCity] = useState('Marabá');
  const [resultsPage,setResultsPage]=useState(1),[resultsSize,setResultsSize]=useState(4);
  const [visitType,setVisitType] = useState('first');
  const [firstVisit,setFirstVisit] = useState(true);
  const [catalog,setCatalog] = useState(null);
  const [specialty,setSpecialty] = useState(null);
  const [unit,setUnit] = useState(null);
  const [selectedDay,setDay] = useState('');
  const [slot,setSlot] = useState(null);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState('');
  const stepHeading = useRef(null);
  const loaded = useRef(false);

  async function refresh() {
    try { setCatalog(await api('/catalog')); }
    catch (error) {setCatalog(null); setError(error.message);}
  }
  useEffect(() => {refresh();},[]);
  useEffect(() => {if (loaded.current) stepHeading.current?.focus(); loaded.current = true;},[step]);

  const specialties = unique(catalog ?? [],'specialtyId').sort((a,b) => a.specialtyId-b.specialtyId).filter(row=>row.specialty.toLocaleLowerCase('pt-BR').includes(search.toLocaleLowerCase('pt-BR')));
  const units = unique((catalog ?? []).filter(row => row.specialtyId === specialty?.specialtyId),'unitId');
  const slots = (catalog ?? []).filter(row => row.specialtyId === specialty?.specialtyId && row.unitId === unit?.unitId);
  const days = [...new Set(slots.map(row => day(row.startsAt)))];
  const options = slots.filter(row => day(row.startsAt) === selectedDay);
  const titles = ['Qual especialidade você procura?', 'Em qual unidade deseja ser atendido?', 'Qual data e horário funcionam para você?', 'Confira os dados da consulta'];

  function next(index) {
    setError('');
    setStep(index);
  }

  async function confirm() {
    setBusy(true);
    setError('');
    try {
      await api('/appointments','POST',{slotId:slot.id,visitType,firstVisit});
      go('appointments','Consulta agendada com sucesso.');
    } catch (error) {
      setError(error.message);
      if (error.status === 409) {
        setSlot(null);
        setStep(2);
        await refresh();
      }
    } finally {setBusy(false);}
  }

  return <section className={"booking-page " + (step===3?"is-confirmation":step===1?"has-results":"")}><div className="shell section">
    {step<3&&<Btn variant="plain" onClick={() => go('dashboard')}><Icon as={ArrowLeft}/> Voltar ao painel</Btn>}
    <h1 className={step===1||step===3?"sr-only":"page-title"} ref={heading} tabIndex="-1">Agendar consulta</h1>
    <ol className={"steps "+(step===1||step===3?"sr-only":"")} aria-label="Etapas do agendamento">{steps.map((label,index) => <li key={label} className={index <= step ? 'reached' : ''} aria-current={step === index ? 'step' : undefined}><span>{index < step ? <Icon as={Check} size={17}/> : index+1}</span>{label}</li>)}</ol>
    <div className="panel booking">
      <p className={step===1||step===3?"sr-only":"eyebrow"}>ETAPA {step+1} DE 4</p>
      <h2 className={step===1||step===3?"sr-only":undefined} ref={stepHeading} tabIndex="-1">{titles[step]}</h2>
      <Notice error={error}/>
      {!catalog && (error ? <Btn variant="outline" onClick={() => {setError('');refresh();}}>Tentar novamente</Btn> : <p role="status">Carregando horários…</p>)}
      {catalog && step === 0 && <div className="search-specialty"><label>Encontre sua especialidade e localização<input value={search} onChange={e=>{setSearch(e.target.value);if(step===1){setSpecialty(null);next(0);}}} placeholder="Buscar especialidade"/></label><label>Cidade<select value={city} onChange={e=>setCity(e.target.value)}><option>Marabá</option></select></label></div>}
      {catalog && step === 0 && <div className="choice-grid">{specialties.map(item => <button className="choice" key={item.specialtyId} onClick={() => {setSpecialty(item);setUnit(null);setDay('');setSlot(null);next(1);}}>
        <span className="feature-icon"><Icon as={Stethoscope}/></span><span><strong>{item.specialty}</strong><small>{item.description}</small></span><Icon as={ChevronRight}/></button>)}{!specialties.length && <p>Nenhuma especialidade com horário disponível no momento.</p>}</div>}
      {catalog && step === 1 && <><h3 className="results-title">{specialty?.specialty}<small>Marabá – PA</small></h3><p className="image-disclosure">Profissionais e unidades fictícios · fotos ilustrativas</p><div className="results-with-map"><div className="provider-results">{units.slice((resultsPage-1)*resultsSize,resultsPage*resultsSize).map(item=><ProviderCard key={item.unitId} item={item} available={catalog.filter(row=>row.specialtyId===item.specialtyId&&row.unitId===item.unitId)} onOpen={()=>{setUnit(item);setDay('');setSlot(null);next(2);}} onSelect={row=>{setUnit(item);setDay(day(row.startsAt));setSlot(row);next(3);}}/>)}{!units.length&&<p>Nenhuma unidade disponível para esta especialidade.</p>}</div><figure className="demonstration-map"><Original name="mapa-maraba.png" alt="Imagem estática do mapa de Marabá presente no protótipo Figma"/><figcaption>Mapa demonstrativo do Figma. Os pontos desta imagem não representam as unidades fictícias ou os horários do sistema. Sem navegação interativa.</figcaption></figure></div><Pagination total={units.length} page={resultsPage} pageSize={resultsSize} onPage={setResultsPage} onSize={setResultsSize} label="Profissionais"/></>}
      {catalog && step === 2 && <div className="date-selection">
        {days.length > 0 ? <label>Data da consulta<select value={selectedDay} onChange={event => {setDay(event.target.value);setSlot(null);setError('');}}>
          <option value="">Selecione uma data</option>{days.map(value => <option key={value} value={value}>{date(value + 'T12:00:00Z')}</option>)}</select></label> : <p>Nenhum horário disponível nesta unidade. Volte e escolha outra opção.</p>}
        {selectedDay && <fieldset><legend>Horários disponíveis · horário de Marabá</legend><div className="times">
          {options.map(item => <label className="time" key={item.id}><input type="radio" name="slot" checked={slot?.id === item.id} onChange={() => setSlot(item)}/>{time(item.startsAt)}</label>)}
          {!options.length && <p>Escolha outra data disponível.</p>}
        </div></fieldset>}
      </div>}
      {step === 3 && slot && <Confirmation slot={slot} visitType={visitType} setVisitType={setVisitType} firstVisit={firstVisit} setFirstVisit={setFirstVisit} busy={busy} onConfirm={confirm} onBack={()=>next(2)}/>}
      <div className="booking-actions">
        {step > 0 && step < 3 && <Btn variant="outline" disabled={busy} onClick={() => next(step-1)}><Icon as={ArrowLeft}/> Voltar</Btn>}
        {step === 2 && <Btn disabled={!slot} onClick={() => next(3)}>Revisar agendamento <Icon as={ArrowRight}/></Btn>}
      </div>
    </div>
  </div></section>;
}

function Details({item}) {
  return <dl className="details">
    {item.professional && <div><dt>Profissional fictício</dt><dd>{item.professional}</dd></div>}
    {item.visitType && <div><dt>Tipo de atendimento</dt><dd>{({first:'Primeira consulta',return:'Retorno',referral:'Encaminhamento'})[item.visitType]}<small>{item.firstVisit ? 'Primeira vez com o profissional' : 'Já atendido pelo profissional'}</small></dd></div>}<div><dt><Icon as={Stethoscope} size={17}/> Especialidade</dt><dd>{item.specialty}</dd></div>
    <div><dt><Icon as={MapPin} size={17}/> Unidade</dt><dd>{item.unit}<small>{item.address}</small></dd></div>
    <div><dt><Icon as={CalendarDays} size={17}/> Data</dt><dd>{date(item.startsAt)}</dd></div>
    <div><dt><Icon as={Clock3} size={17}/> Horário de Marabá</dt><dd>{time(item.startsAt)}</dd></div>
  </dl>;
}

function Appointments({admin,flash,go,heading}) {
  const [rows,setRows] = useState([]);
  const [filter,setFilter] = useState('');
  const [listPage,setListPage] = useState(1);
  const [listSize,setListSize]=useState(admin?2:4);
  const [dateFilter,setDateFilter]=useState('');
  const [loading,setLoading] = useState(true);
  const [pending,setPending] = useState(null);
  const [error,setError] = useState('');
  const [success,setSuccess] = useState(flash);
  const path = admin ? '/admin/appointments' : '/appointments';

  async function refresh() {
    setError('');
    setLoading(true);
    try {setRows(await api(path));}
    catch(error) {setError(error.message);}
    finally {setLoading(false);}
  }
  useEffect(() => {refresh();},[]);

  async function update(item,status) {
    setPending(item.id);
    setError('');
    setSuccess('');
    try {
      const updated = admin
        ? await api(path + '/' + item.id + '/status','PATCH',{status})
        : await api(path + '/' + item.id + '/cancel','PATCH');
      setRows(current => current.map(row => row.id === item.id ? updated : row));
      setSuccess(admin ? 'Status atualizado.' : 'Consulta cancelada. O registro permanece no seu histórico.');
      return true;
    } catch (error) {
      if (error.status === 409) await refresh();
      setError(error.message);
      return false;
    } finally {setPending(null);}
  }

  const visible = rows.filter(row => (!filter || row.status === filter) && (!dateFilter || day(row.startsAt)===dateFilter)).sort((a,b)=>admin?a.startsAt.localeCompare(b.startsAt):b.startsAt.localeCompare(a.startsAt));
  const safePage=Math.min(listPage,Math.max(1,Math.ceil(visible.length/listSize)));
  return <section className={"shell section consultation-list "+(admin?"professional-list":"patient-list")}>
    <p className="eyebrow">{admin ? 'GESTÃO DE AGENDAMENTOS' : 'ÁREA DO PACIENTE'}</p>
    <div className="list-heading"><div><h1 className="page-title" ref={heading} tabIndex="-1">{admin ? 'Suas consultas' : 'Minhas consultas'}</h1>
      <p>{admin ? 'Visualize os agendamentos e atualize o status do atendimento.' : 'Acompanhe o status dos seus agendamentos.'}</p></div>
      {!admin && <Btn onClick={() => go('book')}><Icon as={Plus}/> Novo agendamento</Btn>}</div>
    <div className="toolbar">{admin&&<label>Data do atendimento<input type="date" value={dateFilter} onChange={e=>{setDateFilter(e.target.value);setListPage(1);}}/></label>}<label>Filtrar por status<select value={filter} onChange={event => {setFilter(event.target.value);setListPage(1);}}>
      <option value="">Todos os status</option>{Object.entries(statuses).map(([code,label]) => <option value={code} key={code}>{label}</option>)}</select></label>
      <Btn variant="outline" disabled={loading || pending !== null} onClick={refresh}><Icon as={RefreshCw} size={17}/> Atualizar lista</Btn>
    </div>
    <Notice error={error} success={success}/>
    {loading && <p role="status">Carregando consultas…</p>}
    {!loading && !error && !visible.length && <EmptyHistory filtered={Boolean(filter||dateFilter)}/>}
    <div className="appointments" aria-busy={loading}>
      {visible.slice((safePage-1)*listSize,safePage*listSize).map((item,index,items) => <React.Fragment key={item.id}>{admin && (index===0 || day(items[index-1].startsAt)!==day(item.startsAt)) && <h2 className="date-group">{date(item.startsAt)}</h2>}<AppointmentCard item={item} admin={admin} disabled={pending !== null || loading} busy={pending === item.id} update={update}/></React.Fragment>)}
    </div>
    {!loading&&<Pagination total={visible.length} page={safePage} pageSize={listSize} onPage={setListPage} onSize={setListSize} label="Consultas"/>}
  </section>;
}

function AppointmentCard({item,admin,disabled,busy,update}) {
  const [selection,setSelection] = useState('');
  const article = useRef(null);
  const allowed = transitions[item.status];

  async function change(status) {
    if (await update(item,status)) {
      setSelection('');
      article.current?.focus();
    }
  }

  return <article className={"panel appointment "+(admin?"admin-appointment":"patient-appointment")} ref={article} tabIndex="-1">
    <div className="appointment-title"><div><p className="eyebrow">CONSULTA #{item.id}</p><h2>{admin?item.patient:item.professional||item.specialty}</h2>{admin ? <p>Paciente para {item.specialty}</p> : <p>{item.specialty}</p>}</div><Badge status={item.status}/></div>
    {admin?<div className="admin-patient-body"><div className="patient-avatar"><UserRound size={88} aria-hidden="true"/></div><div><p>{visitLabels[item.visitType]||'Primeira consulta'}</p><p>{item.firstVisit?'É a primeira consulta':'Não é a primeira consulta'}</p><p className="admin-unit">{item.unit}</p><span className="time-strip">{time(item.startsAt)}</span></div></div>:<Details item={item}/>}
    {admin && allowed.length > 0 && <form className="status-form" onSubmit={event => {event.preventDefault();change(selection);}}>
      <label>Novo status<select value={selection} onChange={event => setSelection(event.target.value)} required>
        <option value="">Selecione</option>{allowed.map(code => <option key={code} value={code}>{statuses[code]}</option>)}</select></label>
      <Btn type="submit" disabled={disabled || !allowed.includes(selection)}>{busy ? 'Salvando…' : 'Salvar status'}</Btn>
    </form>}
    {!admin && item.canCancel && <CancelAppointment item={item} disabled={disabled} onConfirm={()=>update(item,'cancelled')}/>}

  </article>;
}

createRoot(document.getElementById('root')).render(<App/>);
