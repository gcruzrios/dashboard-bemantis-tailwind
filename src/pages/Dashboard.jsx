import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { getLeads } from '../api/leads'
import WhatsAppLink from '../components/WhatsAppLink'

const estados = ['cold', 'warm', 'hot', 'appointment']
const estadoLabels = { cold: 'Cold', warm: 'Warm', hot: 'Hot', appointment: 'Citas' }
const estadoClasses = { cold: 'status-cold', warm: 'status-warm', hot: 'status-hot', appointment: 'status-appointment' }

function normalizeLeads(data) {
  if (Array.isArray(data)) return data
  return data?.leads ?? []
}

export default function Dashboard() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['leads', 'dashboard'],
    queryFn: () => getLeads({ limit: 200 }),
  })

  const leads = normalizeLeads(data)
  const total = data?.total ?? leads.length

  return (
    <div className="page-stack">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Resumen</p>
          <h2 className="text-2xl text-dark dark:text-white">Dashboard</h2>
        </div>
        <Link to="/leads/nuevo" className="btn btn-md inline-flex items-center gap-2">
          <iconify-icon icon="solar:add-circle-linear" />
          Nuevo Lead
        </Link>
      </div>

      {isError && <div className="notice-card">No se pudieron cargar las metricas. Revisa que la API este disponible.</div>}

      <div className="metric-grid">
        <MetricCard label="Total Leads" value={isLoading ? '...' : total} icon="solar:users-group-rounded-linear" />
        {estados.map((estado) => (
          <MetricCard key={estado} label={estadoLabels[estado]} value={isLoading ? '...' : leads.filter((lead) => lead.estado === estado).length} icon="solar:chart-square-linear" />
        ))}
      </div>

      <div className="card">
        <div className="card-body">
          <div className="section-heading">
            <h3 className="text-xl text-dark dark:text-white">Actividad reciente</h3>
            <span className="badge-soft">{leads.slice(0, 10).length} registros</span>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  {['ID', 'Nombre', 'Empresa', 'Telefono', 'Estado', 'Fuente'].map((heading) => <th key={heading}>{heading}</th>)}
                </tr>
              </thead>
              <tbody>
                {isLoading && <TableMessage colSpan={6} text="Cargando metricas..." />}
                {!isLoading && leads.length === 0 && <TableMessage colSpan={6} text="Todavia no hay leads para mostrar." />}
                {leads.slice(0, 10).map((lead) => (
                  <tr key={lead.id}>
                    <td>#{String(lead.id).padStart(4, '0')}</td>
                    <td>
                      <Link to={`/leads/${lead.id}/conversaciones`} className="text-primary font-semibold">{lead.nombre}</Link>
                    </td>
                    <td>{lead.empresa || '-'}</td>
                    <td><WhatsAppLink phone={lead.telefono} /></td>
                    <td><span className={`status-pill ${estadoClasses[lead.estado] || ''}`}>{lead.estado || 'cold'}</span></td>
                    <td>{lead.fuente || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}

function MetricCard({ label, value, icon }) {
  return (
    <div className="card metric-card">
      <div className="metric-icon">
        <iconify-icon icon={icon} />
      </div>
      <div>
        <p className="metric-value">{value}</p>
        <p className="metric-label">{label}</p>
      </div>
    </div>
  )
}

function TableMessage({ colSpan, text }) {
  return (
    <tr>
      <td colSpan={colSpan} className="table-message">{text}</td>
    </tr>
  )
}
