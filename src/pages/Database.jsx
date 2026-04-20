import { useState } from 'react'
import { Database, RefreshCw, Download, Search, ChevronDown, ChevronRight } from 'lucide-react'
import { useItems } from '../hooks/useItems.js'
import { useAuth } from '../context/AuthContext.jsx'
import { fmtINR, catStyle, getStatus, STATUS_LABEL } from '../utils/helpers.js'

function RecordCard({ item, index }) {
  const [open, setOpen] = useState(false)
  const st = getStatus(item)
  const stColor = {ok:'#00e68a',low:'#ff8c42',out:'#ff4560'}[st]
  const {bg,text} = catStyle(item.category)
  const fields = ['id','name','brand','category','barcode','quantity','unit','price','lowAlert','expiryDate','notes','imageUrl','userId','createdAt']
  return (
    <div style={{border:`1px solid ${open?'rgba(232,255,62,0.2)':'rgba(255,255,255,0.06)'}`,borderRadius:10,overflow:'hidden',marginBottom:6,transition:'border-color 0.15s'}}>
      <button onClick={()=>setOpen(o=>!o)} style={{width:'100%',display:'flex',alignItems:'center',gap:12,padding:'12px 16px',background:'#14141f',border:'none',cursor:'pointer',textAlign:'left'}}>
        <span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:10,color:'#5a5a72',width:22,flexShrink:0}}>{String(index+1).padStart(2,'0')}</span>
        <span style={{fontSize:13,fontWeight:600,color:'#eeeef5',flex:1,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{item.name}</span>
        {item.category && <span style={{display:'inline-flex',padding:'2px 7px',borderRadius:20,fontSize:9,fontWeight:700,textTransform:'uppercase',letterSpacing:'0.05em',background:bg,color:text,flexShrink:0}}>{item.category}</span>}
        <span style={{fontSize:10,fontWeight:700,color:stColor,flexShrink:0}}>{STATUS_LABEL[st]}</span>
        <span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:11,color:'#00d4ff',flexShrink:0}}>{fmtINR(item.quantity*item.price)}</span>
        {open ? <ChevronDown size={12} style={{color:'#e8ff3e',flexShrink:0}}/> : <ChevronRight size={12} style={{color:'#5a5a72',flexShrink:0}}/>}
      </button>
      {open && (
        <div style={{background:'#090910',padding:'12px 16px',borderTop:'1px solid rgba(255,255,255,0.06)',fontFamily:"'JetBrains Mono',monospace",fontSize:12,animation:'slideUp 0.2s ease'}}>
          <div style={{color:'#5a5a72',marginBottom:6}}>{'{'}</div>
          <div style={{display:'grid',gridTemplateColumns:'150px 1fr',gap:'4px 10px',paddingLeft:16}}>
            {fields.map(f=>{
              let v=item[f]
              if((f==='expiryDate'||f==='createdAt')&&v) v=new Date(v).toISOString()
              const vc = v===null||v===undefined||v==='' ? <span style={{color:'#5a5a72'}}>null</span>
                : typeof v==='number' ? <span style={{color:'#fb923c'}}>{v}</span>
                : <span style={{color:'#4ade80'}}>"{String(v).slice(0,80)}{String(v).length>80?'…':''}"</span>
              return [
                <div key={f+'k'} style={{color:'#00d4ff'}}>"{f}":</div>,
                <div key={f+'v'}>{vc}</div>
              ]
            })}
          </div>
          <div style={{color:'#5a5a72',marginTop:6}}>{'}'}</div>
        </div>
      )}
    </div>
  )
}

export default function DatabaseViewer() {
  const { user } = useAuth()
  const [search, setSearch] = useState('')
  const [page, setPage]     = useState(1)
  const { data, isLoading, refetch } = useItems({ search, page, limit:25, sortBy:'createdAt', sortDir:'desc' })
  const items      = data?.data       || []
  const pagination = data?.pagination || {}

  function exportJSON() {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([JSON.stringify(items,null,2)],{type:'application/json'}))
    a.download = `619_db_${new Date().toISOString().slice(0,10)}.json`
    a.click()
  }

  const card = {background:'#0f0f17',border:'1px solid rgba(255,255,255,0.06)',borderRadius:12,overflow:'hidden'}

  return (
    <div className="page">
      <div style={{marginBottom:24,display:'flex',alignItems:'center',gap:12}}>
        <Database size={20} style={{color:'#e8ff3e'}}/>
        <div>
          <h1 className="page-title" style={{display:'inline'}}>Database Viewer</h1>
          <p style={{fontSize:13,color:'#5a5a72',marginTop:4}}>Live SQLite records via Prisma ORM</p>
        </div>
      </div>

      {/* Info cards */}
      <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:12,marginBottom:20}}>
        {[
          {label:'Engine',  value:'SQLite',     color:'#e8ff3e'},
          {label:'ORM',     value:'Prisma',     color:'#00d4ff'},
          {label:'Table',   value:'inventory',  color:'#9b6dff'},
          {label:'User ID', value:(user?.id||'').slice(0,8)+'…', color:'#00e68a'},
        ].map(i=>(
          <div key={i.label} style={{background:'#0f0f17',border:'1px solid rgba(255,255,255,0.06)',borderRadius:10,padding:'14px 16px'}}>
            <div style={{fontSize:9,textTransform:'uppercase',letterSpacing:'0.15em',color:'#5a5a72',marginBottom:5}}>{i.label}</div>
            <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:13,fontWeight:700,color:i.color}}>{i.value}</div>
          </div>
        ))}
      </div>

      {/* Schema reference */}
      <div style={{...card,marginBottom:16}}>
        <button style={{width:'100%',display:'flex',alignItems:'center',justifyContent:'space-between',padding:'14px 20px',background:'none',border:'none',cursor:'pointer'}}
          onClick={e=>{const b=e.currentTarget.nextElementSibling;b.style.display=b.style.display==='none'?'block':'none'}}>
          <span style={{fontSize:13,fontWeight:700,color:'#e8ff3e',fontFamily:"'JetBrains Mono',monospace"}}>schema.prisma</span>
          <span style={{fontSize:11,color:'#5a5a72'}}>click to expand</span>
        </button>
        <div style={{display:'none',background:'#090910',padding:'14px 20px',borderTop:'1px solid rgba(255,255,255,0.06)'}}>
          <pre style={{fontFamily:"'JetBrains Mono',monospace",fontSize:11,color:'#4ade80',lineHeight:1.7,overflowX:'auto'}}>{`model Item {
  id         String    @id @default(uuid())
  name       String
  brand      String?
  category   String?
  barcode    String?
  quantity   Float     @default(0)
  unit       String?
  price      Float     @default(0)
  lowAlert   Float     @default(5)
  expiryDate DateTime?
  notes      String?
  imageUrl   String?
  createdAt  DateTime  @default(now())
  updatedAt  DateTime  @updatedAt
  userId     String    // multi-tenant FK
  @@index([userId])
  @@index([userId, category])
}`}</pre>
        </div>
      </div>

      {/* Records */}
      <div style={card}>
        <div style={{padding:'14px 20px',borderBottom:'1px solid rgba(255,255,255,0.06)',display:'flex',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap',gap:10}}>
          <span style={{fontSize:14,fontWeight:700,color:'#eeeef5'}}>
            Records
            <span style={{marginLeft:8,fontSize:10,fontFamily:"'JetBrains Mono',monospace",color:'#5a5a72'}}>
              users/{(user?.id||'').slice(0,8)}…/inventory
            </span>
          </span>
          <div style={{display:'flex',alignItems:'center',gap:8}}>
            <span style={{fontSize:11,fontFamily:"'JetBrains Mono',monospace",color:'#5a5a72'}}>{pagination.total??0} docs</span>
            <button className="btn-icon" onClick={()=>refetch()} title="Refresh"><RefreshCw size={13}/></button>
            <button className="btn btn-ghost btn-sm" onClick={exportJSON} style={{display:'flex',alignItems:'center',gap:5}}><Download size={12}/> JSON</button>
          </div>
        </div>
        <div style={{padding:'14px 20px',borderBottom:'1px solid rgba(255,255,255,0.06)'}}>
          <div style={{position:'relative',maxWidth:280}}>
            <Search size={12} style={{position:'absolute',left:10,top:'50%',transform:'translateY(-50%)',color:'#5a5a72',pointerEvents:'none'}}/>
            <input style={{width:'100%',padding:'8px 10px 8px 30px',background:'#1a1a28',border:'1px solid rgba(255,255,255,0.08)',color:'#eeeef5',borderRadius:8,fontSize:12,fontFamily:'Inter,sans-serif',outline:'none',boxSizing:'border-box'}}
              placeholder="Search records…" value={search} onChange={e=>{setSearch(e.target.value);setPage(1)}} />
          </div>
        </div>
        <div style={{padding:16}}>
          {isLoading ? Array.from({length:5}).map((_,i)=>(
            <div key={i} style={{height:48,borderRadius:10,background:'rgba(255,255,255,0.03)',marginBottom:6,animation:'pulse 1.5s ease infinite'}}/>
          )) : items.length===0 ? (
            <div style={{textAlign:'center',padding:'48px 16px',color:'#5a5a72'}}>
              <Database size={30} style={{margin:'0 auto 12px',opacity:0.2}}/>
              <p style={{fontSize:13}}>No records found</p>
            </div>
          ) : items.map((item,idx)=>(
            <RecordCard key={item.id} item={item} index={(page-1)*25+idx}/>
          ))}
        </div>
        {pagination.totalPages>1 && (
          <div style={{padding:'12px 20px',borderTop:'1px solid rgba(255,255,255,0.06)',display:'flex',alignItems:'center',justifyContent:'space-between'}}>
            <span style={{fontSize:11,fontFamily:"'JetBrains Mono',monospace",color:'#5a5a72'}}>Page {page} / {pagination.totalPages}</span>
            <div style={{display:'flex',gap:8}}>
              <button className="btn btn-ghost btn-sm" disabled={page<=1} onClick={()=>setPage(p=>p-1)}>← Prev</button>
              <button className="btn btn-ghost btn-sm" disabled={page>=pagination.totalPages} onClick={()=>setPage(p=>p+1)}>Next →</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
