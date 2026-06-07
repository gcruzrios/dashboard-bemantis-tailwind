import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import Swal from 'sweetalert2'
import { createQuote } from '../api/quotes'
import { getContacts } from '../api/contacts'
import { getServices } from '../api/services'

export default function NuevaCotizacion() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const [contactId, setContactId] = useState('')
  const [discountPercent, setDiscountPercent] = useState('0')
  const [notes, setNotes] = useState('')
  const [items, setItems] = useState([])
  const [itemServiceId, setItemServiceId] = useState('')
  const [itemPrice, setItemPrice] = useState('')
  const [itemNotes, setItemNotes] = useState('')

  const { data: contactos = [] } = useQuery({
    queryKey: ['contactos'],
    queryFn: () => getContacts(),
  })

  const { data: servicios = [] } = useQuery({
    queryKey: ['servicios', '', true],
    queryFn: () => getServices({ is_active: true }),
  })

  const mutation = useMutation({
    mutationFn: createQuote,
    onSuccess: async (data) => {
      queryClient.invalidateQueries({ queryKey: ['cotizaciones'] })
      await Swal.fire({
        icon: 'success',
        title: 'Cotización creada',
        text: `Número: ${data.quote_number}`,
        timer: 1800,
        showConfirmButton: false,
      })
      navigate(`/cotizaciones/${data.id}`)
    },
    onError: (error) => {
      Swal.fire({
        icon: 'error',
        title: 'Error al crear cotización',
        text: error.response?.data?.detail ?? 'Intenta nuevamente.',
        confirmButtonColor: 'var(--primary)',
      })
    },
  })

  function addItem() {
    if (!itemServiceId || !itemPrice) return
    const servicio = servicios.find((s) => s.id === Number(itemServiceId))
    if (!servicio) return
    if (items.find((i) => i.service_id === Number(itemServiceId))) {
      Swal.fire({ icon: 'warning', title: 'Servicio duplicado', text: 'Este servicio ya fue agregado.', timer: 1500, showConfirmButton: false })
      return
    }
    setItems((prev) => [
      ...prev,
      { service_id: Number(itemServiceId), service_name: servicio.name, custom_price: parseFloat(itemPrice), notes: itemNotes },
    ])
    setItemServiceId('')
    setItemPrice('')
    setItemNotes('')
  }

  function removeItem(serviceId) {
    setItems((prev) => prev.filter((i) => i.service_id !== serviceId))
  }

  function handleServiceSelect(id) {
    setItemServiceId(id)
    const servicio = servicios.find((s) => s.id === Number(id))
    if (servicio) setItemPrice(String(servicio.base_price))
  }

  const subtotal = items.reduce((acc, i) => acc + i.custom_price, 0)
  const discount = (subtotal * parseFloat(discountPercent || 0)) / 100

  function handleSubmit(event) {
    event.preventDefault()
    if (!contactId) {
      Swal.fire({ icon: 'warning', title: 'Selecciona un contacto', timer: 1500, showConfirmButton: false })
      return
    }
    mutation.mutate({
      contact_id: Number(contactId),
      discount_percent: parseFloat(discountPercent) || 0,
      notes: notes || undefined,
      items: items.map(({ service_id, custom_price, notes: n }) => ({ service_id, custom_price, notes: n || undefined })),
    })
  }

  return (
    <div className="page-stack max-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Crear</p>
          <h2 className="text-2xl text-dark dark:text-white">Nueva Cotización</h2>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="form-stack">
        <div className="card">
          <div className="card-body">
            <h3 className="font-semibold text-dark dark:text-white mb-4">Datos generales</h3>
            <div className="form-grid">
              <label>
                <span>Contacto *</span>
                <select value={contactId} onChange={(e) => setContactId(e.target.value)} required>
                  <option value="">Seleccionar contacto...</option>
                  {contactos.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}{c.company ? ` — ${c.company}` : ''}</option>
                  ))}
                </select>
              </label>
              <label>
                <span>Descuento (%)</span>
                <input
                  type="number"
                  className="form-control"
                  value={discountPercent}
                  onChange={(e) => setDiscountPercent(e.target.value)}
                  min="0"
                  max="100"
                  step="0.01"
                  placeholder="0"
                />
              </label>
            </div>
            <label className="mt-4">
              <span>Notas</span>
              <textarea
                className="form-control"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows="3"
                placeholder="Observaciones, condiciones, etc."
              />
            </label>
          </div>
        </div>

        <div className="card">
          <div className="card-body">
            <h3 className="font-semibold text-dark dark:text-white mb-4">Servicios</h3>

            <div className="form-grid mb-3">
              <label>
                <span>Servicio</span>
                <select value={itemServiceId} onChange={(e) => handleServiceSelect(e.target.value)}>
                  <option value="">Seleccionar servicio...</option>
                  {servicios.map((s) => (
                    <option key={s.id} value={s.id}>{s.name} ({s.category})</option>
                  ))}
                </select>
              </label>
              <label>
                <span>Precio personalizado</span>
                <input
                  type="number"
                  className="form-control"
                  value={itemPrice}
                  onChange={(e) => setItemPrice(e.target.value)}
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                />
              </label>
              <label>
                <span>Notas del ítem</span>
                <input
                  type="text"
                  className="form-control"
                  value={itemNotes}
                  onChange={(e) => setItemNotes(e.target.value)}
                  placeholder="Opcional..."
                />
              </label>
              <div className="flex items-end">
                <button
                  type="button"
                  className="btn btn-md inline-flex items-center gap-2"
                  onClick={addItem}
                  disabled={!itemServiceId || !itemPrice}
                >
                  <iconify-icon icon="solar:add-circle-linear" />
                  Agregar
                </button>
              </div>
            </div>

            {items.length > 0 && (
              <div className="table-wrap mt-4">
                <table className="data-table">
                  <thead>
                    <tr>
                      {['Servicio', 'Precio', 'Notas', ''].map((h) => <th key={h}>{h}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item) => (
                      <tr key={item.service_id}>
                        <td className="font-semibold text-dark dark:text-white">{item.service_name}</td>
                        <td className="font-mono">${item.custom_price.toLocaleString('es-CR', { minimumFractionDigits: 2 })}</td>
                        <td className="text-bodytext dark:text-darklink">{item.notes || '-'}</td>
                        <td>
                          <button type="button" className="icon-action danger" onClick={() => removeItem(item.service_id)} title="Quitar">
                            <iconify-icon icon="solar:trash-bin-trash-linear" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {items.length === 0 && (
              <div className="notice-card">Agrega al menos un servicio para crear la cotización.</div>
            )}

            <div className="quote-totals mt-4">
              <div className="quote-total-row">
                <span>Subtotal</span>
                <span className="font-mono">${subtotal.toLocaleString('es-CR', { minimumFractionDigits: 2 })}</span>
              </div>
              {parseFloat(discountPercent) > 0 && (
                <div className="quote-total-row text-bodytext dark:text-darklink">
                  <span>Descuento ({discountPercent}%)</span>
                  <span className="font-mono">-${discount.toLocaleString('es-CR', { minimumFractionDigits: 2 })}</span>
                </div>
              )}
              <div className="quote-total-row font-semibold text-dark dark:text-white border-t border-border dark:border-darkborder pt-2 mt-2">
                <span>Total estimado</span>
                <span className="font-mono">${(subtotal - discount).toLocaleString('es-CR', { minimumFractionDigits: 2 })}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="button-row">
          <button type="submit" className="btn btn-md" disabled={mutation.isPending || items.length === 0}>
            {mutation.isPending ? 'Creando...' : 'Crear Cotización'}
          </button>
          <button type="button" className="btn-neutral" onClick={() => navigate('/cotizaciones')}>Cancelar</button>
        </div>
      </form>
    </div>
  )
}
