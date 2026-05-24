import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate } from 'react-router-dom'
import Swal from 'sweetalert2'
import { deleteLead, getLeads } from '../api/leads'
import { useState } from 'react'

const estados = ['', 'cold', 'warm', 'hot', 'appointment']
const estadoClasses = { cold: 'status-cold', warm: 'status-warm', hot: 'status-hot', appointment: 'status-appointment' }

function normalizeLeads(data) {
  if (Array.isArray(data)) return data
  return data?.leads ?? []
}

export default function Leads() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [filtro, setFiltro] = useState('')
  const [telefono, setTelefono] = useState('')

  const { data, isLoading, isError } = useQuery({
    queryKey: ['leads', filtro, telefono],
    queryFn: () => getLeads({ estado: filtro || undefined, telefono: telefono || undefined }),
  })

  const mutation = useMutation({
    mutationFn: deleteLead,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['leads'] }),
  })

  async function confirmDelete(id, nombre) {
    const result = await Swal.fire({
      icon: 'warning',
      title: 'Eliminar lead',
      text: `Eliminar a ${nombre} y todas sus conversaciones?`,
      showCancelButton: true,
      confirmButtonText: 'Eliminar',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: 'var(--error-emphasis)',
    })
    if (result.isConfirmed) {
      await mutation.mutateAsync(id)
      Swal.fire({ icon: 'success', title: 'Lead eliminado', timer: 1200, showConfirmButton: false })
    }
  }

  const leads = normalizeLeads(data)

  return (
    <div className="page-stack">
      <div className="page-heading">
        <div>
          <p className="eyebrow">CRM</p>
          <h2 className="text-2xl text-dark dark:text-white">Leads ({data?.total ?? leads.length})</h2>
        </div>
        <button type="button" onClick={() => navigate('/leads/nuevo')} className="btn btn-md inline-flex items-center gap-2">
          <iconify-icon icon="solar:add-circle-linear" />
          Nuevo Lead
        </button>
      </div>

      <div className="card">
        <div className="card-body">
          <div className="filters-row">
            <label>
              <span>Estado</span>
              <select value={filtro} onChange={(event) => setFiltro(event.target.value)}>
                {estados.map((estado) => <option key={estado} value={estado}>{estado || 'Todos'}</option>)}
              </select>
            </label>
            <label>
              <span>Telefono</span>
              <input className="form-control" value={telefono} onChange={(event) => setTelefono(event.target.value)} placeholder="Buscar por telefono" />
            </label>
          </div>
          {isError && <div className="notice-card">No se pudieron cargar los leads.</div>}
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  {['ID', 'Nombre', 'Telefono', 'Fuente', 'Estado', 'Acciones'].map((heading) => <th key={heading}>{heading}</th>)}
                </tr>
              </thead>
              <tbody>
                {isLoading && <TableMessage colSpan={6} text="Cargando leads..." />}
                {!isLoading && leads.length === 0 && <TableMessage colSpan={6} text="No hay leads con esos filtros." />}
                {leads.map((lead) => (
                  <tr key={lead.id}>
                    <td>#{String(lead.id).padStart(4, '0')}</td>
                    <td>
                      <Link to={`/leads/${lead.id}/conversaciones`} className="text-primary font-semibold">{lead.nombre}</Link>
                    </td>
                    <td>{lead.telefono || '-'}</td>
                    <td>{lead.fuente || '-'}</td>
                    <td><span className={`status-pill ${estadoClasses[lead.estado] || ''}`}>{lead.estado || 'cold'}</span></td>
                    <td>
                      <div className="action-row">
                        <button type="button" className="icon-action" onClick={() => navigate(`/leads/${lead.id}/editar`)} title="Editar">
                          <iconify-icon icon="solar:pen-linear" />
                        </button>
                        <button type="button" className="icon-action danger" onClick={() => confirmDelete(lead.id, lead.nombre)} title="Borrar">
                          <iconify-icon icon="solar:trash-bin-trash-linear" />
                        </button>
                      </div>
                    </td>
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

function TableMessage({ colSpan, text }) {
  return (
    <tr>
      <td colSpan={colSpan} className="table-message">{text}</td>
    </tr>
  )
}
