import { useStats, useItems } from '../hooks/useItems.js'
import { fmtINR, fmtDate, catStyle, expiryClass } from '../utils/helpers.js'
import StatCard from '../components/StatCard.jsx'

function Bar({ label, value, max, color, sub }) {
  const pct = max > 0 ? Math.round((value/max)*100) : 0
  return (
    <div style={{marginBottom:12}}>
      <div style={{display:'flex',justifyContent:'space-between',marginBottom:5}}>
        <span style={{fontSize:12,fontWeight:600,color:'#eeeef5'}}>{label}</span>
        <span style={{fontSize:11,fontFamily:"'JetBrains Mono',monospace",color:'#5a5a72'}}>{sub}</span>
      </div>
      <div style={{height:7,background:'#1a1a28',borderRadius:4,overflow:'hidden'}}>
        <div style={{height:'100%',width:`${pct}%`,background:color,borderRadius:4,opacity:0.8,transition:'width 0.7s ease'}} />
      </div>
    </div>
  )
}

function Donut({ segments }) {
  const total = segments.reduce((s,x)=>s+x.value,0)||1
  let offset=0, R=38, CIRC=2*Math.PI*R
  return (
    <div style={{display:'flex',alignItems:'center',gap:24}}>
      <svg width={96} height={96} viewBox="0 0 96 96" style={{flexShrink:0}}>
        {segments.map((seg,i)=>{
          const pct=seg.value/total, dash=CIRC*pct, gap=CIRC-dash, rot=offset*360-90
          offset+=pct
          return <circle key={i} cx={48} cy={48} r={R} fill="none" stroke={seg.color} strokeWidth={14} strokeDasharray={`${dash} ${gap}`} transform={`rotate(${rot} 48 48)`} opacity={0.85}/>
        })}
        <circle cx={48} cy={48} r={30} fill="#0f0f17"/>
        <text x={48} y={52} textAnchor="middle" fill="#eeeef5" fontSize={11} fontFamily="JetBrains Mono" fontWeight={600}>{total}</text>
      </svg>
      <div style={{display:'flex',flexDirection:'column',gap:8}}>
        {segments.map(seg=>(
          <div key={seg.label} style={{display:'flex',alignItems:'center',gap:8}}>
            <div style={{width:10,height:10,borderRadius:2,background:seg.color,opacity:0.85,flexShrink:0}}/>
            <span style={{fontSize:12,color:'#8888a0'}}>{seg.label}</span>
            <span style={{fontSize:11,fontFamily:"'JetBrains Mono',monospace",color:'#5a5a72',marginLeft:'auto'}}>{seg.value}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function Analytics() {
  const { data: stats, isLoading } = useStats()
  const { data: allData }   = useItems({ limit:200 })
  const { data: expData }   = useItems({ sortBy:'expiryDate', sortDir:'asc', limit:10 })
  const allItems    = allData?.data || []
  const expItems    = (expData?.data||[]).filter(i=>i.expiryDate)
  const topByValue  = [...allItems].map(i=>({...i,tv:i.quantity*i.price})).sort((a,b)=>b.tv-a.tv).slice(0,10)
  const maxTop      = topByValue[0]?.tv||1
  const stocks      = [
    {label:'In Stock',     value:stats?.stockStatus?.ok ||0, color:'#00e68a'},
    {label:'Low Stock',    value:stats?.stockStatus?.low||0, color:'#ff8c42'},
    {label:'Out of Stock', value:stats?.stockStatus?.out||0, color:'#ff4560'},
  ]

  const card = {background:'#0f0f17',border:'1px solid rgba(255,255,255,0.06)',borderRadius:12,overflow:'hidden'}
  const ch   = {padding:'14px 20px',borderBottom:'1px solid rgba(255,255,255,0.06)'}

  if(isLoading) return (
    <div className="page">
      <h1 className="page-title" style={{marginBottom:24}}>Analytics</h1>
      <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:16,marginBottom:20}}>
        {[1,2,3,4].map(i=><div key={i} className="stat-card" style={{height:96,animation:'pulse 1.5s ease infinite'}}/>)}
      </div>
    </div>
  )

  return (
    <div className="page">
      <div style={{marginBottom:24}}>
        <h1 className="page-title">Analytics</h1>
        <p style={{fontSize:13,color:'#5a5a72',marginTop:4}}>Inventory performance overview</p>
      </div>

      <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:16,marginBottom:20}}>
        <StatCard label="Total SKUs"   value={stats?.totalItems??0}       icon="📦" accent="#e8ff3e"/>
        <StatCard label="Total Value"  value={fmtINR(stats?.totalValue||0)} icon="💰" accent="#00d4ff"/>
        <StatCard label="Categories"   value={stats?.categories??0}       icon="🏷️" accent="#9b6dff"/>
        <StatCard label="Alerts"       value={(stats?.lowStockItems||0)+(stats?.outOfStock||0)} sub={`${stats?.outOfStock||0} out of stock`} icon="⚠️" accent="#ff4560"/>
      </div>

      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16,marginBottom:16}}>
        {/* Category value */}
        <div style={card}>
          <div style={ch}><span style={{fontSize:14,fontWeight:700,color:'#eeeef5'}}>Value by Category</span></div>
          <div style={{padding:20}}>
            {(stats?.categoryBreakdown||[]).length===0
              ? <p style={{fontSize:12,color:'#5a5a72',textAlign:'center',padding:'24px 0'}}>No data yet</p>
              : (stats?.categoryBreakdown||[]).map(cat=>{
                const {text}=catStyle(cat.name), max=(stats?.categoryBreakdown?.[0]?.value||1)
                return (
                  <div key={cat.name} style={{marginBottom:12}}>
                    <div style={{display:'flex',justifyContent:'space-between',marginBottom:5,alignItems:'center'}}>
                      <span style={{fontSize:11,fontWeight:700,color:text,textTransform:'uppercase',letterSpacing:'0.05em'}}>{cat.name}</span>
                      <span style={{fontSize:11,fontFamily:"'JetBrains Mono',monospace",color:'#5a5a72'}}>{fmtINR(cat.value)} · {cat.count} SKU</span>
                    </div>
                    <div style={{height:6,background:'#1a1a28',borderRadius:3,overflow:'hidden'}}>
                      <div style={{height:'100%',width:`${Math.round((cat.value/max)*100)}%`,background:text,borderRadius:3,opacity:0.7,transition:'width 0.7s ease'}} />
                    </div>
                  </div>
                )
              })}
          </div>
        </div>

        {/* Stock donut */}
        <div style={card}>
          <div style={ch}><span style={{fontSize:14,fontWeight:700,color:'#eeeef5'}}>Stock Distribution</span></div>
          <div style={{padding:20}}>
            <Donut segments={stocks}/>
            <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:10,marginTop:20}}>
              {stocks.map(s=>(
                <div key={s.label} style={{background:'#1a1a28',borderRadius:10,padding:'12px 8px',textAlign:'center',border:'1px solid rgba(255,255,255,0.06)'}}>
                  <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:28,color:s.color}}>{s.value}</div>
                  <div style={{fontSize:9,color:'#5a5a72',textTransform:'uppercase',letterSpacing:'0.08em',marginTop:2}}>{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Top items */}
        <div style={card}>
          <div style={ch}><span style={{fontSize:14,fontWeight:700,color:'#eeeef5'}}>Top Items by Value</span></div>
          <div style={{padding:20}}>
            {topByValue.length===0
              ? <p style={{fontSize:12,color:'#5a5a72',textAlign:'center',padding:'24px 0'}}>No items yet</p>
              : topByValue.map((item,i)=>(
                <div key={item.id} style={{marginBottom:10}}>
                  <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:4}}>
                    <div style={{display:'flex',alignItems:'center',gap:8,minWidth:0}}>
                      <span style={{fontSize:10,fontFamily:"'JetBrains Mono',monospace",color:'#5a5a72',width:16,flexShrink:0}}>{i+1}</span>
                      <span style={{fontSize:12,color:'#eeeef5',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{item.name}</span>
                    </div>
                    <span style={{fontSize:11,fontFamily:"'JetBrains Mono',monospace",color:'#00d4ff',flexShrink:0,marginLeft:12}}>{fmtINR(item.tv)}</span>
                  </div>
                  <div style={{height:5,background:'#1a1a28',borderRadius:3,overflow:'hidden',marginLeft:24}}>
                    <div style={{height:'100%',width:`${Math.round((item.tv/maxTop)*100)}%`,borderRadius:3,opacity:0.7,background:'linear-gradient(90deg,#00d4ff,#9b6dff)',transition:'width 0.7s ease'}} />
                  </div>
                </div>
              ))}
          </div>
        </div>

        {/* Expiry */}
        <div style={card}>
          <div style={ch}><span style={{fontSize:14,fontWeight:700,color:'#eeeef5'}}>Expiry Timeline</span></div>
          <div>
            {expItems.length===0 ? (
              <div style={{padding:'40px 20px',textAlign:'center'}}>
                <div style={{fontSize:36,marginBottom:10,opacity:0.2}}>📅</div>
                <p style={{fontSize:13,color:'#5a5a72'}}>No expiry dates tracked</p>
                <p style={{fontSize:11,color:'#3a3a52',marginTop:4}}>Add expiry dates to items to see them here</p>
              </div>
            ) : expItems.slice(0,8).map(item=>{
              const ec=expiryClass(item.expiryDate)
              const c=ec.includes('red')?'#f87171':ec.includes('orange')?'#fb923c':'#5a5a72'
              const {bg,text}=catStyle(item.category)
              const days=Math.ceil((new Date(item.expiryDate)-new Date())/86400000)
              return (
                <div key={item.id} style={{display:'flex',alignItems:'center',gap:12,padding:'12px 20px',borderBottom:'1px solid rgba(255,255,255,0.04)'}}>
                  <div style={{flex:1,minWidth:0}}>
                    <div style={{fontSize:12,fontWeight:600,color:'#eeeef5',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{item.name}</div>
                    {item.category && <span style={{display:'inline-flex',padding:'1px 7px',borderRadius:20,fontSize:9,fontWeight:700,textTransform:'uppercase',letterSpacing:'0.05em',background:bg,color:text,marginTop:2}}>{item.category}</span>}
                  </div>
                  <div style={{textAlign:'right',flexShrink:0}}>
                    <div style={{fontSize:12,fontFamily:"'JetBrains Mono',monospace",color:c,fontWeight:600}}>{fmtDate(item.expiryDate)}</div>
                    <div style={{fontSize:10,color:c,marginTop:1}}>{days<0?'Expired':days===0?'Today!':days+'d left'}</div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Summary table */}
      {(stats?.categoryBreakdown||[]).length>0 && (
        <div style={card}>
          <div style={ch}><span style={{fontSize:14,fontWeight:700,color:'#eeeef5'}}>Category Summary</span></div>
          <div style={{overflowX:'auto'}}>
            <table style={{width:'100%',borderCollapse:'collapse'}}>
              <thead>
                <tr style={{background:'#14141f',borderBottom:'1px solid rgba(255,255,255,0.06)'}}>
                  {['Category','SKUs','Total Qty','Total Value','Share'].map(h=>(
                    <th key={h} style={{padding:'10px 16px',textAlign:'left',fontFamily:"'JetBrains Mono',monospace",fontSize:10,fontWeight:600,color:'#8888a0',textTransform:'uppercase',letterSpacing:'0.1em',whiteSpace:'nowrap'}}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(stats?.categoryBreakdown||[]).map(cat=>{
                  const {bg,text}=catStyle(cat.name)
                  const pct=Math.round((cat.value/(stats?.totalValue||1))*100)
                  return (
                    <tr key={cat.name} style={{borderBottom:'1px solid rgba(255,255,255,0.04)'}}>
                      <td style={{padding:'12px 16px'}}><span style={{display:'inline-flex',padding:'3px 9px',borderRadius:20,fontSize:11,fontWeight:700,textTransform:'uppercase',letterSpacing:'0.05em',background:bg,color:text}}>{cat.name}</span></td>
                      <td style={{padding:'12px 16px',fontFamily:"'JetBrains Mono',monospace",fontSize:13}}>{cat.count}</td>
                      <td style={{padding:'12px 16px',fontFamily:"'JetBrains Mono',monospace",fontSize:13}}>{cat.items}</td>
                      <td style={{padding:'12px 16px',fontFamily:"'JetBrains Mono',monospace",fontSize:13,color:'#00d4ff'}}>{fmtINR(cat.value)}</td>
                      <td style={{padding:'12px 16px',minWidth:120}}>
                        <div style={{display:'flex',alignItems:'center',gap:8}}>
                          <div style={{flex:1,height:5,background:'#1a1a28',borderRadius:3,overflow:'hidden'}}>
                            <div style={{height:'100%',width:`${pct}%`,background:text,borderRadius:3,opacity:0.7}} />
                          </div>
                          <span style={{fontSize:11,fontFamily:"'JetBrains Mono',monospace",color:'#5a5a72',width:32,textAlign:'right'}}>{pct}%</span>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
