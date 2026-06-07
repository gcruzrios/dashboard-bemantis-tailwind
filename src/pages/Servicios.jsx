import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import Swal from 'sweetalert2'
import { deactivateService, getServices } from '../api/services'
import { useState } from 'react'

const activoOpciones = [
  { value: '', label: 'Todos' },
  { value: 'true', label: 'Activo' },
  { value: 'false', label: 'Inactivo' },
]

export default function Servicios() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [categoria, setCategoria] = useState('')
  const [activo, setActivo] = useState('')

  const { data: servicios = [], isLoading, isError } = useQuery({
    queryKey: ['servicios', categoria, activo],
    queryFn: () => getServices({
      category: categoria || undefined,
      is_active: activo === '' ? undefined : activo === 'true',
    }),
  })

  const mutation = useMutation({
    mutationFn: deactivateService,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['servicios'] }),
  })

  async function confirmDeactivate(id, nombre) {
    const result = await Swal.fire({
      icon: 'warning',
      title: 'Desactivar servicio',
      text: `¿Desactivar "${nombre}"?`,
      showCancelButton: true,
      confirmButtonText: 'Desactivar',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: 'var(--error-emphasis)',
    })
    if (result.isConfirmed) {
      await mutation.mutateAsync(id)
      Swal.fire({ icon: 'success', title: 'Servicio desactivado', timer: 1200, showConfirmButton: false })
    }
  }

  const categorias = [...new Set(servicios.map((s) => s.category).filter(Boolean))]

  return (
    <div className="page-stack">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Catálogo</p>
          <h2 className="text-2xl text-dark dark:text-white">Servicios ({servicios.length})</h2>
        </div>
        <button type="button" onClick={() => navigate('/servicios/nuevo')} className="btn btn-md inline-flex items-center gap-2">
          <iconify-icon icon="solar:add-circle-linear" />
          Nuevo Servicio
        </button>
      </div>

      <div className="card">
        <div className="card-body">
          <div className="filters-row">
            <label>
              <span>Categoría</span>
              <select value={categoria} onChange={(e) => setCategoria(e.target.value)}>
                <option value="">Todas</option>
                {categorias.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </label>
            <label>
              <span>Estado</span>
              <select value={activo} onChange={(e) => setActivo(e.target.value)}>
                {activoOpciones.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </label>
          </div>

          {isError && <div className="notice-card">No se pudieron cargar los servicios.</div>}

          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  {['ID', 'Nombre', 'Categoría', 'Precio base', 'Estado', 'Acciones'].map((h) => <th key={h}>{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {isLoading && <TableMessage colSpan={6} text="Cargando servicios..." />}
                {!isLoading && servicios.length === 0 && <TableMessage colSpan={6} text="No hay servicios con esos filtros." />}
                {servicios.map((s) => (
                  <tr key={s.id}>
                    <td>#{String(s.id).padStart(4, '0')}</td>
                    <td className="font-semibold text-dark dark:text-white">{s.name}</td>
                    <td>
                      <span className="badge-category">{s.category}</span>
                    </td>
                    <td className="font-mono">${s.base_price.toLocaleString('es-CR', { minimumFractionDigits: 2 })}</td>
                    <td>
                      <span className={`status-pill ${s.is_active ? 'status-hot' : 'status-cold'}`}>
                        {s.is_active ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>
                    <td>
                      <div className="action-row">
                        <button type="button" className="icon-action" onClick={() => navigate(`/servicios/${s.id}/editar`)} title="Editar">
                          <iconify-icon icon="solar:pen-linear" />
                        </button>
                        {s.is_active && (
                          <button type="button" className="icon-action danger" onClick={() => confirmDeactivate(s.id, s.name)} title="Desactivar">
                            <iconify-icon icon="solar:close-circle-linear" />
                          </button>
                        )}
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
