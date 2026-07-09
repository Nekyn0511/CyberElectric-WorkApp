import React, { useMemo, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { ClipboardCheck, Home, FileText, Wrench, Users, Building2, Calculator, BookOpen, Settings, Zap, PlusCircle, BarChart3 } from 'lucide-react'
import './styles.css'
import logo from './assets/logo.png'

function App(){
  const [tab,setTab]=useState('dashboard')
  const greeting=useMemo(()=>{
    const h=new Date().getHours()
    if(h<12)return 'Buenos días'
    if(h<20)return 'Buenas tardes'
    return 'Buenas noches'
  },[])
  return <div className="appShell">
    <main className="appContent">
      {tab==='dashboard'&&<Dashboard greeting={greeting} setTab={setTab}/>}
      {tab==='inspection'&&<InspectionQuick/>}
      {tab==='clients'&&<Placeholder title="Clientes" icon={<Users/>} description="Clientes, corredoras y contactos."/>}
      {tab==='properties'&&<Placeholder title="Propiedades" icon={<Building2/>} description="Historial por inmueble y estado eléctrico."/>}
      {tab==='history'&&<Placeholder title="Historial" icon={<FileText/>} description="Inspecciones guardadas en el dispositivo."/>}
      {tab==='technical'&&<TechnicalGuide/>}
      {tab==='library'&&<Library/>}
      {tab==='calculators'&&<Calculators/>}
      {tab==='settings'&&<Placeholder title="Configuración" icon={<Settings/>} description="Datos de Cyber Electric y preferencias."/>}
    </main>
    <BottomNav tab={tab} setTab={setTab}/>
  </div>
}

function Dashboard({greeting,setTab}){
  return <section className="screen dashboard">
    <div className="circuitGlow"></div>
    <header className="brandHeader">
      <img src={logo} className="brandLogo" alt="Cyber Electric"/>
      <div><h1>CYBER <span>ELECTRIC</span></h1><p>WorkApp v0.3 · Terreno</p></div>
    </header>
    <section className="welcomeCard">
      <div><span className="eyebrow">{greeting}, Nelson 👋</span><h2>Listo para inspeccionar</h2><p>Mediciones, checklist, calculadora y biblioteca RIC para terreno.</p></div>
      <div className="pulseBolt"><Zap/></div>
    </section>
    <section className="statsGrid">
      <StatCard label="Inspecciones" value="0"/><StatCard label="Clientes" value="0"/><StatCard label="Propiedades" value="0"/><StatCard label="Informes" value="0"/>
    </section>
    <button className="primaryAction" onClick={()=>setTab('inspection')}><PlusCircle/><span>Nueva inspección</span></button>
    <section className="moduleGrid">
      <ModuleCard icon={<Calculator/>} title="Calculadora" subtitle="Potencia y corriente" onClick={()=>setTab('calculators')}/>
      <ModuleCard icon={<BookOpen/>} title="Biblioteca RIC" subtitle="Regulación chilena" onClick={()=>setTab('library')}/>
      <ModuleCard icon={<Users/>} title="Clientes" subtitle="Contactos y corredoras" onClick={()=>setTab('clients')}/>
      <ModuleCard icon={<Building2/>} title="Propiedades" subtitle="Historial por inmueble" onClick={()=>setTab('properties')}/>
      <ModuleCard icon={<FileText/>} title="Historial" subtitle="Servicios realizados" onClick={()=>setTab('history')}/>
      <ModuleCard icon={<Settings/>} title="Ajustes" subtitle="Datos de empresa" onClick={()=>setTab('settings')}/>
    </section>
    <section className="statusPanel"><BarChart3/><div><b>Modo visita cliente</b><p>Usa Nueva inspección + Calculadora + Biblioteca RIC para la visita de mañana.</p></div></section>
  </section>
}

function InspectionQuick(){
  return <section className="screen">
    <header className="simpleHeader"><ClipboardCheck/><div><h2>Inspección rápida</h2><p>Checklist para visita de terreno</p></div></header>
    <article className="guideCard">
      <h3>Datos y falla</h3>
      <label><span>Cliente / Empresa</span><input placeholder="Nombre del cliente"/></label>
      <label><span>Dirección</span><input placeholder="Dirección de la propiedad"/></label>
      <label><span>Falla reportada</span><select><option>Baja de voltaje</option><option>Motor no parte</option><option>Disparo diferencial</option><option>Disparo automático</option><option>Sin energía</option><option>Otro</option></select></label>
    </article>
    <article className="guideCard">
      <h3>Mediciones principales</h3>
      <div className="measureGrid">
        {['L1-L2','L2-L3','L3-L1','L1-N','L2-N','L3-N'].map(x=><label key={x}><span>{x} V</span><input type="number" placeholder="Voltaje"/></label>)}
        {['L1','L2','L3'].map(x=><label key={x}><span>Corriente {x} A</span><input type="number" placeholder="Amp"/></label>)}
      </div>
    </article>
    <article className="guideCard">
      <h3>Diagnóstico</h3>
      <label><span>Observaciones</span><textarea placeholder="Ej: caída de tensión al arranque, revisar bornes y alimentador"></textarea></label>
      <label><span>Recomendaciones</span><textarea placeholder="Ej: reapriete, revisar calibre conductor, evaluar partida suave"></textarea></label>
    </article>
  </section>
}

function Calculators(){
  const [mode,setMode]=useState('tri')
  const [kw,setKw]=useState('')
  const [v,setV]=useState('380')
  const [fp,setFp]=useState('0.85')
  const [eff,setEff]=useState('0.9')
  const [hp,setHp]=useState('')
  const [monoKw,setMonoKw]=useState('')
  const [monoV,setMonoV]=useState('220')
  const [monoFp,setMonoFp]=useState('0.9')

  const triAmp = calcTri(kw,v,fp,eff)
  const hpKw = hp ? (Number(hp)*0.746).toFixed(2) : ''
  const monoAmp = calcMono(monoKw,monoV,monoFp)

  return <section className="screen">
    <header className="simpleHeader"><Calculator/><div><h2>Calculadoras</h2><p>Herramientas rápidas para terreno</p></div></header>

    <div className="tabs">
      <button className={mode==='tri'?'active':''} onClick={()=>setMode('tri')}>Trifásico</button>
      <button className={mode==='mono'?'active':''} onClick={()=>setMode('mono')}>Monofásico</button>
      <button className={mode==='hp'?'active':''} onClick={()=>setMode('hp')}>HP → kW</button>
    </div>

    {mode==='tri'&&<article className="guideCard">
      <h3>Corriente trifásica aproximada</h3>
      <label><span>Potencia kW</span><input value={kw} onChange={e=>setKw(e.target.value)} type="number" placeholder="Ej: 11"/></label>
      <label><span>Voltaje fase-fase</span><input value={v} onChange={e=>setV(e.target.value)} type="number"/></label>
      <label><span>Factor de potencia</span><input value={fp} onChange={e=>setFp(e.target.value)} type="number" step="0.01"/></label>
      <label><span>Eficiencia</span><input value={eff} onChange={e=>setEff(e.target.value)} type="number" step="0.01"/></label>
      <div className="resultBox"><b>{triAmp || '--'} A</b><span>Resultado aproximado</span></div>
      <p className="note">Úsalo como referencia inicial. Verifica siempre placa del equipo y normativa aplicable.</p>
    </article>}

    {mode==='mono'&&<article className="guideCard">
      <h3>Corriente monofásica aproximada</h3>
      <label><span>Potencia kW</span><input value={monoKw} onChange={e=>setMonoKw(e.target.value)} type="number" placeholder="Ej: 2.2"/></label>
      <label><span>Voltaje</span><input value={monoV} onChange={e=>setMonoV(e.target.value)} type="number"/></label>
      <label><span>Factor de potencia</span><input value={monoFp} onChange={e=>setMonoFp(e.target.value)} type="number" step="0.01"/></label>
      <div className="resultBox"><b>{monoAmp || '--'} A</b><span>Resultado aproximado</span></div>
    </article>}

    {mode==='hp'&&<article className="guideCard">
      <h3>Conversión HP a kW</h3>
      <label><span>HP</span><input value={hp} onChange={e=>setHp(e.target.value)} type="number" placeholder="Ej: 15"/></label>
      <div className="resultBox"><b>{hpKw || '--'} kW</b><span>1 HP ≈ 0,746 kW</span></div>
    </article>}
  </section>
}

function Library(){
  const topics=[
    {title:'Reglamento DS N°8 / RIC', body:'Marco de seguridad para instalaciones de consumo eléctrico en Chile. Úsalo como referencia general y confirma detalles en SEC/LeyChile antes de emitir certificados o proyectos.'},
    {title:'RIC N°02 Tableros', body:'Requisitos de seguridad para tableros eléctricos: identificación, protecciones, accesibilidad, operación segura y ordenamiento.'},
    {title:'RIC N°03 Alimentadores', body:'Requisitos para alimentadores y subalimentadores. Útil al revisar caída de tensión, capacidad de conductores y demanda.'},
    {title:'RIC N°04 Conductores', body:'Conductores, materiales y canalizaciones. Útil al revisar sección, aislación, canalización y condiciones de instalación.'},
    {title:'RIC N°05 Medidas de protección', body:'Protección contra tensiones peligrosas y descargas eléctricas. Relevante para diferenciales, protecciones y seguridad de usuarios.'},
    {title:'RIC N°06 Puesta a tierra', body:'Sistemas de puesta a tierra, enlaces equipotenciales y protección contra contactos indirectos.'},
    {title:'Checklist baja de voltaje', body:'Medir sin carga y con carga. Si cae una fase: revisar borne, conductor o protección. Si caen todas: revisar demanda, acometida o corriente de arranque.'}
  ]

  return <section className="screen">
    <header className="simpleHeader"><BookOpen/><div><h2>Biblioteca RIC Chile</h2><p>Referencia rápida para terreno</p></div></header>
    <article className="warningBox">
      <b>Importante</b>
      <p>Esta biblioteca es una ayuda rápida. Para trabajos formales usa siempre la fuente oficial SEC/LeyChile y la versión vigente del reglamento.</p>
    </article>
    {topics.map(t=><article className="libraryCard" key={t.title}><h3>{t.title}</h3><p>{t.body}</p></article>)}
  </section>
}

function calcTri(kw,v,fp,eff){
  const P=Number(kw), V=Number(v), FP=Number(fp), E=Number(eff)
  if(!P||!V||!FP||!E)return ''
  return ((P*1000)/(Math.sqrt(3)*V*FP*E)).toFixed(1)
}
function calcMono(kw,v,fp){
  const P=Number(kw), V=Number(v), FP=Number(fp)
  if(!P||!V||!FP)return ''
  return ((P*1000)/(V*FP)).toFixed(1)
}

function StatCard({label,value}){return <article className="statCard"><strong>{value}</strong><span>{label}</span></article>}
function ModuleCard({icon,title,subtitle,onClick}){return <button className="moduleCard" onClick={onClick}><div className="moduleIcon">{icon}</div><b>{title}</b><span>{subtitle}</span></button>}
function Placeholder({title,icon,description}){return <section className="screen placeholder"><div className="placeholderIcon">{icon}</div><h2>{title}</h2><p>{description}</p><div className="comingSoon">Módulo en desarrollo</div></section>}
function TechnicalGuide(){return <section className="screen"><header className="simpleHeader"><Wrench/><div><h2>Modo técnico</h2><p>Guía rápida para terreno</p></div></header><article className="guideCard"><h3>Baja de voltaje al encender maquinaria</h3><ol><li>Medir tensión sin carga: L1-L2, L2-L3, L3-L1 y fase-neutro.</li><li>Medir tensión durante el arranque o funcionamiento de la maquinaria.</li><li>Medir corriente por fase con pinza amperimétrica.</li><li>Comparar con la placa del motor o equipo.</li><li>Revisar bornes, contactores, automáticos, fusibles y empalmes.</li><li>Si cae una sola fase, sospechar conexión floja, conductor o protección.</li><li>Si caen todas, revisar demanda, alimentación, acometida o corriente de arranque.</li></ol></article><article className="guideCard"><h3>EPP mínimo recomendado</h3><p>Casco, lentes, guantes dieléctricos, sobreguantes de cuero, calzado de seguridad, ropa de manga larga y herramientas aisladas.</p></article></section>}
function BottomNav({tab,setTab}){const items=[['dashboard','Inicio',<Home/>],['inspection','Nuevo',<ClipboardCheck/>],['library','Biblioteca',<BookOpen/>],['calculators','Calc',<Calculator/>],['technical','Técnico',<Wrench/>]];return <nav className="bottomNav five">{items.map(([key,label,icon])=><button key={key} className={tab===key?'active':''} onClick={()=>setTab(key)}>{icon}<span>{label}</span></button>)}</nav>}

createRoot(document.getElementById('root')).render(<App/>)
