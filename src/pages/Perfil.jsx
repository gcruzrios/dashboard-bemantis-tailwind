import { useEffect, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import Swal from 'sweetalert2'
import { getMe, updateMe } from '../api/auth'

export default function Perfil() {
  const queryClient = useQueryClient()
  const [form, setForm] = useState({ nombre: '', telefono: '', empresa: '', password_new: '' })
  const { data: usuario } = useQuery({ queryKey: ['me'], queryFn: getMe })

  useEffect(() => {
    if (usuario) {
      setForm({
        nombre: usuario.nombre ?? '',
        telefono: usuario.telefono ?? '',
        empresa: usuario.empresa ?? '',
        password_new: '',
      })
    }
  }, [usuario])

  const mutation = useMutation({
    mutationFn: updateMe,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['me'] })
      Swal.fire({ icon: 'success', title: 'Perfil actualizado', timer: 1200, showConfirmButton: false })
    },
    onError: (error) => {
      Swal.fire({
        icon: 'error',
        title: 'Error al actualizar',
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
    const payload = { nombre: form.nombre, telefono: form.telefono, empresa: form.empresa }
    if (form.password_new) payload.password_new = form.password_new
    mutation.mutate(payload)
  }

  return (
    <div className="page-stack max-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Cuenta</p>
          <h2 className="text-2xl text-dark dark:text-white">Mi Perfil</h2>
        </div>
      </div>

      <div className="card">
        <div className="card-body">
          <form onSubmit={handleSubmit} className="form-stack">
            <Field label="Nombre" name="nombre" value={form.nombre} onChange={handleChange} placeholder="Tu nombre completo" />
            <Field label="Empresa" name="empresa" value={form.empresa} onChange={handleChange} placeholder="Tu empresa" />
            <Field label="Telefono" name="telefono" value={form.telefono} onChange={handleChange} type="tel" placeholder="+(506) ..." />
            <Field label="Nueva Password" name="password_new" value={form.password_new} onChange={handleChange} type="password" placeholder="Dejar en blanco para no cambiar" />
            <button type="submit" className="btn btn-md w-full" disabled={mutation.isPending}>
              {mutation.isPending ? 'Guardando...' : 'Guardar Cambios'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

function Field({ label, name, value, onChange, type = 'text', placeholder }) {
  return (
    <label>
      <span>{label}</span>
      <input name={name} type={type} value={value} onChange={onChange} className="form-control" placeholder={placeholder} />
    </label>
  )
}
