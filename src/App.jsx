import React, { useMemo, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { ClipboardCheck, Home, FileText, Wrench, Users, Building2, Camera, Save, Download } from 'lucide-react'
import jsPDF from 'jspdf'
import './styles.css'
import logo from './assets/logo.png'

const empty = {
  cliente:'', empresa:'', contacto:'', telefono:'', correo:'',
  propiedad:'', direccion:'', comuna:'', tipo:'Bodega', fecha:new Date().toISOString().slice(0,10), tecnico:'',
  falla:'', cuando:'', equipos:'', checks:{},
  sc_l1l2:'', sc_l2l3:'', sc_l3l1:'', sc_l1n:'', sc_l2n:'', sc_l3n:'',
  cc_l1l2:'', cc_l2l3:'', cc_l3l1:'', cc_l1n:'', cc_l2n:'', cc_l3n:'',
  a_l1:'', a_l2:'', a_l3:'', a_nom:'',
  diagnostico:'', recomendaciones:'', riesgo:'🟡 Medio'
}

const checkItems = [
  'Se entrevistó al cliente',
  'Inspección visual general',
  'Revisión de tablero',
  'Revisión de automáticos',
  'Revisión de diferencial',
  'Revisión de contactores',
  'Revisión de conexiones y bornes',
  'Revisión de neutro',
  'Revisión de puesta a tierra',
  'Búsqueda de señales de calentamiento',
  'Fotografías antes de intervenir'
]

function App(){
  const [tab,setTab] = useState('home')
  const [step,setStep] = useState(1)
  const [data,setData] = useState(empty)
  const [history,setHistory] = useState(()=>JSON.parse(localStorage.getItem('ce_history')||'[]'))

  const update = (k,v)=>setData(d=>({...d,[k]:v}))
  const toggle = (item)=>setData(d=>({...d, checks:{...d.checks,[item]:!d.checks[item]}}))
  const analysis = useMemo(()=>analyze(data),[data])

  const save = ()=>{
    const item = {...data, id:Date.now(), createdAt:new Date().toISOString()}
    const next = [item,...history]
    setHistory(next)
    localStorage.setItem('ce_history',JSON.stringify(next))
    alert('Inspección guardada en este celular')
  }

  const pdf = ()=>{
    const doc = new jsPDF()
    let y = 14
    doc.setFontSize(18); doc.text('CYBER ELECTRIC',105,y,{align:'center'}); y+=8
    doc.setFontSize(12); doc.text('Informe Técnico Eléctrico',105,y,{align:'center'}); y+=10
    doc.setFontSize(10)
    const lines = [
      `Cliente: ${data.cliente || '-'}`,
      `Empresa/Corredora: ${data.empresa || '-'}`,
      `Contacto: ${data.contacto || '-'} | ${data.telefono || '-'}`,
      `Dirección: ${data.direccion || '-'}, ${data.comuna || '-'}`,
      `Propiedad: ${data.propiedad || '-'} | Tipo: ${data.tipo}`,
      `Fecha: ${data.fecha} | Técnico: ${data.tecnico || '-'}`,
      '',
      'Falla reportada:',
      data.falla || '-',
      '',
      'Mediciones sin carga:',
      `L1-L2 ${data.sc_l1l2 || '-'} V | L2-L3 ${data.sc_l2l3 || '-'} V | L3-L1 ${data.sc_l3l1 || '-'} V`,
      `L1-N ${data.sc_l1n || '-'} V | L2-N ${data.sc_l2n || '-'} V | L3-N ${data.sc_l3n || '-'} V`,
      '',
      'Mediciones con carga:',
      `L1-L2 ${data.cc_l1l2 || '-'} V | L2-L3 ${data.cc_l2l3 || '-'} V | L3-L1 ${data.cc_l3l1 || '-'} V`,
      `L1-N ${data.cc_l1n || '-'} V | L2-N ${data.cc_l2n || '-'} V | L3-N ${data.cc_l3n || '-'} V`,
      '',
      `Corrientes: L1 ${data.a_l1 || '-'} A | L2 ${data.a_l2 || '-'} A | L3 ${data.a_l3 || '-'} A | Nominal ${data.a_nom || '-'} A`,
      '',
      `Nivel de riesgo: ${data.riesgo}`,
      '',
      'Diagnóstico:',
      data.diagnostico || '-',
      '',
      'Recomendaciones:',
      data.recomendaciones || '-',
      '',
      'Firma técnico: ______________________   Firma cliente: ______________________'
    ]
    lines.forEach(line=>{
      const wrapped = doc.splitTextToSize(line,180)
      wrapped.forEach(l=>{
        if(y>280){doc.addPage();y=14}
        doc.text(l,15,y); y+=6
      })
    })
    doc.save(`CyberElectric_Informe_${data.cliente || 'cliente'}.pdf`)
  }

  return <div className="app">
    {tab==='home' && <HomeScreen setTab={setTab}/>}
    {tab==='new' && <section className="screen">
      <Top title="Nuevo diagnóstico" subtitle={`Paso ${step} de 7`} />
      <Stepper step={step}/>
      {step===1 && <ClientStep data={data} update={update}/>}
      {step===2 && <InterviewStep data={data} update={update}/>}
      {step===3 && <ChecklistStep data={data} toggle={toggle}/>}
      {step===4 && <MeasuresStep data={data} update={update} analysis={analysis}/>}
      {step===5 && <PhotosStep/>}
      {step===6 && <DiagnosisStep data={data} update={update}/>}
      {step===7 && <FinalStep data={data} save={save} pdf={pdf}/>}
      <div className="actions">
        <button className="outline" disabled={step===1} onClick={()=>setStep(step-1)}>Anterior</button>
        <button disabled={step===7} onClick={()=>setStep(step+1)}>Siguiente</button>
      </div>
    </section>}
    {tab==='history' && <History history={history}/>}
    {tab==='guide' && <Guide/>}
    <nav>
      <button onClick={()=>setTab('home')} className={tab==='home'?'active':''}><Home/>Inicio</button>
      <button onClick={()=>{setTab('new');setStep(1)}} className={tab==='new'?'active':''}><ClipboardCheck/>Nuevo</button>
      <button onClick={()=>setTab('history')} className={tab==='history'?'active':''}><FileText/>Historial</button>
      <button onClick={()=>setTab('guide')} className={tab==='guide'?'active':''}><Wrench/>Técnico</button>
    </nav>
  </div>
}

function Top({title,subtitle}){return <header className="top"><img src={logo}/><div><h2>{title}</h2><p>{subtitle}</p></div></header>}
function HomeScreen({setTab}){return <section className="screen home">
  <img src={logo} className="logo"/>
  <h1>CYBER <span>ELECTRIC</span></h1>
  <p className="tag">WorkApp v0.1 Alpha FIX</p>
  <button className="big" onClick={()=>setTab('new')}>+ Nueva inspección</button>
  <div className="gridMenu">
    <button><Users/>Clientes</button><button><Building2/>Propiedades</button>
    <button onClick={()=>setTab('history')}><FileText/>Historial</button><button onClick={()=>setTab('guide')}><Wrench/>Modo técnico</button>
  </div>
</section>}

function Stepper({step}){return <div className="stepper">{['Cliente','Falla','Check','Medir','Fotos','Diag','PDF'].map((x,i)=><div className={step===i+1?'on':step>i+1?'done':''} key={x}><span>{step>i+1?'✓':i+1}</span><small>{x}</small></div>)}</div>}
function Field({label,value,onChange,type='text',textarea=false,children}){return <label><span>{label}</span>{children || (textarea?<textarea value={value} onChange={e=>onChange(e.target.value)}/>:<input type={type} value={value} onChange={e=>onChange(e.target.value)}/>)}</label>}

function ClientStep({data,update}){return <Panel title="Datos del cliente">
  <div className="grid">
    <Field label="Cliente / Empresa" value={data.cliente} onChange={v=>update('cliente',v)}/>
    <Field label="Corredora / Empresa" value={data.empresa} onChange={v=>update('empresa',v)}/>
    <Field label="Contacto" value={data.contacto} onChange={v=>update('contacto',v)}/>
    <Field label="Teléfono" value={data.telefono} onChange={v=>update('telefono',v)}/>
    <Field label="Correo" value={data.correo} onChange={v=>update('correo',v)}/>
    <Field label="Fecha" type="date" value={data.fecha} onChange={v=>update('fecha',v)}/>
    <Field label="Propiedad / Referencia" value={data.propiedad} onChange={v=>update('propiedad',v)}/>
    <Field label="Dirección" value={data.direccion} onChange={v=>update('direccion',v)}/>
    <Field label="Comuna" value={data.comuna} onChange={v=>update('comuna',v)}/>
    <label><span>Tipo</span><select value={data.tipo} onChange={e=>update('tipo',e.target.value)}><option>Bodega</option><option>Local comercial</option><option>Casa</option><option>Departamento</option><option>Industrial</option></select></label>
    <Field label="Técnico" value={data.tecnico} onChange={v=>update('tecnico',v)}/>
  </div>
</Panel>}

function InterviewStep({data,update}){return <Panel title="Entrevista">
  <Field label="Falla reportada" textarea value={data.falla} onChange={v=>update('falla',v)}/>
  <Field label="Cuándo ocurre" textarea value={data.cuando} onChange={v=>update('cuando',v)}/>
  <Field label="Equipos involucrados" textarea value={data.equipos} onChange={v=>update('equipos',v)}/>
</Panel>}

function ChecklistStep({data,toggle}){return <Panel title="Checklist de inspección">
  <div className="checks">{checkItems.map((x,i)=><label className="check" key={x}><b>{i+1}</b><span>{x}</span><input type="checkbox" checked={!!data.checks[x]} onChange={()=>toggle(x)}/></label>)}</div>
</Panel>}

function MeasuresStep({data,update,analysis}){const volts=[['L1-L2','sc_l1l2','cc_l1l2'],['L2-L3','sc_l2l3','cc_l2l3'],['L3-L1','sc_l3l1','cc_l3l1'],['L1-N','sc_l1n','cc_l1n'],['L2-N','sc_l2n','cc_l2n'],['L3-N','sc_l3n','cc_l3n']]
return <Panel title="Mediciones trifásicas">
  <div className="measureGrid">{volts.map(([name,a,b])=><div className="measure" key={name}><b>{name}</b><input placeholder="Sin carga V" value={data[a]} type="number" onChange={e=>update(a,e.target.value)}/><input placeholder="Con carga V" value={data[b]} type="number" onChange={e=>update(b,e.target.value)}/></div>)}</div>
  <h3>Corrientes</h3>
  <div className="grid">
    <Field label="L1 A" type="number" value={data.a_l1} onChange={v=>update('a_l1',v)}/>
    <Field label="L2 A" type="number" value={data.a_l2} onChange={v=>update('a_l2',v)}/>
    <Field label="L3 A" type="number" value={data.a_l3} onChange={v=>update('a_l3',v)}/>
    <Field label="Nominal A" type="number" value={data.a_nom} onChange={v=>update('a_nom',v)}/>
  </div>
  <div className="analysis"><b>Análisis rápido</b><p>{analysis}</p></div>
</Panel>}

function PhotosStep(){return <Panel title="Evidencia fotográfica">
  <p className="muted">En la próxima versión activamos cámara real. Esta base ya está preparada para APK.</p>
  <div className="photoGrid"><div><Camera/>Tablero</div><div><Camera/>Bornes</div><div><Camera/>Protecciones</div><div><Camera/>Placa equipo</div></div>
</Panel>}

function DiagnosisStep({data,update}){return <Panel title="Diagnóstico final">
  <Field label="Diagnóstico técnico" textarea value={data.diagnostico} onChange={v=>update('diagnostico',v)}/>
  <Field label="Recomendaciones" textarea value={data.recomendaciones} onChange={v=>update('recomendaciones',v)}/>
  <label><span>Nivel de riesgo</span><select value={data.riesgo} onChange={e=>update('riesgo',e.target.value)}><option>🟢 Bajo</option><option>🟡 Medio</option><option>🟠 Alto</option><option>🔴 Crítico</option></select></label>
</Panel>}

function FinalStep({data,save,pdf}){return <Panel title="Informe final">
  <div className="summary"><b>{data.cliente || 'Cliente sin nombre'}</b><span>{data.direccion}</span><strong>{data.riesgo}</strong></div>
  <button onClick={save}><Save/> Guardar inspección</button>
  <button onClick={pdf}><Download/> Generar PDF</button>
</Panel>}

function Panel({title,children}){return <div className="panel"><h3>{title}</h3>{children}</div>}
function History({history}){return <section className="screen"><Top title="Historial" subtitle="Servicios guardados"/>{history.length?history.map(x=><div className="item" key={x.id}><b>{x.cliente}</b><span>{x.fecha} · {x.riesgo}</span><p>{x.direccion}</p></div>):<div className="panel">Aún no hay inspecciones guardadas.</div>}</section>}
function Guide(){return <section className="screen"><Top title="Modo técnico" subtitle="Guía rápida"/>
  <div className="panel"><h3>Baja de voltaje al encender maquinaria</h3><ol><li>Medir tensión sin carga en tablero.</li><li>Medir tensión durante arranque.</li><li>Medir corriente por fase.</li><li>Comparar con placa del motor.</li><li>Revisar bornes, contactores y protecciones.</li><li>Si cae una fase, sospechar conexión floja o conductor.</li><li>Si caen todas, revisar alimentación, demanda o corriente de arranque.</li></ol></div>
  <div className="panel"><h3>EPP</h3><p>Casco, lentes, guantes dieléctricos, sobreguantes, calzado de seguridad, ropa manga larga y herramientas aisladas.</p></div>
</section>}

function analyze(d){
  const pairs=[['L1-L2',d.sc_l1l2,d.cc_l1l2],['L2-L3',d.sc_l2l3,d.cc_l2l3],['L3-L1',d.sc_l3l1,d.cc_l3l1]]
  const drops=pairs.map(([n,a,b])=>{const x=parseFloat(a),y=parseFloat(b);return x&&y?`${n}: caída ${(x-y).toFixed(1)} V`:null}).filter(Boolean)
  if(!drops.length) return 'Ingresa voltajes sin carga y con carga para obtener una guía rápida.'
  return drops.join(' · ') + '. Si cae una sola fase, revisar conexión/conductor/protección. Si caen todas, revisar alimentación, demanda o corriente de arranque.'
}

createRoot(document.getElementById('root')).render(<App />)
