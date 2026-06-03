import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate } from 'react-router-dom'
import Swal from 'sweetalert2'
import { deleteLead, getLeads } from '../api/leads'
import { useState } from 'react'
import WhatsAppLink from '../components/WhatsAppLink'

const estados = ['', 'cold', 'warm', 'hot', 'appointment']
const estadoClasses = { cold: 'status-cold', warm: 'status-warm', hot: 'status-hot', appointment: 'status-appointment' }
const pageSize = 20

function normalizeLeads(data) {
  if (Array.isArray(data)) return data
  return data?.leads ?? []
}

export default function Leads() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [filtro, setFiltro] = useState('')
  const [telefono, setTelefono] = useState('')
  const [page, setPage] = useState(1)

  const { data, isLoading, isError } = useQuery({
    queryKey: ['leads', filtro, telefono, page],
    queryFn: () => getLeads({
      estado: filtro || undefined,
      telefono: telefono || undefined,
      skip: (page - 1) * pageSize,
      limit: pageSize,
    }),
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
  const total = data?.total ?? leads.length
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const firstResult = total === 0 ? 0 : (page - 1) * pageSize + 1
  const lastResult = Math.min(page * pageSize, total)

  function handleEstadoChange(event) {
    setFiltro(event.target.value)
    setPage(1)
  }

  function handleTelefonoChange(event) {
    setTelefono(event.target.value)
    setPage(1)
  }

  return (
    <div className="page-stack">
      <div className="page-heading">
        <div>
          <p className="eyebrow">CRM</p>
          <h2 className="text-2xl text-dark dark:text-white">Leads ({total})</h2>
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
              <select value={filtro} onChange={handleEstadoChange}>
                {estados.map((estado) => <option key={estado} value={estado}>{estado || 'Todos'}</option>)}
              </select>
            </label>
            <label>
              <span>Telefono</span>
              <input className="form-control" value={telefono} onChange={handleTelefonoChange} placeholder="Buscar por telefono" />
            </label>
          </div>
          {isError && <div className="notice-card">No se pudieron cargar los leads.</div>}
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  {['ID', 'Nombre', 'Empresa', 'Telefono', 'Fuente', 'Estado', 'Acciones'].map((heading) => <th key={heading}>{heading}</th>)}
                </tr>
              </thead>
              <tbody>
                {isLoading && <TableMessage colSpan={7} text="Cargando leads..." />}
                {!isLoading && leads.length === 0 && <TableMessage colSpan={7} text="No hay leads con esos filtros." />}
                {leads.map((lead) => (
                  <tr key={lead.id}>
                    <td>#{String(lead.id).padStart(4, '0')}</td>
                    <td>
                      <Link to={`/leads/${lead.id}/conversaciones`} className="text-primary font-semibold">{lead.nombre}</Link>
                    </td>
                    <td>{lead.empresa || '-'}</td>
                    <td><WhatsAppLink phone={lead.telefono} /></td>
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
          <div className="pagination-row">
            <p className="pagination-summary">
              {isLoading ? 'Cargando...' : `Mostrando ${firstResult}-${lastResult} de ${total}`}
            </p>
            <div className="pagination-actions">
              <button
                type="button"
                className="icon-action"
                onClick={() => setPage((value) => Math.max(1, value - 1))}
                disabled={isLoading || page <= 1}
                title="Pagina anterior"
              >
                <iconify-icon icon="solar:alt-arrow-left-linear" />
              </button>
              <span className="pagination-page">Pagina {page} de {totalPages}</span>
              <button
                type="button"
                className="icon-action"
                onClick={() => setPage((value) => Math.min(totalPages, value + 1))}
                disabled={isLoading || page >= totalPages}
                title="Pagina siguiente"
              >
                <iconify-icon icon="solar:alt-arrow-right-linear" />
              </button>
            </div>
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
