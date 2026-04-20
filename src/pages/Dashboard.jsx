import { useNavigate } from 'react-router-dom'
import { AlertTriangle, Clock, TrendingUp, ArrowRight } from 'lucide-react'
import { useStats, useItems } from '../hooks/useItems.js'
import StatCard from '../components/StatCard.jsx'
import { fmtINR, fmtDate, getStatus, STATUS_LABEL, catStyle, expiryClass, imgUrl, trunc } from '../utils/helpers.js'
import { useAuth } from '../context/AuthContext.jsx'

const STATUS_COLOR = { ok:'#00e68a', low:'#ff8c42', out:'#ff4560' }
const STATUS_BG    = { ok:'rgba(0,230,138,0.08)', low:'rgba(255,140,66,0.08)', out:'rgba(255,69,96,0.08)' }

export default function Dashboard() {
  const { user }     = useAuth()
  const navigate     = useNavigate()
  const { data: stats, isLoading } = useStats()
  const { data: lowD  }  = useItems({ status:'low',  limit:5 })
  const { data: outD  }  = useItems({ status:'out',  limit:5 })
  const { data: recD  }  = useItems({ sortBy:'createdAt', sortDir:'desc', limit:8 })
  const { data: expD  }  = useItems({ sortBy:'expiryDate', sortDir:'asc', limit:6 })

  const lowItems   = lowD?.data || []
  const outItems   = outD?.data || []
  const recentItems = recD?.data || []
  const expiryItems = (expD?.data||[]).filter(i=>i.expiryDate)
  const alertItems  = [...outItems, ...lowItems].slice(0,6)

  const total   = stats?.totalItems || 1
  const okPct   = Math.round(((stats?.stockStatus?.ok  ||0)/total)*100)
  const lowPct  = Math.round(((stats?.stockStatus?.low ||0)/total)*100)
  const outPct  = Math.round(((stats?.stockStatus?.out ||0)/total)*100)

  const card = { background:'#0f0f17', border:'1px solid rgba(255,255,255,0.06)', borderRadius:12, overflow:'hidden' }
  const ch   = { padding:'14px 20px', borderBottom:'1px solid rgba(255,255,255,0.06)', display:'flex', alignItems:'center', justifyContent:'space-between' }

  return (
    <div className="page">
      <div style={{marginBottom:24}}>
        <h1 className="page-title">Dashboard</h1>
        <p style={{fontSize:13,color:'#5a5a72',marginTop:4}}>
          Welcome back, <span style={{color:'#8888a0',fontWeight:500}}>{user?.name}</span>
        </p>
      </div>

      {/* Stats */}
      <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:16,marginBottom:24}}>
        {isLoading ? Array.from({length:4}).map((_,i)=>(
          <div key={i} className="stat-card" style={{height:96,animation:'pulse 1.5s ease infinite'}} />
        )) : <>
          <StatCard label="Total SKUs"      value={stats?.totalItems??0}           sub="items tracked"     icon="📦" accent="#e8ff3e" />
          <StatCard label="Needs Restock"   value={(stats?.lowStockItems||0)+(stats?.outOfStock||0)} sub={`${stats?.outOfStock||0} out · ${stats?.lowStockItems||0} low`} icon="⚠️" accent="#ff4560" />
          <StatCard label="Inventory Value" value={fmtINR(stats?.totalValue||0)}   sub="total stock value" icon="💰" accent="#00d4ff" />
          <StatCard label="Categories"      value={stats?.categories??0}           sub="product types"     icon="🏷️" accent="#9b6dff" />
        </>}
      </div>

      {/* Alert strip */}
      {alertItems.length > 0 && (
        <div style={{background:'rgba(255,69,96,0.06)',border:'1px solid rgba(255,69,96,0.2)',borderRadius:12,padding:'14px 20px',marginBottom:20,display:'flex',alignItems:'center',gap:12,flexWrap:'wrap'}}>
          <AlertTriangle size={15} style={{color:'#ff4560',flexShrink:0}} />
          <span style={{fontSize:13,color:'#ffb3b3',fontWeight:600}}>{alertItems.length} item{alertItems.length!==1?'s':''} need restocking:</span>
          <span style={{fontSize:13,color:'rgba(255,179,179,0.7)'}}>{alertItems.slice(0,4).map(i=>i.name).join(', ')}{alertItems.length>4?` +${alertItems.length-4} more`:''}</span>
          <button className="btn btn-danger btn-sm" style={{marginLeft:'auto',display:'flex',alignItems:'center',gap:5}} onClick={()=>navigate('/alerts')}>
            View Alerts <ArrowRight size={12}/>
          </button>
        </div>
      )}

      {/* Mid row */}
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16,marginBottom:16}}>
        {/* Stock Status bars */}
        <div style={card}>
          <div style={ch}><span style={{fontSize:14,fontWeight:700,color:'#eeeef5'}}>Stock Status</span></div>
          <div style={{padding:20,display:'flex',flexDirection:'column',gap:16}}>
            {[
              {label:'In Stock',     pct:okPct,  count:stats?.stockStatus?.ok ||0, color:'#00e68a'},
              {label:'Low Stock',    pct:lowPct, count:stats?.stockStatus?.low||0, color:'#ff8c42'},
              {label:'Out of Stock', pct:outPct, count:stats?.stockStatus?.out||0, color:'#ff4560'},
            ].map(({label,pct,count,color})=>(
              <div key={label}>
                <div style={{display:'flex',justifyContent:'space-between',marginBottom:6}}>
                  <span style={{fontSize:12,fontWeight:600,color}}>{label}</span>
                  <span style={{fontSize:11,fontFamily:"'JetBrains Mono',monospace",color:'#5a5a72'}}>{count} ({pct}%)</span>
                </div>
                <div style={{height:7,background:'#1a1a28',borderRadius:4,overflow:'hidden'}}>
                  <div style={{height:'100%',width:`${pct}%`,background:color,borderRadius:4,opacity:0.85,transition:'width 0.7s ease'}} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Category breakdown */}
        <div style={card}>
          <div style={ch}><span style={{fontSize:14,fontWeight:700,color:'#eeeef5'}}>Value by Category</span></div>
          <div style={{padding:20,display:'flex',flexDirection:'column',gap:12}}>
            {(stats?.categoryBreakdown||[]).slice(0,6).map(cat=>{
              const {bg,text}=catStyle(cat.name)
              const max=stats?.categoryBreakdown?.[0]?.value||1
              const pct=Math.round((cat.value/max)*100)
              return (
                <div key={cat.name}>
                  <div style={{display:'flex',justifyContent:'space-between',marginBottom:5}}>
                    <span style={{display:'inline-flex',padding:'2px 8px',borderRadius:20,fontSize:10,fontWeight:700,textTransform:'uppercase',letterSpacing:'0.05em',background:bg,color:text}}>{cat.name}</span>
                    <span style={{fontSize:11,fontFamily:"'JetBrains Mono',monospace",color:'#5a5a72'}}>{fmtINR(cat.value)} · {cat.count} SKU</span>
                  </div>
                  <div style={{height:5,background:'#1a1a28',borderRadius:3,overflow:'hidden'}}>
                    <div style={{height:'100%',width:`${pct}%`,background:text,borderRadius:3,opacity:0.7,transition:'width 0.7s ease'}} />
                  </div>
                </div>
              )
            })}
            {(stats?.categoryBreakdown||[]).length===0 && <p style={{fontSize:12,color:'#5a5a72',textAlign:'center',padding:'16px 0'}}>No data yet — add items to see breakdown</p>}
          </div>
        </div>
      </div>

      {/* Bottom row */}
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16}}>
        {/* Expiring Soon */}
        <div style={card}>
          <div style={ch}>
            <div style={{display:'flex',alignItems:'center',gap:8}}>
              <Clock size={13} style={{color:'#ff8c42'}}/>
              <span style={{fontSize:14,fontWeight:700,color:'#eeeef5'}}>Expiring Soon</span>
            </div>
          </div>
          <div>
            {expiryItems.length===0 ? (
              <div style={{padding:'32px 20px',textAlign:'center',color:'#5a5a72',fontSize:13}}>No expiry dates tracked</div>
            ) : expiryItems.map(item=>{
              const ec=expiryClass(item.expiryDate)
              const c=ec.includes('red')?'#f87171':ec.includes('orange')?'#fb923c':'#5a5a72'
              return (
                <div key={item.id} style={{display:'flex',alignItems:'center',gap:12,padding:'12px 20px',borderBottom:'1px solid rgba(255,255,255,0.04)'}}>
                  <div style={{flex:1,minWidth:0}}>
                    <div style={{fontSize:13,fontWeight:600,color:'#eeeef5',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{item.name}</div>
                    {item.brand && <div style={{fontSize:11,color:'#5a5a72'}}>{item.brand}</div>}
                  </div>
                  <div style={{fontSize:12,fontFamily:"'JetBrains Mono',monospace",fontWeight:600,color:c,flexShrink:0}}>{fmtDate(item.expiryDate)}</div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Recently Added */}
        <div style={card}>
          <div style={ch}>
            <div style={{display:'flex',alignItems:'center',gap:8}}>
              <TrendingUp size={13} style={{color:'#e8ff3e'}}/>
              <span style={{fontSize:14,fontWeight:700,color:'#eeeef5'}}>Recently Added</span>
            </div>
            <button onClick={()=>navigate('/inventory')} style={{display:'flex',alignItems:'center',gap:4,fontSize:11,color:'#5a5a72',background:'none',border:'none',cursor:'pointer',padding:4}}
              onMouseOver={e=>e.currentTarget.style.color='#e8ff3e'} onMouseOut={e=>e.currentTarget.style.color='#5a5a72'}>
              View all <ArrowRight size={11}/>
            </button>
          </div>
          <div>
            {recentItems.length===0 ? (
              <div style={{padding:'32px 20px',textAlign:'center',color:'#5a5a72',fontSize:13}}>No items yet — add your first item</div>
            ) : recentItems.map(item=>{
              const st=getStatus(item)
              const sc=STATUS_COLOR[st]
              const {bg,text}=catStyle(item.category)
              return (
                <div key={item.id} style={{display:'flex',alignItems:'center',gap:12,padding:'11px 20px',borderBottom:'1px solid rgba(255,255,255,0.04)',cursor:'pointer'}}
                  onClick={()=>navigate('/inventory')}
                  onMouseOver={e=>e.currentTarget.style.background='rgba(255,255,255,0.02)'}
                  onMouseOut={e=>e.currentTarget.style.background='transparent'}
                >
                  {item.imageUrl ? (
                    <img src={imgUrl(item.imageUrl)} alt="" style={{width:32,height:32,borderRadius:8,objectFit:'cover',border:'1px solid rgba(255,255,255,0.1)',flexShrink:0}} />
                  ) : (
                    <div style={{width:32,height:32,borderRadius:8,background:'#1a1a28',border:'1px solid rgba(255,255,255,0.06)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:14,flexShrink:0}}>📦</div>
                  )}
                  <div style={{flex:1,minWidth:0}}>
                    <div style={{fontSize:13,fontWeight:600,color:'#eeeef5',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{item.name}</div>
                    {item.category && <span style={{display:'inline-flex',padding:'1px 7px',borderRadius:20,fontSize:9,fontWeight:700,textTransform:'uppercase',letterSpacing:'0.05em',background:bg,color:text,marginTop:2}}>{item.category}</span>}
                  </div>
                  <div style={{textAlign:'right',flexShrink:0}}>
                    <div style={{fontSize:11,fontFamily:"'JetBrains Mono',monospace",color:'#00d4ff'}}>{fmtINR(item.price)}</div>
                    <span style={{fontSize:10,color:sc,fontWeight:700}}>{STATUS_LABEL[st]}</span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
