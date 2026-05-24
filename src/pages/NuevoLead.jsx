import { useEffect, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useParams } from 'react-router-dom'
import Swal from 'sweetalert2'
import { createLead, getLead, updateLead } from '../api/leads'

const estados = ['cold', 'warm', 'hot', 'appointment']
const fuentes = ['WhatsApp', 'Formulario', 'Referido', 'LinkedIn', 'Otro']
const initialForm = { nombre: '', empresa: '', correo: '', telefono: '', estado: 'cold', fuente: 'WhatsApp', notas: '' }

export default function NuevoLead() {
  const navigate = useNavigate()
  const { id } = useParams()
  const queryClient = useQueryClient()
  const isEdit = Boolean(id)
  const [form, setForm] = useState(initialForm)

  const { data: leadData } = useQuery({
    queryKey: ['lead', id],
    queryFn: () => getLead(id),
    enabled: isEdit,
  })

  useEffect(() => {
    if (leadData) {
      setForm({
        nombre: leadData.nombre ?? '',
        empresa: leadData.empresa ?? '',
        correo: leadData.correo ?? '',
        telefono: leadData.telefono ?? '',
        estado: leadData.estado ?? 'cold',
        fuente: leadData.fuente ?? 'WhatsApp',
        notas: leadData.notas ?? '',
      })
    }
  }, [leadData])

  const mutation = useMutation({
    mutationFn: isEdit ? (payload) => updateLead(id, payload) : createLead,
    onSuccess: async () => {
      queryClient.invalidateQueries({ queryKey: ['leads'] })
      await Swal.fire({
        icon: 'success',
        title: isEdit ? 'Lead actualizado' : 'Lead creado',
        timer: 1200,
        showConfirmButton: false,
      })
      navigate('/leads')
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
    setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }))
  }

  function handleSubmit(event) {
    event.preventDefault()
    mutation.mutate(form)
  }

  return (
    <div className="page-stack max-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">{isEdit ? 'Editar' : 'Crear'}</p>
          <h2 className="text-2xl text-dark dark:text-white">{isEdit ? 'Editar Lead' : 'Nuevo Lead'}</h2>
        </div>
      </div>

      <div className="card">
        <div className="card-body">
          <form onSubmit={handleSubmit} className="form-stack">
            <div className="form-grid">
              <Field name="nombre" label="Nombre *" value={form.nombre} onChange={handleChange} required placeholder="Juan Perez" />
              <Field name="empresa" label="Empresa" value={form.empresa} onChange={handleChange} placeholder="Empresa S.A." />
              <Field name="correo" label="Correo" value={form.correo} onChange={handleChange} type="email" placeholder="juan@empresa.com" />
              <Field name="telefono" label="Telefono" value={form.telefono} onChange={handleChange} type="tel" placeholder="+(506) 8877-3323" />
              <label>
                <span>Estado</span>
                <select name="estado" value={form.estado} onChange={handleChange}>
                  {estados.map((estado) => <option key={estado} value={estado}>{estado}</option>)}
                </select>
              </label>
              <label>
                <span>Fuente</span>
                <select name="fuente" value={form.fuente} onChange={handleChange}>
                  {fuentes.map((fuente) => <option key={fuente} value={fuente}>{fuente}</option>)}
                </select>
              </label>
            </div>
            <label>
              <span>Notas</span>
              <textarea name="notas" value={form.notas} onChange={handleChange} className="form-control" rows="4" placeholder="Notas del agente sobre este lead..." />
            </label>
            <div className="button-row">
              <button type="submit" className="btn btn-md" disabled={mutation.isPending}>
                {mutation.isPending ? 'Guardando...' : isEdit ? 'Actualizar Lead' : 'Crear Lead'}
              </button>
              <button type="button" className="btn-neutral" onClick={() => navigate('/leads')}>Cancelar</button>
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
