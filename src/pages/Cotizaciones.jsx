import { useQuery } from '@tanstack/react-query'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { getQuotes } from '../api/quotes'
import { useState } from 'react'

const PAGE_SIZE = 20

const quoteStatuses = ['', 'borrador', 'enviada', 'aprobada', 'rechazada']

const statusClasses = {
  borrador: 'status-cold',
  enviada: 'status-warm',
  aprobada: 'status-hot',
  rechazada: 'status-cold',
}

const statusLabels = {
  borrador: 'Borrador',
  enviada: 'Enviada',
  aprobada: 'Aprobada',
  rechazada: 'Rechazada',
}

export default function Cotizaciones() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const contactIdParam = searchParams.get('contact_id')

  const [filtroStatus, setFiltroStatus] = useState('')
  const [page, setPage] = useState(1)

  const { data: todas = [], isLoading, isError } = useQuery({
    queryKey: ['cotizaciones', filtroStatus, contactIdParam],
    queryFn: () => getQuotes({
      status: filtroStatus || undefined,
      contact_id: contactIdParam ? Number(contactIdParam) : undefined,
    }),
  })

  const cotizaciones = [...todas].sort((a, b) => b.id - a.id)
  const total = cotizaciones.length
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))
  const pagina = cotizaciones.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const firstResult = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1
  const lastResult = Math.min(page * PAGE_SIZE, total)

  function handleFiltroStatus(e) {
    setFiltroStatus(e.target.value)
    setPage(1)
  }

  return (
    <div className="page-stack">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Ventas</p>
          <h2 className="text-2xl text-dark dark:text-white">
            Cotizaciones ({total})
            {contactIdParam && <span className="text-base text-bodytext dark:text-darklink ml-2">— filtrado por contacto</span>}
          </h2>
        </div>
        <button type="button" onClick={() => navigate('/cotizaciones/nueva')} className="btn btn-md inline-flex items-center gap-2">
          <iconify-icon icon="solar:add-circle-linear" />
          Nueva Cotización
        </button>
      </div>

      <div className="card">
        <div className="card-body">
          <div className="filters-row">
            <label>
              <span>Estado</span>
              <select value={filtroStatus} onChange={handleFiltroStatus}>
                {quoteStatuses.map((s) => (
                  <option key={s} value={s}>{s ? statusLabels[s] : 'Todos'}</option>
                ))}
              </select>
            </label>
            {contactIdParam && (
              <button type="button" className="btn-neutral mt-5" onClick={() => navigate('/cotizaciones')}>
                Limpiar filtro
              </button>
            )}
          </div>

          {isError && <div className="notice-card">No se pudieron cargar las cotizaciones.</div>}

          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  {['Número', 'Contacto', 'Empresa', 'Estado', 'Subtotal', 'Descuento', 'Total', 'Fecha', 'Acciones'].map((h) => <th key={h}>{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {isLoading && <TableMessage colSpan={9} text="Cargando cotizaciones..." />}
                {!isLoading && pagina.length === 0 && <TableMessage colSpan={9} text="No hay cotizaciones con esos filtros." />}
                {pagina.map((q) => (
                  <tr key={q.id}>
                    <td className="font-mono font-semibold text-primary">{q.quote_number}</td>
                    <td className="font-semibold text-dark dark:text-white">{q.contact?.name ?? '-'}</td>
                    <td>{q.contact?.company ?? '-'}</td>
                    <td>
                      <span className={`status-pill ${statusClasses[q.status] || 'status-cold'}`}>
                        {statusLabels[q.status] ?? q.status}
                      </span>
                    </td>
                    <td className="font-mono">${q.subtotal.toLocaleString('es-CR', { minimumFractionDigits: 2 })}</td>
                    <td className="font-mono text-bodytext dark:text-darklink">
                      {q.discount_percent > 0 ? `-${q.discount_percent}%` : '-'}
                    </td>
                    <td className="font-mono font-semibold text-dark dark:text-white">
                      ${q.total.toLocaleString('es-CR', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="text-sm text-bodytext dark:text-darklink">
                      {new Date(q.created_at).toLocaleDateString('es-CR')}
                    </td>
                    <td>
                      <div className="action-row">
                        <button
                          type="button"
                          className="icon-action"
                          onClick={() => navigate(`/cotizaciones/${q.id}`)}
                          title="Ver detalle"
                        >
                          <iconify-icon icon="solar:eye-linear" />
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
