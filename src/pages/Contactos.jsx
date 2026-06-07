import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate } from 'react-router-dom'
import Swal from 'sweetalert2'
import { convertLeadToContact, getContacts, updateContactStatus } from '../api/contacts'
import { getLeads } from '../api/leads'
import { useState } from 'react'

const PAGE_SIZE = 20

const saleStatuses = ['', 'cotizado', 'negociando', 'ganado', 'perdido', 'cliente_activo']

const statusClasses = {
  cotizado: 'status-cold',
  negociando: 'status-warm',
  ganado: 'status-hot',
  perdido: 'status-cold',
  cliente_activo: 'status-appointment',
}

const statusLabels = {
  cotizado: 'Cotizado',
  negociando: 'Negociando',
  ganado: 'Ganado',
  perdido: 'Perdido',
  cliente_activo: 'Cliente activo',
}

const leadStatusClasses = { cold: 'status-cold', warm: 'status-warm', hot: 'status-hot', appointment: 'status-appointment' }

export default function Contactos() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [filtroStatus, setFiltroStatus] = useState('')
  const [busqueda, setBusqueda] = useState('')
  const [page, setPage] = useState(1)
  const [showModal, setShowModal] = useState(false)
  const [busquedaModal, setBusquedaModal] = useState('')
  const [convertidos, setConvertidos] = useState(new Set())

  // ── Contactos ──────────────────────────────────────────────────────────
  const { data: todos = [], isLoading, isError } = useQuery({
    queryKey: ['contactos', filtroStatus, busqueda],
    queryFn: () => getContacts({ sale_status: filtroStatus || undefined, search: busqueda || undefined }),
  })

  const contactos = [...todos].sort((a, b) => b.id - a.id)
  const total = contactos.length
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))
  const pagina = contactos.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const firstResult = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1
  const lastResult = Math.min(page * PAGE_SIZE, total)

  // ── Leads hot + warm para el modal ────────────────────────────────────
  const { data: leadsHot = [] } = useQuery({
    queryKey: ['leads-hot'],
    queryFn: () => getLeads({ estado: 'hot', limit: 200 }),
    enabled: showModal,
    select: (d) => (Array.isArray(d) ? d : d?.leads ?? []),
  })
  const { data: leadsWarm = [] } = useQuery({
    queryKey: ['leads-warm'],
    queryFn: () => getLeads({ estado: 'warm', limit: 200 }),
    enabled: showModal,
    select: (d) => (Array.isArray(d) ? d : d?.leads ?? []),
  })

  const leadsDisponibles = [...leadsHot, ...leadsWarm]
    .sort((a, b) => b.id - a.id)
    .filter((l) =>
      !busquedaModal ||
      l.nombre?.toLowerCase().includes(busquedaModal.toLowerCase()) ||
      l.empresa?.toLowerCase().includes(busquedaModal.toLowerCase()),
    )

  // ── Mutaciones ─────────────────────────────────────────────────────────
  const statusMutation = useMutation({
    mutationFn: ({ id, sale_status }) => updateContactStatus(id, sale_status),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['contactos'] }),
  })

  const convertMutation = useMutation({
    mutationFn: (leadId) => convertLeadToContact(leadId),
    onSuccess: (_, leadId) => {
      setConvertidos((prev) => new Set(prev).add(leadId))
      queryClient.invalidateQueries({ queryKey: ['contactos'] })
      Swal.fire({ icon: 'success', title: 'Contacto creado', timer: 1400, showConfirmButton: false })
    },
    onError: (error) => {
      Swal.fire({
        icon: 'error',
        title: 'No se pudo crear el contacto',
        text: error.response?.data?.detail ?? 'Intenta nuevamente.',
        confirmButtonColor: 'var(--primary)',
      })
    },
  })

  async function handleStatusChange(contacto, nuevoStatus) {
    const result = await Swal.fire({
      icon: 'question',
      title: 'Cambiar estado',
      text: `Cambiar estado de "${contacto.name}" a "${statusLabels[nuevoStatus]}"?`,
      showCancelButton: true,
      confirmButtonText: 'Confirmar',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: 'var(--primary)',
    })
    if (result.isConfirmed) {
      await statusMutation.mutateAsync({ id: contacto.id, sale_status: nuevoStatus })
    }
  }

  function handleCloseModal() {
    setShowModal(false)
    setBusquedaModal('')
    setConvertidos(new Set())
  }

  return (
    <div className="page-stack">
      <div className="page-heading">
        <div>
          <p className="eyebrow">CRM</p>
          <h2 className="text-2xl text-dark dark:text-white">Contactos ({total})</h2>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="btn btn-md inline-flex items-center gap-2"
          >
            <iconify-icon icon="solar:user-plus-linear" />
            Nuevo Contacto
          </button>
          <button
            type="button"
            onClick={() => navigate('/cotizaciones/nueva')}
            className="btn-neutral inline-flex items-center gap-2"
          >
            <iconify-icon icon="solar:document-add-linear" />
            Nueva Cotización
          </button>
        </div>
      </div>

      <div className="card">
        <div className="card-body">
          <div className="filters-row">
            <label>
              <span>Estado de venta</span>
              <select value={filtroStatus} onChange={(e) => { setFiltroStatus(e.target.value); setPage(1) }}>
                {saleStatuses.map((s) => (
                  <option key={s} value={s}>{s ? statusLabels[s] : 'Todos'}</option>
                ))}
              </select>
            </label>
            <label>
              <span>Buscar</span>
              <input
                className="form-control"
                value={busqueda}
                onChange={(e) => { setBusqueda(e.target.value); setPage(1) }}
                placeholder="Nombre o empresa..."
              />
            </label>
          </div>

          {isError && <div className="notice-card">No se pudieron cargar los contactos.</div>}

          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  {['ID', 'Nombre', 'Empresa', 'Teléfono', 'Email', 'Estado', 'Fecha', 'Acciones'].map((h) => <th key={h}>{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {isLoading && <TableMessage colSpan={8} text="Cargando contactos..." />}
                {!isLoading && pagina.length === 0 && <TableMessage colSpan={8} text="No hay contactos con esos filtros." />}
                {pagina.map((c) => (
                  <tr key={c.id}>
                    <td>#{String(c.id).padStart(4, '0')}</td>
                    <td>
                      <Link to={`/cotizaciones?contact_id=${c.id}`} className="text-primary font-semibold">{c.name}</Link>
                    </td>
                    <td>{c.company || '-'}</td>
                    <td>{c.phone || '-'}</td>
                    <td>{c.email || '-'}</td>
                    <td>
                      <select
                        className="status-select"
                        value={c.sale_status}
                        onChange={(e) => handleStatusChange(c, e.target.value)}
                      >
                        {saleStatuses.filter(Boolean).map((s) => (
                          <option key={s} value={s}>{statusLabels[s]}</option>
                        ))}
                      </select>
                    </td>
                    <td className="text-sm text-bodytext dark:text-darklink">
                      {new Date(c.converted_at).toLocaleDateString('es-CR')}
                    </td>
                    <td>
                      <div className="action-row">
                        <button
                          type="button"
                          className="icon-action"
                          onClick={() => navigate(`/cotizaciones?contact_id=${c.id}`)}
                          title="Ver cotizaciones"
                        >
                          <iconify-icon icon="solar:document-text-linear" />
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
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={isLoading || page <= 1}
                title="Página anterior"
              >
                <iconify-icon icon="solar:alt-arrow-left-linear" />
              </button>
              <span className="pagination-page">Página {page} de {totalPages}</span>
              <button
                type="button"
                className="icon-action"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={isLoading || page >= totalPages}
                title="Página siguiente"
              >
                <iconify-icon icon="solar:alt-arrow-right-linear" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ── Modal: seleccionar lead ── */}
      {showModal && (
        <div className="pdf-preview-overlay" onClick={handleCloseModal}>
          <div className="lead-modal" onClick={(e) => e.stopPropagation()}>

            <div className="pdf-preview-header">
              <div>
                <p className="font-semibold text-dark dark:text-white">Nuevo Contacto desde Lead</p>
                <p className="text-xs text-bodytext dark:text-darklink mt-0.5">Leads en estado Hot y Warm disponibles para convertir</p>
              </div>
              <button type="button" className="icon-action" onClick={handleCloseModal} title="Cerrar">
                <iconify-icon icon="solar:close-circle-linear" />
              </button>
            </div>

            <div className="p-4 border-b border-border dark:border-darkborder">
              <input
                className="form-control"
                value={busquedaModal}
                onChange={(e) => setBusquedaModal(e.target.value)}
                placeholder="Buscar por nombre o empresa..."
                autoFocus
              />
            </div>

            <div className="lead-modal-body">
              {leadsDisponibles.length === 0 && (
                <div className="notice-card m-4">
                  No hay leads en estado Hot o Warm{busquedaModal ? ' con esa búsqueda' : ''}.
                </div>
              )}
              {leadsDisponibles.length > 0 && (
                <table className="data-table">
                  <thead>
                    <tr>
                      {['ID', 'Nombre', 'Empresa', 'Teléfono', 'Estado', 'Acción'].map((h) => <th key={h}>{h}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {leadsDisponibles.map((lead) => {
                      const yaConvertido = convertidos.has(lead.id)
                      return (
                        <tr key={lead.id}>
                          <td>#{String(lead.id).padStart(4, '0')}</td>
                          <td className="font-semibold text-dark dark:text-white">{lead.nombre}</td>
                          <td>{lead.empresa || '-'}</td>
                          <td>{lead.telefono || '-'}</td>
                          <td>
                            <span className={`status-pill ${leadStatusClasses[lead.estado] || 'status-cold'}`}>
                              {lead.estado}
                            </span>
                          </td>
                          <td>
                            {yaConvertido ? (
                              <span className="inline-flex items-center gap-1 text-success-emphasis font-semibold text-sm">
                                <iconify-icon icon="solar:check-circle-linear" />
                                Agregado
                              </span>
                            ) : (
                              <button
                                type="button"
                                className="btn btn-sm inline-flex items-center gap-1"
                                onClick={() => convertMutation.mutate(lead.id)}
                                disabled={convertMutation.isPending}
                              >
                                <iconify-icon icon="solar:user-plus-linear" />
                                Agregar
                              </button>
                            )}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              )}
            </div>

          </div>
        </div>
      )}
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
