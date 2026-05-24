import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useParams } from 'react-router-dom'
import Swal from 'sweetalert2'
import { getLead } from '../api/leads'
import { createInteraccion, deleteInteraccion, getInteracciones } from '../api/interacciones'

const tipoClasses = {
  'nueva-conversacion': 'status-appointment',
  seguimiento: 'status-cold',
  cierre: 'status-hot',
}

export default function Conversaciones() {
  const { id } = useParams()
  const queryClient = useQueryClient()
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ tipo: 'seguimiento', contenido: '', agente: '' })

  const { data: lead } = useQuery({
    queryKey: ['lead', id],
    queryFn: () => getLead(id),
  })

  const { data: interacciones = [], isLoading, isError } = useQuery({
    queryKey: ['interacciones', id],
    queryFn: () => getInteracciones(id),
    refetchInterval: 15000,
  })

  const createMutation = useMutation({
    mutationFn: createInteraccion,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['interacciones', id] })
      setForm({ tipo: 'seguimiento', contenido: '', agente: '' })
      setShowForm(false)
      Swal.fire({ icon: 'success', title: 'Interaccion guardada', timer: 1200, showConfirmButton: false })
    },
  })

  const deleteMutation = useMutation({
    mutationFn: deleteInteraccion,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['interacciones', id] }),
  })

  function handleSubmit(event) {
    event.preventDefault()
    createMutation.mutate({ ...form, lead_id: Number(id) })
  }

  function handleChange(event) {
    setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }))
  }

  async function handleDelete(interaccionId) {
    const result = await Swal.fire({
      icon: 'warning',
      title: 'Eliminar interaccion',
      showCancelButton: true,
      confirmButtonText: 'Eliminar',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: 'var(--error-emphasis)',
    })
    if (result.isConfirmed) deleteMutation.mutate(interaccionId)
  }

  return (
    <div className="page-stack">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Historial</p>
          <h2 className="text-2xl text-dark dark:text-white">Conversaciones - {lead?.nombre ?? 'Lead'}</h2>
          <p className="muted-line">{lead?.telefono || '-'} · {lead?.empresa || '-'} · Estado: {lead?.estado || '-'}</p>
        </div>
        <button type="button" className="btn btn-md inline-flex items-center gap-2" onClick={() => setShowForm((value) => !value)}>
          <iconify-icon icon={showForm ? 'solar:close-circle-linear' : 'solar:add-circle-linear'} />
          {showForm ? 'Cancelar' : 'Nueva Interaccion'}
        </button>
      </div>

      {showForm && (
        <div className="card">
          <div className="card-body">
            <form onSubmit={handleSubmit} className="form-stack">
              <div className="form-grid">
                <label>
                  <span>Tipo</span>
                  <select name="tipo" value={form.tipo} onChange={handleChange}>
                    <option value="nueva-conversacion">Nueva conversacion</option>
                    <option value="seguimiento">Seguimiento</option>
                    <option value="cierre">Cierre</option>
                  </select>
                </label>
                <label>
                  <span>Agente</span>
                  <input name="agente" value={form.agente} onChange={handleChange} className="form-control" placeholder="Tu nombre o IA" required />
                </label>
              </div>
              <label>
                <span>Contenido</span>
                <textarea name="contenido" value={form.contenido} onChange={handleChange} className="form-control" rows="4" placeholder="Escribe la nota o mensaje..." required />
              </label>
              <button type="submit" className="btn btn-md" disabled={createMutation.isPending}>
                {createMutation.isPending ? 'Guardando...' : 'Guardar Interaccion'}
              </button>
            </form>
          </div>
        </div>
      )}

      <div className="card">
        <div className="card-body">
          <div className="section-heading">
            <h3 className="text-xl text-dark dark:text-white">Mensajes</h3>
            <Link to="/leads" className="text-primary font-semibold">Volver a leads</Link>
          </div>
          {isError && <div className="notice-card">No se pudieron cargar las conversaciones.</div>}
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  {['ID', 'Emisor', 'Tipo', 'Contenido', 'Fecha', ''].map((heading) => <th key={heading}>{heading}</th>)}
                </tr>
              </thead>
              <tbody>
                {isLoading && <TableMessage colSpan={6} text="Cargando conversaciones..." />}
                {!isLoading && interacciones.length === 0 && <TableMessage colSpan={6} text="Todavia no hay interacciones." />}
                {interacciones.map((interaccion) => (
                  <tr key={interaccion.id}>
                    <td>{id}-{String(interaccion.id).padStart(6, '0')}</td>
                    <td className="font-semibold">{interaccion.agente === 'IA' ? 'Agente IA' : interaccion.agente}</td>
                    <td><span className={`status-pill ${tipoClasses[interaccion.tipo] || ''}`}>{interaccion.tipo}</span></td>
                    <td className="content-cell">{interaccion.contenido}</td>
                    <td>{interaccion.fecha ? new Date(interaccion.fecha).toLocaleString('es-CR') : '-'}</td>
                    <td>
                      <button type="button" className="icon-action danger" onClick={() => handleDelete(interaccion.id)} title="Eliminar">
                        <iconify-icon icon="solar:trash-bin-trash-linear" />
                      </button>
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
