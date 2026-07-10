import "./styles.css";
import InspectionPage from "./pages/Inspection";
import HistoryPage from "./pages/History";

import React, { useMemo, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Home, ClipboardCheck, Users, Building2, FileText, Wrench, Trash2, Edit3, Save, PlusCircle, Download } from 'lucide-react'
import jsPDF from 'jspdf'
import './styles.css'
import logo from './assets/logo.png'

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7)
const load = (key, fallback=[]) => JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback))
const store = (key, value) => localStorage.setItem(key, JSON.stringify(value))

const emptyClient = { id:'', name:'', company:'', phone:'', email:'', notes:'' }
const emptyProperty = { id:'', clientId:'', name:'', address:'', type:'Bodega', supply:'Trifásico 380/220 V', notes:'' }
const emptyInspection = {
  id:'', clientId:'', propertyId:'', date:new Date().toISOString().slice(0,10),
  fault:'Baja de voltaje', checks:{}, measurements:{}, diagnosis:'', recommendations:'', risk:'🟡 Medio'
}

const checklist = ['Tablero revisado','Automáticos revisados','Diferencial revisado','Bornes revisados','Neutro revisado','Tierra revisada','Fotografías tomadas','Cliente informado']
const measureKeys = ['L1-L2','L2-L3','L3-L1','L1-N','L2-N','L3-N','Corriente L1','Corriente L2','Corriente L3']

function App(){
  const [tab,setTab]=useState('dashboard')
  const [clients,setClients]=useState(()=>load('ce_clients'))
  const [properties,setProperties]=useState(()=>load('ce_properties'))
  const [inspections,setInspections]=useState(()=>load('ce_inspections'))

  const saveClients=(x)=>{setClients(x);store('ce_clients',x)}
  const saveProperties=(x)=>{setProperties(x);store('ce_properties',x)}
  const saveInspections=(x)=>{setInspections(x);store('ce_inspections',x)}

  return <div className="appShell">
    <main className="appContent">
      {tab==='dashboard'&&<Dashboard setTab={setTab} clients={clients} properties={properties} inspections={inspections}/>}
      {tab==='clients'&&<Clients clients={clients} saveClients={saveClients}/>}
      {tab==='properties'&&<Properties clients={clients} properties={properties} saveProperties={saveProperties}/>}
      {tab==="inspection"&&(
    <InspectionPage
        clients={clients}
        properties={properties}
        inspections={inspections}
        saveInspections={saveInspections}
    />
)}
      {tab==="history"&&(
    <HistoryPage
        clients={clients}
        properties={properties}
        inspections={inspections}
    />
)}
      {tab==='technical'&&<Technical/>}
    </main>
    <BottomNav tab={tab} setTab={setTab}/>
  </div>
}

function Dashboard({setTab, clients, properties, inspections}){
  return <section className="screen">
    <header className="brandHeader">
      <img src={logo} className="brandLogo"/>
      <div><h1>CYBER <span>ELECTRIC</span></h1><p>WorkApp v0.4 funcional</p></div>
    </header>
    <div className="welcomeCard">
      <div><span className="eyebrow">Listo para terreno ⚡</span><h2>Hola Nelson</h2><p>Listos para una nueva inspección eléctrica.</p></div>
    </div>
    <div className="statsGrid">
      <Stat label="Clientes" value={clients.length}/>
      <Stat label="Propiedades" value={properties.length}/>
      <Stat label="Inspecciones" value={inspections.length}/>
      <Stat label="Informes" value={inspections.length}/>
    </div>
    <button className="primaryAction" onClick={()=>setTab('inspection')}><PlusCircle/> Nueva inspección</button>
    <div className="moduleGrid">
      <Card icon={<Users/>} title="Clientes" subtitle="Crear, editar, eliminar" onClick={()=>setTab('clients')}/>
      <Card icon={<Building2/>} title="Propiedades" subtitle="Vinculadas a cliente" onClick={()=>setTab('properties')}/>
      <Card icon={<ClipboardCheck/>} title="Inspección" subtitle="Checklist y mediciones" onClick={()=>setTab('inspection')}/>
      <Card icon={<FileText/>} title="Historial" subtitle="Ver informes guardados" onClick={()=>setTab('history')}/>
    </div>
  </section>
}

function Clients({clients, saveClients}){
  const [form,setForm]=useState(emptyClient)
  const [search,setSearch]=useState('')
  const edit=(c)=>setForm(c)
  const del=(id)=>confirm('¿Eliminar cliente?') && saveClients(clients.filter(c=>c.id!==id))
  const submit=()=>{
    if(!form.name.trim()) return alert('Ingresa nombre del cliente')
    const item={...form,id:form.id||uid()}
    const next=form.id?clients.map(c=>c.id===form.id?item:c):[item,...clients]
    saveClients(next); setForm(emptyClient)
  }
  const list=clients.filter(c=>(c.name+c.company+c.phone).toLowerCase().includes(search.toLowerCase()))
  return <section className="screen"><Header icon={<Users/>} title="Clientes" subtitle="Crear, editar, buscar y eliminar"/>
    <div className="panel">
      <Input label="Nombre" value={form.name} onChange={v=>setForm({...form,name:v})}/>
      <Input label="Empresa / Corredora" value={form.company} onChange={v=>setForm({...form,company:v})}/>
      <Input label="Teléfono" value={form.phone} onChange={v=>setForm({...form,phone:v})}/>
      <Input label="Correo" value={form.email} onChange={v=>setForm({...form,email:v})}/>
      <Input label="Notas" textarea value={form.notes} onChange={v=>setForm({...form,notes:v})}/>
      <button onClick={submit}><Save/> {form.id?'Actualizar':'Guardar'} cliente</button>
    </div>
    <Input label="Buscar cliente" value={search} onChange={setSearch}/>
    {list.map(c=><div className="item" key={c.id}><b>{c.name}</b><span>{c.company} · {c.phone}</span><p>{c.email}</p><div className="row"><button onClick={()=>edit(c)}><Edit3/> Editar</button><button className="danger" onClick={()=>del(c.id)}><Trash2/> Eliminar</button></div></div>)}
  </section>
}

function Properties({clients, properties, saveProperties}){
  const [form,setForm]=useState(emptyProperty)
  const submit=()=>{
    if(!form.clientId) return alert('Selecciona cliente')
    if(!form.address.trim()) return alert('Ingresa dirección')
    const item={...form,id:form.id||uid()}
    const next=form.id?properties.map(p=>p.id===form.id?item:p):[item,...properties]
    saveProperties(next); setForm(emptyProperty)
  }
  const del=(id)=>confirm('¿Eliminar propiedad?') && saveProperties(properties.filter(p=>p.id!==id))
  return <section className="screen"><Header icon={<Building2/>} title="Propiedades" subtitle="Vinculadas a clientes"/>
    <div className="panel">
      <label><span>Cliente</span><select value={form.clientId} onChange={e=>setForm({...form,clientId:e.target.value})}><option value="">Seleccionar</option>{clients.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
      <Input label="Referencia propiedad" value={form.name} onChange={v=>setForm({...form,name:v})}/>
      <Input label="Dirección" value={form.address} onChange={v=>setForm({...form,address:v})}/>
      <label><span>Tipo</span><select value={form.type} onChange={e=>setForm({...form,type:e.target.value})}><option>Bodega</option><option>Local comercial</option><option>Casa</option><option>Departamento</option><option>Industrial</option></select></label>
      <Input label="Suministro" value={form.supply} onChange={v=>setForm({...form,supply:v})}/>
      <Input label="Notas" textarea value={form.notes} onChange={v=>setForm({...form,notes:v})}/>
      <button onClick={submit}><Save/> {form.id?'Actualizar':'Guardar'} propiedad</button>
    </div>
    {properties.map(p=><div className="item" key={p.id}><b>{p.name||p.address}</b><span>{clientName(clients,p.clientId)} · {p.type}</span><p>{p.address}<br/>{p.supply}</p><div className="row"><button onClick={()=>setForm(p)}><Edit3/> Editar</button><button className="danger" onClick={()=>del(p.id)}><Trash2/> Eliminar</button></div></div>)}
  </section>
}

function Inspection({clients, properties, inspections, saveInspections}){
  const [form,setForm]=useState(emptyInspection)
  const available=properties.filter(p=>p.clientId===form.clientId)
  const setM=(k,v)=>setForm({...form,measurements:{...form.measurements,[k]:v}})
  const toggle=(k)=>setForm({...form,checks:{...form.checks,[k]:!form.checks[k]}})
  const submit=()=>{
    if(!form.clientId) return alert('Selecciona cliente')
    const item={...form,id:form.id||uid()}
    saveInspections([item,...inspections])
    alert('Inspección guardada')
    setForm(emptyInspection)
  }
  return <section className="screen"><Header icon={<ClipboardCheck/>} title="Nueva inspección" subtitle="Lista para usar en terreno"/>
    <div className="panel">
      <label><span>Cliente</span><select value={form.clientId} onChange={e=>setForm({...form,clientId:e.target.value,propertyId:''})}><option value="">Seleccionar</option>{clients.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
      <label><span>Propiedad</span><select value={form.propertyId} onChange={e=>setForm({...form,propertyId:e.target.value})}><option value="">Seleccionar</option>{available.map(p=><option key={p.id} value={p.id}>{p.name||p.address}</option>)}</select></label>
      <Input label="Fecha" type="date" value={form.date} onChange={v=>setForm({...form,date:v})}/>
      <label><span>Tipo de falla</span><select value={form.fault} onChange={e=>setForm({...form,fault:e.target.value})}><option>Baja de voltaje</option><option>Motor no parte</option><option>Disparo diferencial</option><option>Disparo automático</option><option>Sin energía</option><option>Otro</option></select></label>
    </div>
    <div className="panel"><h3>Checklist</h3>{checklist.map(x=><label className="check" key={x}><span>{x}</span><input type="checkbox" checked={!!form.checks[x]} onChange={()=>toggle(x)}/></label>)}</div>
    <div className="panel"><h3>Mediciones</h3><div className="measureGrid">{measureKeys.map(k=><Input key={k} label={k} type="number" value={form.measurements[k]||''} onChange={v=>setM(k,v)}/>)}</div></div>
    <div className="panel">
      <Input label="Diagnóstico" textarea value={form.diagnosis} onChange={v=>setForm({...form,diagnosis:v})}/>
      <Input label="Recomendaciones" textarea value={form.recommendations} onChange={v=>setForm({...form,recommendations:v})}/>
      <label><span>Riesgo</span><select value={form.risk} onChange={e=>setForm({...form,risk:e.target.value})}><option>🟢 Bajo</option><option>🟡 Medio</option><option>🟠 Alto</option><option>🔴 Crítico</option></select></label>
      <button onClick={submit}><Save/> Guardar inspección</button>
    </div>
  </section>
}

function History({clients,properties,inspections}){
  return <section className="screen"><Header icon={<FileText/>} title="Historial" subtitle="Inspecciones guardadas"/>
    {inspections.length===0 && <div className="panel">Aún no hay inspecciones guardadas.</div>}
    {inspections.map(i=><div className="item" key={i.id}><b>{clientName(clients,i.clientId)}</b><span>{propName(properties,i.propertyId)} · {i.date}</span><p>{i.fault} · {i.risk}<br/>{i.diagnosis}</p><button onClick={()=>makePdf(i,clients,properties)}><Download/> Generar PDF</button></div>)}
  </section>
}

function makePdf(i,clients,properties){
  const doc=new jsPDF(); let y=14
  const lines=[
    'CYBER ELECTRIC - INFORME TECNICO',
    `Cliente: ${clientName(clients,i.clientId)}`,
    `Propiedad: ${propName(properties,i.propertyId)}`,
    `Fecha: ${i.date}`,
    `Falla: ${i.fault}`,
    `Riesgo: ${i.risk}`,
    '',
    'Mediciones:',
    ...measureKeys.map(k=>`${k}: ${i.measurements?.[k]||'-'}`),
    '',
    'Checklist:',
    ...Object.keys(i.checks||{}).filter(k=>i.checks[k]).map(k=>`- ${k}`),
    '',
    'Diagnóstico:',
    i.diagnosis||'-',
    '',
    'Recomendaciones:',
    i.recommendations||'-',
    '',
    'Firma tecnico: ____________________',
    'Firma cliente: ____________________'
  ]
  doc.setFontSize(10)
  lines.forEach(line=>{ doc.text(String(line),15,y); y+=6; if(y>280){doc.addPage();y=14} })
  doc.save(`CyberElectric_Informe_${i.date}.pdf`)
}

function Technical(){return <section className="screen"><Header icon={<Wrench/>} title="Modo técnico" subtitle="Guía rápida"/><div className="panel"><h3>Baja de voltaje</h3><ol><li>Medir sin carga y con carga.</li><li>Medir corriente por fase.</li><li>Si cae una fase, revisar bornes/conductor/protección.</li><li>Si caen todas, revisar demanda, acometida o corriente de arranque.</li></ol></div></section>}

function Header({icon,title,subtitle}){return <header className="simpleHeader">{icon}<div><h2>{title}</h2><p>{subtitle}</p></div></header>}
function Stat({label,value}){return <article className="statCard"><strong>{value}</strong><span>{label}</span></article>}
function Card({icon,title,subtitle,onClick}){return <button className="moduleCard" onClick={onClick}><div className="moduleIcon">{icon}</div><b>{title}</b><span>{subtitle}</span></button>}
function Input({label,value,onChange,type='text',textarea=false}){return <label><span>{label}</span>{textarea?<textarea value={value} onChange={e=>onChange(e.target.value)}/>:<input type={type} value={value} onChange={e=>onChange(e.target.value)}/>}</label>}
function clientName(clients,id){return clients.find(c=>c.id===id)?.name || 'Sin cliente'}
function propName(properties,id){return properties.find(p=>p.id===id)?.address || 'Sin propiedad'}
function BottomNav({tab,setTab}){const items=[['dashboard','Inicio',<Home/>],['inspection','Nuevo',<ClipboardCheck/>],['clients','Clientes',<Users/>],['properties','Prop.',<Building2/>],['history','Historial',<FileText/>]];return <nav className="bottomNav five">{items.map(([k,l,i])=><button key={k} className={tab===k?'active':''} onClick={()=>setTab(k)}>{i}<span>{l}</span></button>)}</nav>}

createRoot(document.getElementById('root')).render(<App/>)
