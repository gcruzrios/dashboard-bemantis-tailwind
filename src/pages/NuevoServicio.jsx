import { useEffect, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useParams } from 'react-router-dom'
import Swal from 'sweetalert2'
import { createService, getService, updateService } from '../api/services'

const initialForm = { name: '', description: '', category: '', base_price: '', is_active: true }

export default function NuevoServicio() {
  const navigate = useNavigate()
  const { id } = useParams()
  const queryClient = useQueryClient()
  const isEdit = Boolean(id)
  const [form, setForm] = useState(initialForm)

  const { data: servicioData } = useQuery({
    queryKey: ['servicio', id],
    queryFn: () => getService(id),
    enabled: isEdit,
  })

  useEffect(() => {
    if (servicioData) {
      setForm({
        name: servicioData.name ?? '',
        description: servicioData.description ?? '',
        category: servicioData.category ?? '',
        base_price: servicioData.base_price ?? '',
        is_active: servicioData.is_active ?? true,
      })
    }
  }, [servicioData])

  const mutation = useMutation({
    mutationFn: isEdit ? (payload) => updateService(id, payload) : createService,
    onSuccess: async () => {
      queryClient.invalidateQueries({ queryKey: ['servicios'] })
      await Swal.fire({
        icon: 'success',
        title: isEdit ? 'Servicio actualizado' : 'Servicio creado',
        timer: 1200,
        showConfirmButton: false,
      })
      navigate('/servicios')
    },
    onError: (error) => {
      Swal.fire({
        icon: 'error',
        title: 'Error al guardar',
        text: error.response?.data?.detail ?? 'Intenta nuevamente.',
        confirmButtonColor: 'var(--primary)',
      })
    },
  })

  function handleChange(event) {
    const { name, value, type, checked } = event.target
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }))
  }

  function handleSubmit(event) {
    event.preventDefault()
    mutation.mutate({ ...form, base_price: parseFloat(form.base_price) || 0 })
  }

  return (
    <div className="page-stack max-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">{isEdit ? 'Editar' : 'Crear'}</p>
          <h2 className="text-2xl text-dark dark:text-white">{isEdit ? 'Editar Servicio' : 'Nuevo Servicio'}</h2>
        </div>
      </div>

      <div className="card">
        <div className="card-body">
          <form onSubmit={handleSubmit} className="form-stack">
            <div className="form-grid">
              <Field name="name" label="Nombre *" value={form.name} onChange={handleChange} required placeholder="Ej: Consultoría inicial" />
              <Field name="category" label="Categoría *" value={form.category} onChange={handleChange} required placeholder="Ej: Consultoría" />
              <Field name="base_price" label="Precio base *" value={form.base_price} onChange={handleChange} type="number" required placeholder="0.00" />
              <label className="flex items-center gap-3 pt-5">
                <input
                  type="checkbox"
                  name="is_active"
                  checked={form.is_active}
                  onChange={handleChange}
                  className="w-4 h-4 accent-primary"
                />
                <span className="text-dark dark:text-white font-medium">Servicio activo</span>
              </label>
            </div>
            <label>
              <span>Descripción</span>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                className="form-control"
                rows="3"
                placeholder="Descripción del servicio..."
              />
            </label>
            <div className="button-row">
              <button type="submit" className="btn btn-md" disabled={mutation.isPending}>
                {mutation.isPending ? 'Guardando...' : isEdit ? 'Actualizar Servicio' : 'Crear Servicio'}
              </button>
              <button type="button" className="btn-neutral" onClick={() => navigate('/servicios')}>Cancelar</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

function Field({ label, name, value, onChange, type = 'text', placeholder, required = false }) {
  return (
    <label>
      <span>{label}</span>
      <input name={name} value={value} onChange={onChange} type={type} className="form-control" placeholder={placeholder} required={required} />
    </label>
  )
}
