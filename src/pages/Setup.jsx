import { useState } from 'react'
import { Settings, Check, Copy } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { useStats } from '../hooks/useItems.js'
import { fmtINR } from '../utils/helpers.js'
import toast from 'react-hot-toast'

function Code({ code, lang='bash' }) {
  const [copied, setCopied] = useState(false)
  function copy() { navigator.clipboard.writeText(code).then(()=>{ setCopied(true); setTimeout(()=>setCopied(false),2000); toast.success('Copied!') }) }
  return (
    <div style={{border:'1px solid rgba(255,255,255,0.07)',borderRadius:10,overflow:'hidden',marginTop:10}}>
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'7px 14px',background:'#14141f',borderBottom:'1px solid rgba(255,255,255,0.06)'}}>
        <span style={{fontSize:9,fontFamily:"'JetBrains Mono',monospace",color:'#5a5a72',textTransform:'uppercase'}}>{lang}</span>
        <button onClick={copy} style={{display:'flex',alignItems:'center',gap:5,fontSize:10,color:copied?'#4ade80':'#5a5a72',background:'none',border:'none',cursor:'pointer'}}>
          {copied ? <Check size={10}/> : <Copy size={10}/>} {copied?'Copied!':'Copy'}
        </button>
      </div>
      <pre style={{margin:0,padding:'12px 14px',background:'#090910',fontFamily:"'JetBrains Mono',monospace",fontSize:11,color:'#4ade80',lineHeight:1.7,overflowX:'auto',whiteSpace:'pre-wrap',wordBreak:'break-all'}}>{code}</pre>
    </div>
  )
}

function Card({ num, title, children }) {
  return (
    <div style={{background:'#0f0f17',border:'1px solid rgba(255,255,255,0.06)',borderRadius:12,padding:24}}>
      <div style={{width:32,height:32,borderRadius:8,background:'rgba(232,255,62,0.12)',display:'flex',alignItems:'center',justifyContent:'center',fontFamily:"'Bebas Neue',sans-serif",fontSize:18,color:'#e8ff3e',marginBottom:12}}>{num}</div>
      <h3 style={{fontSize:14,fontWeight:700,color:'#eeeef5',marginBottom:8}}>{title}</h3>
      {children}
    </div>
  )
}

export default function Setup() {
  const { user }        = useAuth()
  const { data: stats } = useStats()

  const status = [
    {label:'Backend (Express)',  ok:true,  note:'Running on port 4000'},
    {label:'Database (SQLite)',  ok:true,  note:'Prisma ORM, dev.db'},
    {label:'JWT Authentication', ok:true,  note:'7-day token expiry'},
    {label:'Image Uploads',      ok:true,  note:'Local /uploads/ folder'},
    {label:'Multi-tenant Data',  ok:true,  note:`User: ${user?.id?.slice(0,8)}…`},
    {label:'Barcode Scanner',    ok:true,  note:'html5-qrcode (EAN/UPC/QR)'},
    {label:'CSV Export',         ok:true,  note:'GET /api/items/export'},
    {label:'Pagination',         ok:true,  note:'20 items/page, server-side'},
  ]

  return (
    <div className="page">
      <div style={{marginBottom:24,display:'flex',alignItems:'center',gap:12}}>
        <Settings size={20} style={{color:'#e8ff3e'}}/>
        <div>
          <h1 className="page-title" style={{display:'inline'}}>Setup & Config</h1>
          <p style={{fontSize:13,color:'#5a5a72',marginTop:4}}>System status and configuration reference</p>
        </div>
      </div>

      {/* System status */}
      <div style={{background:'#0f0f17',border:'1px solid rgba(255,255,255,0.06)',borderRadius:12,padding:20,marginBottom:20}}>
        <h3 style={{fontSize:14,fontWeight:700,color:'#eeeef5',marginBottom:14}}>System Status</h3>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8}}>
          {status.map(s=>(
            <div key={s.label} style={{display:'flex',alignItems:'center',gap:10,background:'#14141f',borderRadius:8,padding:'10px 14px'}}>
              <div style={{width:7,height:7,borderRadius:'50%',background:'#00e68a',boxShadow:'0 0 6px #00e68a',flexShrink:0}}/>
              <div style={{flex:1,minWidth:0}}>
                <div style={{fontSize:12,fontWeight:600,color:'#eeeef5'}}>{s.label}</div>
                <div style={{fontSize:10,color:'#5a5a72'}}>{s.note}</div>
              </div>
            </div>
          ))}
        </div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:12,marginTop:16,paddingTop:16,borderTop:'1px solid rgba(255,255,255,0.06)'}}>
          {[
            {label:'Total Items',  val:stats?.totalItems??'—'},
            {label:'Total Value',  val:fmtINR(stats?.totalValue||0)},
            {label:'Logged in as', val:user?.email},
          ].map(s=>(
            <div key={s.label} style={{textAlign:'center'}}>
              <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:12,fontWeight:700,color:'#e8ff3e'}}>{s.val}</div>
              <div style={{fontSize:10,color:'#5a5a72',marginTop:2}}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16}}>
        <Card num="1" title="Quick Start">
          <p style={{fontSize:12,color:'#5a5a72',lineHeight:1.7,marginBottom:4}}>Run these commands from the project root:</p>
          <Code lang="bash" code={`# Terminal 1 — Backend
cd backend
npm install
npx prisma generate
npx prisma db push
node seed.js
npm run dev

# Terminal 2 — Frontend
cd frontend
npm install
npm run dev`}/>
          <p style={{fontSize:11,color:'#5a5a72',marginTop:8}}>Open: <span style={{color:'#e8ff3e',fontFamily:"'JetBrains Mono',monospace"}}>http://localhost:5173</span></p>
        </Card>

        <Card num="2" title="backend/.env File">
          <p style={{fontSize:12,color:'#5a5a72',lineHeight:1.7,marginBottom:4}}>Must exist at <code style={{color:'#e8ff3e',background:'#1a1a28',padding:'1px 5px',borderRadius:4,fontSize:11}}>backend/.env</code></p>
          <Code lang="env" code={`DATABASE_URL="file:./dev.db"
JWT_SECRET="change_this_in_production"
JWT_EXPIRES_IN="7d"
PORT=4000
NODE_ENV=development
CLIENT_URL="http://localhost:5173"
UPLOAD_DIR="uploads"
MAX_FILE_SIZE_MB=5`}/>
        </Card>

        <Card num="3" title="REST API Reference">
          <div style={{display:'flex',flexDirection:'column',gap:4,marginTop:4}}>
            {[
              {m:'POST',  p:'/api/auth/signup',         d:'Create account'},
              {m:'POST',  p:'/api/auth/login',          d:'Get JWT token'},
              {m:'GET',   p:'/api/auth/me',             d:'Current user (auth)'},
              {m:'GET',   p:'/api/items',               d:'List items (paginated)'},
              {m:'POST',  p:'/api/items',               d:'Create item + image'},
              {m:'GET',   p:'/api/items/stats',         d:'Dashboard stats'},
              {m:'GET',   p:'/api/items/export',        d:'Download CSV'},
              {m:'GET',   p:'/api/items/barcode/:code', d:'Barcode lookup'},
              {m:'PUT',   p:'/api/items/:id',           d:'Update item'},
              {m:'DELETE',p:'/api/items/:id',           d:'Delete item'},
            ].map(r=>{
              const mc = {GET:'#4ade80',POST:'#00d4ff',PUT:'#fb923c',DELETE:'#f87171'}[r.m]
              return (
                <div key={r.p} style={{display:'flex',alignItems:'center',gap:8,background:'#14141f',borderRadius:6,padding:'6px 10px',fontFamily:"'JetBrains Mono',monospace"}}>
                  <span style={{fontSize:10,fontWeight:700,color:mc,width:50,flexShrink:0}}>{r.m}</span>
                  <span style={{fontSize:10,color:'#eeeef5',flex:1}}>{r.p}</span>
                  <span style={{fontSize:9,color:'#5a5a72'}}>{r.d}</span>
                </div>
              )
            })}
          </div>
          <p style={{fontSize:10,color:'#5a5a72',marginTop:8}}>All /api/items routes need: <code style={{color:'#e8ff3e',fontSize:10}}>Authorization: Bearer &lt;token&gt;</code></p>
        </Card>

        <Card num="4" title="Production Checklist">
          {[
            'Change JWT_SECRET to 64-char random string',
            'Set NODE_ENV=production',
            'Switch SQLite → PostgreSQL for production',
            'Use Cloudinary or S3 for image storage',
            'Add rate limiting (express-rate-limit)',
            'Add security headers (helmet.js)',
            'Set CLIENT_URL to your real domain',
            'Use HTTPS only in production',
          ].map(item=>(
            <div key={item} style={{display:'flex',alignItems:'flex-start',gap:8,padding:'8px 0',borderBottom:'1px solid rgba(255,255,255,0.04)'}}>
              <Check size={12} style={{color:'#4ade80',marginTop:1,flexShrink:0}}/>
              <span style={{fontSize:12,color:'#8888a0'}}>{item}</span>
            </div>
          ))}
        </Card>
      </div>
    </div>
  )
}
