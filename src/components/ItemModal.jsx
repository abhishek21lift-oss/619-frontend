import { useState, useRef } from 'react'
import { X, Upload, Trash2, ScanLine } from 'lucide-react'
import { useCreateItem, useUpdateItem } from '../hooks/useItems.js'
import BarcodeScanner from './BarcodeScanner.jsx'
import { imgUrl } from '../utils/helpers.js'

const CATEGORIES = ['Protein','Supplements','Pre-Workout','Equipment','Accessories','Vitamins','Clothing','Hygiene','Food','Other']
const UNITS = ['kg','g','pcs','bottles','boxes','sets','litres','servings','packs','strips']
const EMPTY = { name:'',brand:'',category:'',barcode:'',quantity:'',unit:'',price:'',lowAlert:'5',expiryDate:'',notes:'' }

const inp = (focused, error) => ({
  width:'100%', padding:'10px 12px',
  background:'#1a1a28',
  border:`1px solid ${error ? '#f87171' : focused ? 'rgba(232,255,62,0.5)' : 'rgba(255,255,255,0.08)'}`,
  color:'#eeeef5', borderRadius:8, fontSize:14,
  fontFamily:'Inter,sans-serif', outline:'none',
  boxSizing:'border-box', transition:'border-color 0.2s',
})

function FInput({ value, onChange, type='text', placeholder, error, ...rest }) {
  const [f,setF] = useState(false)
  return <input value={value} onChange={onChange} type={type} placeholder={placeholder}
    {...rest} onFocus={()=>setF(true)} onBlur={()=>setF(false)} style={inp(f,error)} />
}
function FSel({ value, onChange, children }) {
  const [f,setF] = useState(false)
  return <select value={value} onChange={onChange} onFocus={()=>setF(true)} onBlur={()=>setF(false)}
    style={{...inp(f,false), cursor:'pointer', appearance:'none', WebkitAppearance:'none'}}>{children}</select>
}
function FTxt({ value, onChange, placeholder }) {
  const [f,setF] = useState(false)
  return <textarea value={value} onChange={onChange} placeholder={placeholder}
    onFocus={()=>setF(true)} onBlur={()=>setF(false)}
    style={{...inp(f,false), minHeight:80, resize:'vertical'}} />
}
function Field({ label, error, children }) {
  return (
    <div style={{display:'flex',flexDirection:'column',gap:5}}>
      <label style={{fontSize:10,fontWeight:700,textTransform:'uppercase',letterSpacing:'0.1em',color:'#8888a0'}}>{label}</label>
      {children}
      {error && <span style={{fontSize:11,color:'#f87171'}}>{error}</span>}
    </div>
  )
}

export default function ItemModal({ item, onClose }) {
  const isEdit = !!item?.id
  const create = useCreateItem()
  const update = useUpdateItem()
  const [form, setForm] = useState(isEdit ? {
    name:item.name||'', brand:item.brand||'', category:item.category||'',
    barcode:item.barcode||'', quantity:item.quantity??'', unit:item.unit||'',
    price:item.price??'', lowAlert:item.lowAlert??'5',
    expiryDate:item.expiryDate?item.expiryDate.slice(0,10):'', notes:item.notes||'',
  } : { ...EMPTY, barcode:item?.barcode||'' })
  const [imgFile, setImgFile] = useState(null)
  const [imgPrev, setImgPrev] = useState(item?.imageUrl ? imgUrl(item.imageUrl) : null)
  const [rmImg,   setRmImg]   = useState(false)
  const [scan,    setScan]    = useState(false)
  const [errs,    setErrs]    = useState({})
  const fileRef = useRef()
  const s = (k,v) => { setForm(f=>({...f,[k]:v})); setErrs(e=>({...e,[k]:null})) }

  function onImgChange(e) {
    const f = e.target.files[0]; if(!f) return
    if(f.size > 5*1024*1024){ setErrs(e=>({...e,image:'Max 5MB'})); return }
    setImgFile(f); setRmImg(false); setImgPrev(URL.createObjectURL(f))
  }
  function onRmImg() { setImgFile(null); setImgPrev(null); setRmImg(true); if(fileRef.current) fileRef.current.value='' }
  function onScan(bc) { s('barcode',bc); setScan(false) }

  function validate() {
    const e={}
    if(!form.name.trim()) e.name='Required'
    if(form.quantity!==''&&isNaN(+form.quantity)) e.quantity='Must be a number'
    if(form.price!==''&&isNaN(+form.price)) e.price='Must be a number'
    setErrs(e); return !Object.keys(e).length
  }

  async function submit(e) {
    e.preventDefault(); if(!validate()) return
    const p = {...form, quantity:form.quantity!==''?form.quantity:0, price:form.price!==''?form.price:0, lowAlert:form.lowAlert!==''?form.lowAlert:5}
    if(imgFile) p.image = imgFile
    if(rmImg)   p.removeImage = 'true'
    try {
      if(isEdit) await update.mutateAsync({id:item.id, data:p})
      else       await create.mutateAsync(p)
      onClose()
    } catch {}
  }

  const busy = create.isPending||update.isPending
  const g2 = {display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}
  const g3 = {display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:12}

  return (
    <>
      <div className="overlay" onClick={e=>e.target===e.currentTarget&&onClose()}>
        <div style={{background:'#0e0e18',border:'1px solid rgba(255,255,255,0.1)',borderRadius:18,width:'100%',maxWidth:560,maxHeight:'92vh',overflowY:'auto',padding:28,animation:'slideUp 0.25s ease',boxShadow:'0 25px 60px rgba(0,0,0,0.6)'}}>

          {/* Header */}
          <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:22}}>
            <h2 style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:28,letterSpacing:'0.06em',color:'#e8ff3e'}}>
              {isEdit ? 'Edit Item' : 'Add New Item'}
            </h2>
            <button className="btn-icon" onClick={onClose}><X size={15}/></button>
          </div>

          <form onSubmit={submit} style={{display:'flex',flexDirection:'column',gap:14}}>
            <Field label="Item Name *" error={errs.name}>
              <FInput value={form.name} onChange={e=>s('name',e.target.value)} placeholder="e.g. Whey Protein Isolate" error={errs.name} />
            </Field>

            <div style={g2}>
              <Field label="Brand">
                <FInput value={form.brand} onChange={e=>s('brand',e.target.value)} placeholder="MuscleBlaze" />
              </Field>
              <Field label="Category">
                <FSel value={form.category} onChange={e=>s('category',e.target.value)}>
                  <option value="">Select…</option>
                  {CATEGORIES.map(c=><option key={c}>{c}</option>)}
                </FSel>
              </Field>
            </div>

            <Field label="Barcode / SKU">
              <div style={{display:'flex',gap:8}}>
                <FInput style={{flex:1}} value={form.barcode} onChange={e=>s('barcode',e.target.value)} placeholder="Scan or type barcode…" />
                <button type="button" className="btn btn-ghost btn-sm" onClick={()=>setScan(true)} style={{flexShrink:0,display:'flex',alignItems:'center',gap:6}}>
                  <ScanLine size={14}/> Scan
                </button>
              </div>
            </Field>

            <div style={g3}>
              <Field label="Quantity *" error={errs.quantity}>
                <FInput type="number" min="0" step="any" value={form.quantity} onChange={e=>s('quantity',e.target.value)} placeholder="0" error={errs.quantity} />
              </Field>
              <Field label="Unit">
                <FSel value={form.unit} onChange={e=>s('unit',e.target.value)}>
                  <option value="">—</option>
                  {UNITS.map(u=><option key={u}>{u}</option>)}
                </FSel>
              </Field>
              <Field label="Price (₹)" error={errs.price}>
                <FInput type="number" min="0" step="any" value={form.price} onChange={e=>s('price',e.target.value)} placeholder="0" error={errs.price} />
              </Field>
            </div>

            <div style={g2}>
              <Field label="Low Stock Alert">
                <FInput type="number" min="0" value={form.lowAlert} onChange={e=>s('lowAlert',e.target.value)} placeholder="5" />
              </Field>
              <Field label="Expiry Date">
                <FInput type="date" value={form.expiryDate} onChange={e=>s('expiryDate',e.target.value)} />
              </Field>
            </div>

            <Field label="Notes / Supplier">
              <FTxt value={form.notes} onChange={e=>s('notes',e.target.value)} placeholder="Flavour, supplier, storage notes…" />
            </Field>

            <Field label="Product Image" error={errs.image}>
              {imgPrev ? (
                <div style={{position:'relative',borderRadius:12,overflow:'hidden',height:140}}>
                  <img src={imgPrev} alt="preview" style={{width:'100%',height:'100%',objectFit:'cover'}} />
                  <button type="button" onClick={onRmImg} style={{position:'absolute',top:8,right:8,width:28,height:28,borderRadius:8,background:'rgba(0,0,0,0.7)',border:'none',color:'#fff',cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center'}}>
                    <Trash2 size={13}/>
                  </button>
                </div>
              ) : (
                <div onClick={()=>fileRef.current?.click()} style={{border:'2px dashed rgba(255,255,255,0.1)',borderRadius:12,padding:'20px 16px',textAlign:'center',cursor:'pointer'}}
                  onMouseOver={e=>e.currentTarget.style.borderColor='rgba(232,255,62,0.35)'}
                  onMouseOut={e=>e.currentTarget.style.borderColor='rgba(255,255,255,0.1)'}
                >
                  <Upload size={22} style={{color:'#5a5a72',margin:'0 auto 6px'}} />
                  <p style={{fontSize:13,color:'#5a5a72'}}>Click to upload image</p>
                  <p style={{fontSize:11,color:'#3a3a52',marginTop:3}}>JPG, PNG, WEBP · Max 5MB</p>
                </div>
              )}
              <input ref={fileRef} type="file" accept="image/*" style={{display:'none'}} onChange={onImgChange} />
            </Field>

            <div style={{display:'flex',gap:12,paddingTop:16,borderTop:'1px solid rgba(255,255,255,0.06)',marginTop:4}}>
              <button type="button" className="btn btn-ghost" style={{flex:1,justifyContent:'center'}} onClick={onClose}>Cancel</button>
              <button type="submit"  className="btn btn-primary" style={{flex:1,justifyContent:'center'}} disabled={busy}>
                {busy ? (isEdit?'Saving…':'Adding…') : (isEdit?'Save Changes':'Add Item')}
              </button>
            </div>
          </form>
        </div>
      </div>
      {scan && <BarcodeScanner onScan={onScan} onClose={()=>setScan(false)} />}
    </>
  )
}
