import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useParams } from 'react-router-dom'
import Swal from 'sweetalert2'
import { PDFDownloadLink, PDFViewer } from '@react-pdf/renderer'
import { addQuoteItem, deleteQuoteItem, getQuote, updateQuote, updateQuoteItem, updateQuoteStatus } from '../api/quotes'
import { getServices } from '../api/services'
import CotizacionPDF from '../components/CotizacionPDF'

const quoteStatuses = ['borrador', 'enviada', 'aprobada', 'rechazada']
const closedStatuses = ['aprobada', 'rechazada']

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

export default function DetalleCotizacion() {
  const { id } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const [editingDiscount, setEditingDiscount] = useState(false)
  const [discountValue, setDiscountValue] = useState('')
  const [editingNotes, setEditingNotes] = useState(false)
  const [notesValue, setNotesValue] = useState('')

  const [addingItem, setAddingItem] = useState(false)
  const [newServiceId, setNewServiceId] = useState('')
  const [newPrice, setNewPrice] = useState('')
  const [newItemNotes, setNewItemNotes] = useState('')

  const [editingItemId, setEditingItemId] = useState(null)
  const [editItemPrice, setEditItemPrice] = useState('')
  const [editItemNotes, setEditItemNotes] = useState('')
  const [showPreview, setShowPreview] = useState(false)

  const { data: cotizacion, isLoading, isError } = useQuery({
    queryKey: ['cotizacion', id],
    queryFn: () => getQuote(id),
  })

  const { data: servicios = [] } = useQuery({
    queryKey: ['servicios', '', true],
    queryFn: () => getServices({ is_active: true }),
  })

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['cotizacion', id] })

  const statusMutation = useMutation({
    mutationFn: (status) => updateQuoteStatus(id, status),
    onSuccess: invalidate,
  })

  const updateMutation = useMutation({
    mutationFn: (payload) => updateQuote(id, payload),
    onSuccess: () => { invalidate(); setEditingDiscount(false); setEditingNotes(false) },
  })

  const addItemMutation = useMutation({
    mutationFn: (payload) => addQuoteItem(id, payload),
    onSuccess: () => { invalidate(); setAddingItem(false); setNewServiceId(''); setNewPrice(''); setNewItemNotes('') },
    onError: (err) => Swal.fire({ icon: 'error', title: 'Error', text: err.response?.data?.detail ?? 'Error al agregar', confirmButtonColor: 'var(--primary)' }),
  })

  const updateItemMutation = useMutation({
    mutationFn: ({ itemId, payload }) => updateQuoteItem(id, itemId, payload),
    onSuccess: () => { invalidate(); setEditingItemId(null) },
  })

  const deleteItemMutation = useMutation({
    mutationFn: (itemId) => deleteQuoteItem(id, itemId),
    onSuccess: invalidate,
  })

  async function handleStatusChange(newStatus) {
    const result = await Swal.fire({
      icon: 'question',
      title: 'Cambiar estado',
      text: `¿Cambiar estado a "${statusLabels[newStatus]}"?`,
      showCancelButton: true,
      confirmButtonText: 'Confirmar',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: 'var(--primary)',
    })
    if (result.isConfirmed) statusMutation.mutate(newStatus)
  }

  async function handleDeleteItem(itemId, serviceName) {
    const result = await Swal.fire({
      icon: 'warning',
      title: 'Quitar servicio',
      text: `¿Quitar "${serviceName}" de la cotización?`,
      showCancelButton: true,
      confirmButtonText: 'Quitar',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: 'var(--error-emphasis)',
    })
    if (result.isConfirmed) deleteItemMutation.mutate(itemId)
  }

  function handleServiceSelect(serviceId) {
    setNewServiceId(serviceId)
    const s = servicios.find((sv) => sv.id === Number(serviceId))
    if (s) setNewPrice(String(s.base_price))
  }

  function startEditItem(item) {
    setEditingItemId(item.id)
    setEditItemPrice(String(item.custom_price))
    setEditItemNotes(item.notes ?? '')
  }

  if (isLoading) return <div className="page-stack"><div className="notice-card">Cargando cotización...</div></div>
  if (isError || !cotizacion) return <div className="page-stack"><div className="notice-card">No se pudo cargar la cotización.</div></div>

  const isClosed = closedStatuses.includes(cotizacion.status)

  return (
    <div className="page-stack">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Cotización</p>
          <h2 className="text-2xl text-dark dark:text-white">{cotizacion.quote_number}</h2>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            className="btn-neutral inline-flex items-center gap-2"
            onClick={() => setShowPreview(true)}
          >
            <iconify-icon icon="solar:eye-linear" />
            Vista Previa
          </button>
          <PDFDownloadLink
            document={<CotizacionPDF cotizacion={cotizacion} />}
            fileName={`cotizacion-${cotizacion.quote_number}.pdf`}
          >
            {({ loading }) => (
              <button type="button" className="btn btn-md inline-flex items-center gap-2" disabled={loading}>
                <iconify-icon icon={loading ? 'solar:refresh-linear' : 'solar:file-download-linear'} />
                {loading ? 'Generando...' : 'Generar PDF'}
              </button>
            )}
          </PDFDownloadLink>
          <button type="button" className="btn-neutral inline-flex items-center gap-2" onClick={() => navigate('/cotizaciones')}>
            <iconify-icon icon="solar:alt-arrow-left-linear" />
            Volver
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 flex flex-col gap-6">
          <div className="card">
            <div className="card-body">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-dark dark:text-white">Información</h3>
                <span className={`status-pill ${statusClasses[cotizacion.status] || 'status-cold'}`}>
                  {statusLabels[cotizacion.status]}
                </span>
              </div>

              <div className="detail-grid">
                <DetailRow label="Contacto" value={cotizacion.contact?.name ?? '-'} />
                <DetailRow label="Empresa" value={cotizacion.contact?.company ?? '-'} />
                <DetailRow label="Vendedor" value={cotizacion.seller?.nombre ?? '-'} />
                <DetailRow label="Fecha" value={new Date(cotizacion.created_at).toLocaleDateString('es-CR')} />

                <div>
                  <p className="text-xs text-bodytext dark:text-darklink mb-1">Descuento</p>
                  {editingDiscount ? (
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        className="form-control w-24"
                        value={discountValue}
                        onChange={(e) => setDiscountValue(e.target.value)}
                        min="0"
                        max="100"
                        step="0.01"
                      />
                      <span className="text-bodytext dark:text-darklink">%</span>
                      <button type="button" className="icon-action" onClick={() => updateMutation.mutate({ discount_percent: parseFloat(discountValue) || 0 })} title="Guardar">
                        <iconify-icon icon="solar:check-circle-linear" />
                      </button>
                      <button type="button" className="icon-action" onClick={() => setEditingDiscount(false)} title="Cancelar">
                        <iconify-icon icon="solar:close-circle-linear" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <p className="text-dark dark:text-white">{cotizacion.discount_percent}%</p>
                      {!isClosed && (
                        <button type="button" className="icon-action" onClick={() => { setDiscountValue(String(cotizacion.discount_percent)); setEditingDiscount(true) }} title="Editar">
                          <iconify-icon icon="solar:pen-linear" />
                        </button>
                      )}
                    </div>
                  )}
                </div>

                <div className="col-span-2">
                  <p className="text-xs text-bodytext dark:text-darklink mb-1">Notas</p>
                  {editingNotes ? (
                    <div className="flex flex-col gap-2">
                      <textarea
                        className="form-control"
                        rows="3"
                        value={notesValue}
                        onChange={(e) => setNotesValue(e.target.value)}
                      />
                      <div className="flex gap-2">
                        <button type="button" className="icon-action" onClick={() => updateMutation.mutate({ notes: notesValue || null })} title="Guardar">
                          <iconify-icon icon="solar:check-circle-linear" />
                        </button>
                        <button type="button" className="icon-action" onClick={() => setEditingNotes(false)} title="Cancelar">
                          <iconify-icon icon="solar:close-circle-linear" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-start gap-2">
                      <p className="text-dark dark:text-white text-sm">{cotizacion.notes || 'Sin notas'}</p>
                      {!isClosed && (
                        <button type="button" className="icon-action shrink-0" onClick={() => { setNotesValue(cotizacion.notes ?? ''); setEditingNotes(true) }} title="Editar">
                          <iconify-icon icon="solar:pen-linear" />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-body">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-dark dark:text-white">Servicios</h3>
                {!isClosed && (
                  <button type="button" className="btn btn-sm inline-flex items-center gap-1" onClick={() => setAddingItem(true)}>
                    <iconify-icon icon="solar:add-circle-linear" />
                    Agregar
                  </button>
                )}
              </div>

              {addingItem && (
                <div className="form-grid mb-4 p-4 bg-lightgray dark:bg-darkgray rounded-lg">
                  <label>
                    <span>Servicio</span>
                    <select value={newServiceId} onChange={(e) => handleServiceSelect(e.target.value)}>
                      <option value="">Seleccionar...</option>
                      {servicios
                        .filter((s) => !cotizacion.items.find((i) => i.service_id === s.id))
                        .map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                  </label>
                  <label>
                    <span>Precio</span>
                    <input type="number" className="form-control" value={newPrice} onChange={(e) => setNewPrice(e.target.value)} min="0" step="0.01" />
                  </label>
                  <label>
                    <span>Notas</span>
                    <input type="text" className="form-control" value={newItemNotes} onChange={(e) => setNewItemNotes(e.target.value)} placeholder="Opcional..." />
                  </label>
                  <div className="flex items-end gap-2">
                    <button type="button" className="btn btn-md" onClick={() => addItemMutation.mutate({ service_id: Number(newServiceId), custom_price: parseFloat(newPrice), notes: newItemNotes || undefined })} disabled={!newServiceId || !newPrice || addItemMutation.isPending}>
                      Guardar
                    </button>
                    <button type="button" className="btn-neutral" onClick={() => { setAddingItem(false); setNewServiceId(''); setNewPrice(''); setNewItemNotes('') }}>Cancelar</button>
                  </div>
                </div>
              )}

              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      {['Servicio', 'Categoría', 'Precio', 'Notas', ...(isClosed ? [] : ['Acciones'])].map((h) => <th key={h}>{h}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {cotizacion.items.length === 0 && (
                      <tr><td colSpan={isClosed ? 4 : 5} className="table-message">Sin servicios agregados.</td></tr>
                    )}
                    {cotizacion.items.map((item) => (
                      <tr key={item.id}>
                        <td className="font-semibold text-dark dark:text-white">{item.service?.name ?? '-'}</td>
                        <td><span className="badge-category">{item.service?.category ?? '-'}</span></td>
                        <td>
                          {editingItemId === item.id ? (
                            <input type="number" className="form-control w-28" value={editItemPrice} onChange={(e) => setEditItemPrice(e.target.value)} min="0" step="0.01" />
                          ) : (
                            <span className="font-mono">${item.custom_price.toLocaleString('es-CR', { minimumFractionDigits: 2 })}</span>
                          )}
                        </td>
                        <td>
                          {editingItemId === item.id ? (
                            <input type="text" className="form-control" value={editItemNotes} onChange={(e) => setEditItemNotes(e.target.value)} placeholder="Opcional..." />
                          ) : (
                            <span className="text-bodytext dark:text-darklink">{item.notes || '-'}</span>
                          )}
                        </td>
                        {!isClosed && (
                          <td>
                            <div className="action-row">
                              {editingItemId === item.id ? (
                                <>
                                  <button type="button" className="icon-action" onClick={() => updateItemMutation.mutate({ itemId: item.id, payload: { custom_price: parseFloat(editItemPrice), notes: editItemNotes || null } })} title="Guardar">
                                    <iconify-icon icon="solar:check-circle-linear" />
                                  </button>
                                  <button type="button" className="icon-action" onClick={() => setEditingItemId(null)} title="Cancelar">
                                    <iconify-icon icon="solar:close-circle-linear" />
                                  </button>
                                </>
                              ) : (
                                <>
                                  <button type="button" className="icon-action" onClick={() => startEditItem(item)} title="Editar">
                                    <iconify-icon icon="solar:pen-linear" />
                                  </button>
                                  <button type="button" className="icon-action danger" onClick={() => handleDeleteItem(item.id, item.service?.name)} title="Quitar">
                                    <iconify-icon icon="solar:trash-bin-trash-linear" />
                                  </button>
                                </>
                              )}
                            </div>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-6">
          <div className="card">
            <div className="card-body">
              <h3 className="font-semibold text-dark dark:text-white mb-4">Totales</h3>
              <div className="quote-totals">
                <div className="quote-total-row">
                  <span>Subtotal</span>
                  <span className="font-mono">${cotizacion.subtotal.toLocaleString('es-CR', { minimumFractionDigits: 2 })}</span>
                </div>
                <div className="quote-total-row text-bodytext dark:text-darklink">
                  <span>Descuento ({cotizacion.discount_percent}%)</span>
                  <span className="font-mono">-${cotizacion.discount_amount.toLocaleString('es-CR', { minimumFractionDigits: 2 })}</span>
                </div>
                <div className="quote-total-row text-bodytext dark:text-darklink">
                  <span>Impuesto ({cotizacion.tax_rate}%)</span>
                  <span className="font-mono">${cotizacion.tax_amount.toLocaleString('es-CR', { minimumFractionDigits: 2 })}</span>
                </div>
                <div className="quote-total-row font-bold text-dark dark:text-white border-t border-border dark:border-darkborder pt-3 mt-1">
                  <span>Total</span>
                  <span className="font-mono text-lg">${cotizacion.total.toLocaleString('es-CR', { minimumFractionDigits: 2 })}</span>
                </div>
              </div>
            </div>
          </div>

          {!isClosed && (
            <div className="card">
              <div className="card-body">
                <h3 className="font-semibold text-dark dark:text-white mb-4">Cambiar estado</h3>
                <div className="flex flex-col gap-2">
                  {quoteStatuses.filter((s) => s !== cotizacion.status).map((s) => (
                    <button
                      key={s}
                      type="button"
                      className="btn-neutral w-full text-left"
                      onClick={() => handleStatusChange(s)}
                      disabled={statusMutation.isPending}
                    >
                      <span className={`status-pill ${statusClasses[s] || 'status-cold'} mr-2`}>{statusLabels[s]}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {showPreview && (
        <div className="pdf-preview-overlay" onClick={() => setShowPreview(false)}>
          <div className="pdf-preview-modal" onClick={(e) => e.stopPropagation()}>
            <div className="pdf-preview-header">
              <span className="font-semibold text-dark dark:text-white">Vista Previa — {cotizacion.quote_number}</span>
              <div className="flex items-center gap-2">
                <PDFDownloadLink
                  document={<CotizacionPDF cotizacion={cotizacion} />}
                  fileName={`cotizacion-${cotizacion.quote_number}.pdf`}
                >
                  {({ loading }) => (
                    <button type="button" className="btn btn-sm inline-flex items-center gap-2" disabled={loading}>
                      <iconify-icon icon="solar:file-download-linear" />
                      {loading ? 'Generando...' : 'Descargar PDF'}
                    </button>
                  )}
                </PDFDownloadLink>
                <button type="button" className="icon-action" onClick={() => setShowPreview(false)} title="Cerrar">
                  <iconify-icon icon="solar:close-circle-linear" />
                </button>
              </div>
            </div>
            <PDFViewer width="100%" height="100%" showToolbar={false} style={{ border: 'none' }}>
              <CotizacionPDF cotizacion={cotizacion} />
            </PDFViewer>
          </div>
        </div>
      )}
    </div>
  )
}

function DetailRow({ label, value }) {
  return (
    <div>
      <p className="text-xs text-bodytext dark:text-darklink mb-1">{label}</p>
      <p className="text-dark dark:text-white">{value}</p>
    </div>
  )
}
