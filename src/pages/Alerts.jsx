import { useState } from 'react'
import { AlertTriangle, PackageX, RefreshCw, Pencil } from 'lucide-react'
import { useItems, useIncrementQty } from '../hooks/useItems.js'
import ItemModal from '../components/ItemModal.jsx'
import { fmtINR, fmtDate, catStyle, expiryClass, imgUrl } from '../utils/helpers.js'

export default function Alerts() {
  const [editItem, setEditItem] = useState(null)
  const inc = useIncrementQty()
  const { data: lowD, isLoading: ll } = useItems({ status:'low',  limit:100, sortBy:'quantity', sortDir:'asc' })
  const { data: outD, isLoading: ol } = useItems({ status:'out',  limit:100, sortBy:'name',     sortDir:'asc' })
  const lowItems = lowD?.data || []
  const outItems = outD?.data || []
  const total    = lowItems.length + outItems.length
  const isLoad   = ll || ol

  function Row({ item, sev }) {
    const { bg, text } = catStyle(item.category)
    const sc  = sev==='out' ? '#ff4560' : '#ff8c42'
    const bc  = sev==='out' ? 'rgba(255,69,96,0.15)' : 'rgba(255,140,66,0.1)'
    const br  = sev==='out' ? 'rgba(255,69,96,0.2)'  : 'rgba(255,140,66,0.15)'
    const ec  = expiryClass(item.expiryDate)
    const ec2 = ec.includes('red')?'#f87171':ec.includes('orange')?'#fb923c':'#5a5a72'
    return (
      <div style={{display:'flex',alignItems:'center',gap:16,padding:'16px 20px',borderRadius:12,border:`1px solid ${br}`,background:bc,marginBottom:8}}
        onMouseOver={e=>e.currentTarget.style.background=sev==='out'?'rgba(255,69,96,0.1)':'rgba(255,140,66,0.08)'}
        onMouseOut={e=>e.currentTarget.style.background=bc}
      >
        {item.imageUrl ? (
          <img src={imgUrl(item.imageUrl)} alt="" style={{width:44,height:44,borderRadius:10,objectFit:'cover',border:'1px solid rgba(255,255,255,0.1)',flexShrink:0}} />
        ) : (
          <div style={{width:44,height:44,borderRadius:10,display:'flex',alignItems:'center',justifyContent:'center',fontSize:20,background:sev==='out'?'rgba(255,69,96,0.12)':'rgba(255,140,66,0.1)',border:`1px solid ${br}`,flexShrink:0}}>
            {sev==='out'?'🔴':'⚠️'}
          </div>
        )}
        <div style={{flex:1,minWidth:0}}>
          <div style={{display:'flex',alignItems:'center',gap:8,flexWrap:'wrap'}}>
            <span style={{fontWeight:600,fontSize:14,color:'#eeeef5'}}>{item.name}</span>
            {item.category && <span style={{display:'inline-flex',padding:'2px 8px',borderRadius:20,fontSize:10,fontWeight:700,textTransform:'uppercase',letterSpacing:'0.05em',background:bg,color:text}}>{item.category}</span>}
          </div>
          <div style={{fontSize:11,color:'#5a5a72',marginTop:3,display:'flex',gap:10,flexWrap:'wrap'}}>
            {item.brand && <span>{item.brand}</span>}
            {item.barcode && <span style={{fontFamily:"'JetBrains Mono',monospace"}}>{item.barcode}</span>}
            {item.expiryDate && <span style={{color:ec2}}>Exp: {fmtDate(item.expiryDate)}</span>}
          </div>
        </div>
        <div style={{textAlign:'right',flexShrink:0}}>
          <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:15,fontWeight:700,color:sc}}>{item.quantity} {item.unit||''}</div>
          <div style={{fontSize:10,color:'#5a5a72',marginTop:2}}>alert at {item.lowAlert}</div>
        </div>
        <div style={{flexShrink:0,textAlign:'right'}}>
          <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:11,color:'#00d4ff'}}>{fmtINR(item.price)}</div>
          <div style={{fontSize:10,color:'#5a5a72',marginTop:1}}>per {item.unit||'unit'}</div>
        </div>
        <div style={{display:'flex',gap:8,flexShrink:0}}>
          <button className="btn btn-ghost btn-sm" onClick={()=>inc.mutate({id:item.id,quantity:item.quantity+1})} disabled={inc.isPending}
            style={{display:'flex',alignItems:'center',gap:5}}>
            <RefreshCw size={12}/> +1
          </button>
          <button className="btn-icon" onClick={()=>setEditItem(item)} title="Edit">
            <Pencil size={13}/>
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="page">
      <div style={{marginBottom:24}}>
        <h1 className="page-title">Stock Alerts</h1>
        <p style={{fontSize:13,color:'#5a5a72',marginTop:4}}>
          {total>0 ? `${total} item${total!==1?'s':''} need your attention` : 'All items are well stocked ✅'}
        </p>
      </div>

      {isLoad ? (
        <div style={{display:'flex',flexDirection:'column',gap:8}}>
          {Array.from({length:5}).map((_,i)=>(
            <div key={i} style={{height:80,borderRadius:12,background:'rgba(255,255,255,0.03)',border:'1px solid rgba(255,255,255,0.06)',animation:'pulse 1.5s ease infinite'}} />
          ))}
        </div>
      ) : total===0 ? (
        <div style={{background:'#0f0f17',border:'1px solid rgba(255,255,255,0.06)',borderRadius:12,padding:'80px 20px',textAlign:'center'}}>
          <div style={{fontSize:48,marginBottom:12}}>✅</div>
          <h3 style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:28,color:'#eeeef5',marginBottom:8}}>All Clear!</h3>
          <p style={{fontSize:13,color:'#5a5a72'}}>All inventory items are adequately stocked.</p>
        </div>
      ) : (
        <div style={{display:'flex',flexDirection:'column',gap:24}}>
          {outItems.length>0 && (
            <section>
              <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:12}}>
                <PackageX size={14} style={{color:'#ff4560'}}/>
                <h2 style={{fontSize:12,fontWeight:700,color:'#ff4560',textTransform:'uppercase',letterSpacing:'0.1em'}}>Out of Stock</h2>
                <span style={{background:'#ff4560',color:'#fff',fontSize:10,fontWeight:700,padding:'2px 7px',borderRadius:20}}>{outItems.length}</span>
              </div>
              {outItems.map(i=><Row key={i.id} item={i} sev="out"/>)}
            </section>
          )}
          {lowItems.length>0 && (
            <section>
              <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:12}}>
                <AlertTriangle size={14} style={{color:'#ff8c42'}}/>
                <h2 style={{fontSize:12,fontWeight:700,color:'#ff8c42',textTransform:'uppercase',letterSpacing:'0.1em'}}>Low Stock</h2>
                <span style={{background:'#ff8c42',color:'#fff',fontSize:10,fontWeight:700,padding:'2px 7px',borderRadius:20}}>{lowItems.length}</span>
              </div>
              {lowItems.map(i=><Row key={i.id} item={i} sev="low"/>)}
            </section>
          )}
        </div>
      )}
      {editItem && <ItemModal item={editItem} onClose={()=>setEditItem(null)}/>}
    </div>
  )
}
