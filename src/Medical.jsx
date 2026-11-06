import React,{useRef,useState} from 'react';
import {UserRound,MapPin,ChevronLeft,ChevronRight,Check,ArrowLeft} from 'lucide-react';
import {Original} from './Layout.jsx';
import {date,time,day} from './api.js';
export const visitLabels={first:'Primeira consulta',return:'Retorno',referral:'Encaminhamento'};
export function ProfessionalIdentity({item,onOpen}) {
 const content=<><span className="professional-picture">{item.professional?.includes('Joana')?<Original name="profissional.png" alt="Retrato ilustrativo da profissional fictícia"/>:<UserRound size={65} aria-hidden="true"/>}</span><span className="professional-copy"><strong>{item.professional||'Equipe de demonstração'}</strong><span className="specialty-name">{item.specialty}</span><span className="professional-location"><MapPin size={30} aria-hidden="true"/><span><b>{item.unit}</b><span>{item.address} · Marabá, PA</span></span></span></span></>;
 return onOpen?<button className="professional-identity" onClick={onOpen}>{content}</button>:<div className="professional-identity">{content}</div>;
}
export function ProviderCard({item,available,onOpen,onSelect}) {
 const days=[...new Set(available.map(r=>day(r.startsAt)))];
 const [dateIndex,setDateIndex]=useState(0),[expanded,setExpanded]=useState(false);
 const current=days[Math.min(dateIndex,Math.max(0,days.length-1))];
 const options=available.filter(r=>day(r.startsAt)===current);
 const today=day(new Date());
 const tomorrow=day(new Date(Date.now()+86400000));
 const title=current===today?'Hoje':current===tomorrow?'Amanhã':current?new Intl.DateTimeFormat('pt-BR',{timeZone:'America/Belem',weekday:'long'}).format(new Date(current+'T12:00:00Z')):'Sem vagas';
 return <article className="provider-card"><ProfessionalIdentity item={item} onOpen={onOpen}/><div className="provider-slots"><div className="availability-date"><button aria-label={'Data anterior em '+item.unit} disabled={dateIndex===0} onClick={()=>{setDateIndex(dateIndex-1);setExpanded(false);}}><ChevronLeft size={16}/></button><span><strong>{title}</strong><small>{current&&date(current+'T12:00:00Z')}</small></span><button aria-label={'Próxima data em '+item.unit} disabled={dateIndex>=days.length-1} onClick={()=>{setDateIndex(dateIndex+1);setExpanded(false);}}><ChevronRight size={16}/></button></div><div className="provider-times">{options.slice(0,expanded?options.length:4).map(row=><button className="slot-button" key={row.id} onClick={()=>onSelect(row)} aria-label={'Agendar '+item.unit+' às '+time(row.startsAt)}>{time(row.startsAt)}</button>)}</div>{options.length>4&&<button className="text-link more-hours" onClick={()=>setExpanded(!expanded)}>{expanded?'Mostrar menos horários':'Mostrar mais horários'}</button>}<button className="text-link more-hours" onClick={onOpen}>Mais datas e horários ›</button></div></article>;
}
export function Pagination({total,page,pageSize,onPage,onSize,label='Páginas'}) {
 const pages=Math.max(1,Math.ceil(total/pageSize));
 const safePage=Math.min(page,pages);
 return <nav className="pagination" aria-label={label}><label>Exibir<select aria-label={'Itens por página — '+label} value={pageSize} onChange={e=>{onSize(Number(e.target.value));onPage(1);}}>{[2,4,6,10].map(n=><option key={n}>{n}</option>)}</select></label><span>{total?(safePage-1)*pageSize+1:0}–{Math.min(safePage*pageSize,total)} de {total} itens</span><label>Página<select aria-label={'Página — '+label} value={safePage} onChange={e=>onPage(Number(e.target.value))}>{Array.from({length:pages},(_,i)=><option key={i+1}>{i+1}</option>)}</select></label><button aria-label={'Página anterior — '+label} disabled={safePage===1} onClick={()=>onPage(safePage-1)}><ChevronLeft size={21}/></button><button aria-label={'Próxima página — '+label} disabled={safePage>=pages} onClick={()=>onPage(safePage+1)}><ChevronRight size={21}/></button></nav>;
}
export function EmptyHistory({filtered=false}) {
 return <div className="panel empty"><Original name="historico-vazio.png" alt="Ilustração de um profissional de saúde em uma tela"/><h2>Nenhuma consulta encontrada</h2><p>{filtered?'Selecione outro filtro para consultar seus registros.':'Você não tem histórico de consultas. Seus agendamentos aparecerão aqui.'}</p></div>;
}
export function CancelAppointment({item,disabled=false,label='Cancelar consulta',onConfirm}) {
 const dialog=useRef(null),opener=useRef(null);const [busy,setBusy]=useState(false);
 return <><button className="btn outline cancel-trigger" type="button" ref={opener} disabled={disabled} onClick={()=>dialog.current.showModal()}>{label}</button><dialog className="cancel-dialog" ref={dialog} aria-labelledby={'cancel-'+item.id} onCancel={e=>{if(busy)e.preventDefault();}}><h2 id={'cancel-'+item.id}>Cancelar esta consulta?</h2><p>{item.specialty}, {date(item.startsAt)}, às {time(item.startsAt)}.</p><p>O horário será liberado e o registro permanecerá no histórico.</p><div className="actions"><button className="btn outline" disabled={busy} onClick={()=>{dialog.current.close();opener.current.focus();}}>Manter consulta</button><button className="btn danger" disabled={busy} onClick={async()=>{setBusy(true);try{if(await onConfirm()){dialog.current?.close();opener.current?.focus();}}finally{setBusy(false);}}}>{busy?'Cancelando…':'Confirmar cancelamento'}</button></div></dialog></>;
}
export function Confirmation({slot,visitType,setVisitType,firstVisit,setFirstVisit,busy,onConfirm,onBack}) {
 return <div className="confirmation-layout"><div className="confirmation-professional"><ProfessionalIdentity item={slot}/><p className="image-disclosure">Profissional fictício · foto ilustrativa</p></div><div className="confirmation-form"><fieldset><legend>Tipo de visita:</legend>{Object.entries(visitLabels).map(([value,label])=><label key={value}><input type="radio" name="visitType" checked={visitType===value} onChange={()=>setVisitType(value)}/>{label}</label>)}</fieldset><fieldset><legend>É sua primeira vez com esse profissional?</legend>{[[true,'Sim'],[false,'Não']].map(([value,label])=><label key={label}><input type="radio" name="firstVisit" checked={firstVisit===value} onChange={()=>setFirstVisit(value)}/>{label}</label>)}</fieldset><h3>Você confirma esse agendamento?</h3><p><strong>Data:</strong> {date(slot.startsAt)}</p><p><strong>Horário:</strong> {time(slot.startsAt)} · horário de Marabá</p><div className="confirmation-actions"><button className="btn primary" disabled={busy} onClick={onConfirm}><Check size={22} aria-hidden="true"/>{busy?'Confirmando…':'Confirmar agendamento'}</button><button className="btn plain" disabled={busy} onClick={onBack}><ArrowLeft size={17} aria-hidden="true"/>Voltar</button></div></div></div>;
}
