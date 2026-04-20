import { useState } from 'react'
import { Search, Plus, ScanLine, Download, ChevronLeft, ChevronRight, ChevronUp, ChevronDown, Pencil, Trash2 } from 'lucide-react'
import { useItems, useDeleteItem, useExportCSV, useIncrementQty } from '../hooks/useItems.js'
import ItemModal from './ItemModal.jsx'
import BarcodeScanner from './BarcodeScanner.jsx'
import { getStatus, STATUS_LABEL, fmtINR, fmtDate, catStyle, expiryClass, imgUrl, trunc } from '../utils/helpers.js'
import { itemsApi } from '../api/items.js'
import toast from 'react-hot-toast'

const STATUS_COLOR = { ok:'#00e68a', low:'#ff8c42', out:'#ff4560' }

export default function ItemsTable() {
  const [search,   setSearch]   = useState('')
  const [category, setCategory] = useState('')
  const [status,   setStatus]   = useState('')
  const [sortBy,   setSortBy]   = useState('createdAt')
  const [sortDir,  setSortDir]  = useState('desc')
  const [page,     setPage]     = useState(1)
  const [modal,    setModal]    = useState(null)
  const [scanner,  setScanner]  = useState(false)
  const LIMIT = 20

  const { data, isLoading } = useItems({ search, category, status, sortBy, sortDir, page, limit: LIMIT })
  const deleteItem  = useDeleteItem()
  const exportCSV   = useExportCSV()
  const incQty      = useIncrementQty()

  const items      = data?.data       || []
  const pagination = data?.pagination || {}

  function sortToggle(field) {
    if (sortBy === field) setSortDir(d => d==='asc'?'desc':'asc')
    else { setSortBy(field); setSortDir('asc') }
    setPage(1)
  }

  function SortIcon({ field }) {
    if (sortBy !== field) return <ChevronUp size={11} style={{opacity:0.25}} />
    return sortDir==='asc' ? <ChevronUp size={11} style={{color:'#e8ff3e'}} /> : <ChevronDown size={11} style={{color:'#e8ff3e'}} />
  }

  async function onQuickScan(barcode) {
    setScanner(false)
    try {
      const res   = await itemsApi.barcode(barcode)
      const found = res.data
      if (found.found && found.data) {
        const it = found.data
        await incQty.mutateAsync({ id: it.id, quantity: it.quantity + 1 })
      } else {
        setModal({ barcode })
        toast(`New barcode: ${barcode}`, { icon:'🔢' })
      }
    } catch { toast.error('Barcode lookup failed') }
  }

  function confirmDelete(item) {
    if (window.confirm(`Delete "${item.name}"?\nThis cannot be undone.`)) deleteItem.mutate(item.id)
  }

  const hasFilters = search || category || status
  const thStyle = { padding:'10px 14px', textAlign:'left', fontFamily:"'JetBrains Mono',monospace", fontSize:11, fontWeight:600, color:'#8888a0', textTransform:'uppercase', letterSpacing:'0.1em', whiteSpace:'nowrap', cursor:'pointer', userSelect:'none' }
  const tdStyle = { padding:'11px 14px', fontSize:13, verticalAlign:'middle' }

  return (
    <>
      {/* Toolbar */}
      <div style={{display:'flex',flexWrap:'wrap',gap:10,marginBottom:16}}>
        {/* Search */}
        <div style={{position:'relative',flex:1,minWidth:200}}>
          <Search size={13} style={{position:'absolute',left:11,top:'50%',transform:'translateY(-50%)',color:'#5a5a72',pointerEvents:'none'}} />
          <input
            style={{width:'100%',padding:'9px 12px 9px 34px',background:'#1a1a28',border:'1px solid rgba(255,255,255,0.08)',color:'#eeeef5',borderRadius:8,fontSize:13,fontFamily:'Inter,sans-serif',outline:'none',boxSizing:'border-box'}}
            placeholder="Search name, brand, barcode…"
            value={search} onChange={e=>{setSearch(e.target.value);setPage(1)}}
          />
        </div>

        {/* Filters */}
        {[
          { id:'cat', val:category, set:v=>{setCategory(v);setPage(1)},
            opts:[['','All Categories'],['Protein','Protein'],['Supplements','Supplements'],['Pre-Workout','Pre-Workout'],['Equipment','Equipment'],['Accessories','Accessories'],['Vitamins','Vitamins'],['Other','Other']] },
          { id:'st',  val:status,   set:v=>{setStatus(v);setPage(1)},
            opts:[['','All Status'],['ok','In Stock'],['low','Low Stock'],['out','Out of Stock']] },
        ].map(f => (
          <select key={f.id} value={f.val} onChange={e=>f.set(e.target.value)}
            style={{padding:'9px 12px',background:'#1a1a28',border:'1px solid rgba(255,255,255,0.08)',color:'#eeeef5',borderRadius:8,fontSize:13,fontFamily:'Inter,sans-serif',outline:'none',cursor:'pointer'}}>
            {f.opts.map(([v,l])=><option key={v} value={v}>{l}</option>)}
          </select>
        ))}

        {hasFilters && (
          <button className="btn btn-ghost btn-sm" onClick={()=>{setSearch('');setCategory('');setStatus('');setPage(1)}}>
            Clear
          </button>
        )}

        {/* Action buttons */}
        <div style={{display:'flex',gap:8,marginLeft:'auto'}}>
          <button className="btn btn-ghost btn-sm" onClick={()=>setScanner(true)} style={{display:'flex',alignItems:'center',gap:6}}>
            <ScanLine size={14}/> Scan
          </button>
          <button className="btn btn-ghost btn-sm" onClick={()=>exportCSV.mutate()} disabled={exportCSV.isPending} style={{display:'flex',alignItems:'center',gap:6}}>
            <Download size={14}/> CSV
          </button>
          <button className="btn btn-primary" onClick={()=>setModal('new')} style={{display:'flex',alignItems:'center',gap:6}}>
            <Plus size={14}/> Add Item
          </button>
        </div>
      </div>

      {/* Table card */}
      <div className="card">
        <div className="card-header">
          <span className="card-title">Inventory</span>
          <span style={{fontSize:12,fontFamily:"'JetBrains Mono',monospace",color:'#5a5a72'}}>
            {pagination.total ?? 0} item{pagination.total !== 1 ? 's' : ''}
          </span>
        </div>

        <div style={{overflowX:'auto'}}>
          <table style={{width:'100%',borderCollapse:'collapse',minWidth:900}}>
            <thead>
              <tr style={{background:'#14141f',borderBottom:'1px solid rgba(255,255,255,0.06)'}}>
                <th style={{...thStyle,width:48}}>IMG</th>
                <th style={thStyle}><button style={{display:'flex',alignItems:'center',gap:4,background:'none',border:'none',color:'inherit',cursor:'pointer',fontFamily:'inherit',fontSize:'inherit',fontWeight:'inherit',textTransform:'inherit',letterSpacing:'inherit'}} onClick={()=>sortToggle('name')}>Item <SortIcon field="name"/></button></th>
                <th style={thStyle}>Category</th>
                <th style={thStyle}>Barcode</th>
                <th style={thStyle}><button style={{display:'flex',alignItems:'center',gap:4,background:'none',border:'none',color:'inherit',cursor:'pointer',fontFamily:'inherit',fontSize:'inherit',fontWeight:'inherit',textTransform:'inherit',letterSpacing:'inherit'}} onClick={()=>sortToggle('quantity')}>Qty <SortIcon field="quantity"/></button></th>
                <th style={thStyle}><button style={{display:'flex',alignItems:'center',gap:4,background:'none',border:'none',color:'inherit',cursor:'pointer',fontFamily:'inherit',fontSize:'inherit',fontWeight:'inherit',textTransform:'inherit',letterSpacing:'inherit'}} onClick={()=>sortToggle('price')}>Price <SortIcon field="price"/></button></th>
                <th style={thStyle}>Value</th>
                <th style={thStyle}>Status</th>
                <th style={thStyle}><button style={{display:'flex',alignItems:'center',gap:4,background:'none',border:'none',color:'inherit',cursor:'pointer',fontFamily:'inherit',fontSize:'inherit',fontWeight:'inherit',textTransform:'inherit',letterSpacing:'inherit'}} onClick={()=>sortToggle('expiryDate')}>Expiry <SortIcon field="expiryDate"/></button></th>
                <th style={thStyle}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                Array.from({length:6}).map((_,i) => (
                  <tr key={i} style={{borderBottom:'1px solid rgba(255,255,255,0.04)'}}>
                    {Array.from({length:10}).map((_,j) => (
                      <td key={j} style={tdStyle}><div style={{height:14,background:'rgba(255,255,255,0.04)',borderRadius:4,animation:'pulse 1.5s ease infinite'}} /></td>
                    ))}
                  </tr>
                ))
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={10} style={{textAlign:'center',padding:'64px 16px',color:'#5a5a72'}}>
                    <div style={{fontSize:40,marginBottom:12,opacity:0.2}}>📦</div>
                    <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:22,color:'#8888a0',marginBottom:6}}>No items found</div>
                    <div style={{fontSize:13}}>{hasFilters ? 'Try adjusting your filters' : 'Click "Add Item" to get started'}</div>
                  </td>
                </tr>
              ) : items.map((item, idx) => {
                const st = getStatus(item)
                const sc = STATUS_COLOR[st]
                const {bg, text} = catStyle(item.category)
                const ec = expiryClass(item.expiryDate)
                const ec2 = ec.includes('red') ? '#f87171' : ec.includes('orange') ? '#fb923c' : '#5a5a72'

                return (
                  <tr key={item.id} style={{borderBottom:'1px solid rgba(255,255,255,0.04)',transition:'background 0.1s'}}
                    onMouseOver={e=>e.currentTarget.style.background='rgba(255,255,255,0.02)'}
                    onMouseOut={e=>e.currentTarget.style.background='transparent'}
                  >
                    {/* Image */}
                    <td style={tdStyle}>
                      {item.imageUrl ? (
                        <img src={imgUrl(item.imageUrl)} alt={item.name} style={{width:36,height:36,borderRadius:8,objectFit:'cover',border:'1px solid rgba(255,255,255,0.1)'}} onError={e=>e.target.style.display='none'} />
                      ) : (
                        <div style={{width:36,height:36,borderRadius:8,background:'#1a1a28',border:'1px solid rgba(255,255,255,0.06)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:16}}>📦</div>
                      )}
                    </td>
                    {/* Name */}
                    <td style={tdStyle}>
                      <div style={{fontWeight:600,color:'#eeeef5'}}>{trunc(item.name,28)}</div>
                      {item.brand && <div style={{fontSize:11,color:'#5a5a72',marginTop:2}}>{trunc(item.brand,20)}</div>}
                    </td>
                    {/* Category */}
                    <td style={tdStyle}>
                      {item.category
                        ? <span style={{display:'inline-flex',alignItems:'center',padding:'3px 9px',borderRadius:20,fontSize:11,fontWeight:700,textTransform:'uppercase',letterSpacing:'0.05em',background:bg,color:text}}>{item.category}</span>
                        : <span style={{color:'#5a5a72'}}>—</span>}
                    </td>
                    {/* Barcode */}
                    <td style={{...tdStyle,fontFamily:"'JetBrains Mono',monospace",fontSize:11,color:'#5a5a72'}}>{item.barcode||'—'}</td>
                    {/* Qty +/- */}
                    <td style={tdStyle}>
                      <div style={{display:'flex',alignItems:'center',gap:6}}>
                        <button onClick={()=>incQty.mutate({id:item.id,quantity:Math.max(0,item.quantity-1)})} style={{width:22,height:22,borderRadius:5,background:'#1a1a28',border:'1px solid rgba(255,255,255,0.08)',color:'#8888a0',cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center',fontSize:13}}
                          onMouseOver={e=>{e.currentTarget.style.borderColor='#e8ff3e';e.currentTarget.style.color='#e8ff3e'}}
                          onMouseOut={e=>{e.currentTarget.style.borderColor='rgba(255,255,255,0.08)';e.currentTarget.style.color='#8888a0'}}>−</button>
                        <span style={{fontFamily:"'JetBrains Mono',monospace",fontWeight:700,fontSize:14,minWidth:28,textAlign:'center',color:sc}}>{item.quantity}</span>
                        <button onClick={()=>incQty.mutate({id:item.id,quantity:item.quantity+1})} style={{width:22,height:22,borderRadius:5,background:'#1a1a28',border:'1px solid rgba(255,255,255,0.08)',color:'#8888a0',cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center',fontSize:13}}
                          onMouseOver={e=>{e.currentTarget.style.borderColor='#e8ff3e';e.currentTarget.style.color='#e8ff3e'}}
                          onMouseOut={e=>{e.currentTarget.style.borderColor='rgba(255,255,255,0.08)';e.currentTarget.style.color='#8888a0'}}>+</button>
                        {item.unit && <span style={{fontSize:11,color:'#5a5a72'}}>{item.unit}</span>}
                      </div>
                    </td>
                    {/* Price */}
                    <td style={{...tdStyle,fontFamily:"'JetBrains Mono',monospace",color:'#00d4ff'}}>{fmtINR(item.price)}</td>
                    {/* Value */}
                    <td style={{...tdStyle,fontFamily:"'JetBrains Mono',monospace",fontSize:12,color:'#5a5a72'}}>{fmtINR(item.quantity*item.price)}</td>
                    {/* Status */}
                    <td style={tdStyle}>
                      <span style={{display:'inline-flex',alignItems:'center',gap:5,fontSize:11,fontWeight:700}}>
                        <span style={{width:7,height:7,borderRadius:'50%',background:sc,flexShrink:0}}/>
                        <span style={{color:sc}}>{STATUS_LABEL[st]}</span>
                      </span>
                    </td>
                    {/* Expiry */}
                    <td style={{...tdStyle,fontSize:12,color:ec2}}>{fmtDate(item.expiryDate)}</td>
                    {/* Actions */}
                    <td style={tdStyle}>
                      <div style={{display:'flex',gap:6}}>
                        <button className="btn-icon" title="Edit" onClick={()=>setModal(item)}><Pencil size={13}/></button>
                        <button className="btn-icon" title="Delete" onClick={()=>confirmDelete(item)}
                          style={{}}
                          onMouseOver={e=>{e.currentTarget.style.borderColor='rgba(255,69,96,0.4)';e.currentTarget.style.color='#ff4560'}}
                          onMouseOut={e=>{e.currentTarget.style.borderColor='rgba(255,255,255,0.08)';e.currentTarget.style.color='#8888a0'}}
                        ><Trash2 size={13}/></button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div style={{padding:'12px 20px',borderTop:'1px solid rgba(255,255,255,0.06)',display:'flex',alignItems:'center',justifyContent:'space-between'}}>
            <span style={{fontSize:12,fontFamily:"'JetBrains Mono',monospace",color:'#5a5a72'}}>
              Page {page} of {pagination.totalPages} · {pagination.total} items
            </span>
            <div style={{display:'flex',gap:8}}>
              <button className="btn btn-ghost btn-sm" disabled={page<=1} onClick={()=>setPage(p=>p-1)} style={{display:'flex',alignItems:'center',gap:4}}>
                <ChevronLeft size={13}/> Prev
              </button>
              <button className="btn btn-ghost btn-sm" disabled={page>=pagination.totalPages} onClick={()=>setPage(p=>p+1)} style={{display:'flex',alignItems:'center',gap:4}}>
                Next <ChevronRight size={13}/>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      {modal && (
        <ItemModal
          item={modal === 'new' ? null : modal?.barcode ? { barcode: modal.barcode } : modal}
          onClose={() => setModal(null)}
        />
      )}
      {scanner && <BarcodeScanner onScan={onQuickScan} onClose={() => setScanner(false)} />}
    </>
  )
}
