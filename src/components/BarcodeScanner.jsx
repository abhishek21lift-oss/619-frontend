import { useEffect, useRef, useState } from 'react'
import { Html5Qrcode, Html5QrcodeSupportedFormats } from 'html5-qrcode'
import { X, ScanLine } from 'lucide-react'

export default function BarcodeScanner({ onScan, onClose }) {
  const [status, setStatus]   = useState('Initializing camera…')
  const [scanned, setScanned] = useState(null)
  const [camErr,  setCamErr]  = useState(null)
  const scannerRef  = useRef(null)
  const hasScanned  = useRef(false)

  useEffect(() => {
    const vp = document.getElementById('qr-vp')
    if (vp) vp.innerHTML = '<div id="qr-inner" style="width:100%"></div>'
    let instance = null

    async function start() {
      try {
        instance = new Html5Qrcode('qr-inner', { verbose: false })
        scannerRef.current = instance
        await instance.start(
          { facingMode: 'environment' },
          { fps:10, qrbox:{width:260,height:130}, formatsToSupport:[
            Html5QrcodeSupportedFormats.EAN_13, Html5QrcodeSupportedFormats.EAN_8,
            Html5QrcodeSupportedFormats.UPC_A,  Html5QrcodeSupportedFormats.UPC_E,
            Html5QrcodeSupportedFormats.CODE_128,Html5QrcodeSupportedFormats.CODE_39,
            Html5QrcodeSupportedFormats.QR_CODE,
          ]},
          (decoded) => {
            if (hasScanned.current) return
            hasScanned.current = true
            navigator.vibrate?.([80,30,80])
            try {
              const ctx = new (window.AudioContext||window.webkitAudioContext)()
              const osc = ctx.createOscillator(), gain = ctx.createGain()
              osc.connect(gain); gain.connect(ctx.destination)
              osc.frequency.value = 880
              gain.gain.setValueAtTime(0.3, ctx.currentTime)
              gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime+0.3)
              osc.start(); osc.stop(ctx.currentTime+0.3)
            } catch {}
            instance.stop().catch(()=>{})
            setScanned(decoded)
            setStatus('✓ Barcode scanned!')
          },
          () => {}
        )
        setStatus('Point camera at barcode…')
      } catch(e) {
        setCamErr(e.message||'Camera unavailable')
        setStatus('Camera error')
      }
    }
    start()
    return () => { scannerRef.current?.stop().catch(()=>{}) }
  }, [])

  return (
    <div className="overlay" onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div style={{background:'#0e0e18',border:'1px solid rgba(255,255,255,0.1)',borderRadius:18,width:'100%',maxWidth:400,padding:24,animation:'slideUp 0.25s ease',boxShadow:'0 25px 60px rgba(0,0,0,0.6)'}}>

        {/* Header */}
        <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:20}}>
          <div style={{display:'flex',alignItems:'center',gap:8}}>
            <ScanLine size={17} style={{color:'#e8ff3e'}}/>
            <h2 style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:26,letterSpacing:'0.06em',color:'#e8ff3e'}}>Scan Barcode</h2>
          </div>
          <button className="btn-icon" onClick={onClose}><X size={15}/></button>
        </div>

        {/* Camera */}
        {!camErr ? (
          <div id="qr-vp" style={{borderRadius:12,overflow:'hidden',background:'#000',minHeight:250,display:'flex',alignItems:'center',justifyContent:'center'}} />
        ) : (
          <div style={{borderRadius:12,background:'rgba(255,69,96,0.08)',border:'1px solid rgba(255,69,96,0.2)',padding:'32px 16px',textAlign:'center'}}>
            <div style={{fontSize:36,marginBottom:8}}>📷</div>
            <div style={{fontSize:13,fontWeight:600,color:'#ff4560',marginBottom:4}}>Camera Error</div>
            <div style={{fontSize:11,color:'rgba(255,69,96,0.6)'}}>{camErr}</div>
            <div style={{fontSize:11,color:'#5a5a72',marginTop:6}}>Allow camera access or type barcode manually</div>
          </div>
        )}

        {/* Status */}
        <p style={{textAlign:'center',fontSize:12,fontFamily:"'JetBrains Mono',monospace",marginTop:12,color:scanned?'#4ade80':'#5a5a72',transition:'color 0.2s'}}>
          {status}
        </p>

        {/* Result */}
        {scanned && (
          <div style={{marginTop:10,background:'#1a1a28',border:'1px solid rgba(255,255,255,0.1)',borderRadius:10,padding:'12px 14px',animation:'slideUp 0.2s ease'}}>
            <div style={{fontSize:9,textTransform:'uppercase',letterSpacing:'0.15em',color:'#5a5a72',marginBottom:4}}>Scanned</div>
            <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:16,color:'#e8ff3e',fontWeight:700}}>{scanned}</div>
          </div>
        )}

        {/* Actions */}
        <div style={{display:'flex',gap:10,marginTop:18}}>
          <button className="btn btn-ghost" style={{flex:1,justifyContent:'center'}} onClick={onClose}>Cancel</button>
          {scanned && (
            <button className="btn btn-primary" style={{flex:1,justifyContent:'center'}} onClick={()=>onScan(scanned)}>
              Use This →
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
