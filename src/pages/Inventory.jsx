import ItemsTable from '../components/ItemsTable.jsx'
export default function Inventory() {
  return (
    <div className="page">
      <div style={{marginBottom:20}}>
        <h1 className="page-title">Inventory</h1>
        <p style={{fontSize:13,color:'#5a5a72',marginTop:4}}>Manage all gym supplies, supplements and equipment</p>
      </div>
      <ItemsTable />
    </div>
  )
}
