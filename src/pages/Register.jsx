import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import Swal from 'sweetalert2'
import { register } from '../api/auth'
import ThemeToggle from '../components/ThemeToggle.jsx'

const initialForm = { nombre: '', correo: '', password: '', confirmPassword: '', empresa: '', telefono: '' }

export default function Register() {
  const navigate = useNavigate()
  const [form, setForm] = useState(initialForm)
  const [loading, setLoading] = useState(false)

  if (localStorage.getItem('token')) return <Navigate to="/dashboard" replace />

  function handleChange(event) {
    setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (form.password !== form.confirmPassword) {
      Swal.fire({
        icon: 'warning',
        title: 'Passwords no coinciden',
        text: 'Confirma el password antes de crear la cuenta.',
        confirmButtonColor: 'var(--primary)',
      })
      return
    }

    setLoading(true)
    try {
      const { confirmPassword, ...payload } = form
      await register(payload)
      await Swal.fire({
        icon: 'success',
        title: 'Cuenta creada',
        text: 'Ahora puedes iniciar sesion.',
        confirmButtonColor: 'var(--primary)',
      })
      navigate('/login', { replace: true })
    } catch (error) {
      Swal.fire({
        icon: 'error',
        title: 'No se pudo registrar',
        text: error.response?.data?.detail ?? 'Revisa los datos e intenta nuevamente.',
        confirmButtonColor: 'var(--primary)',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-shell h-screen w-full bg-lightprimary dark:bg-dark">
      <div className="auth-theme-toggle">
        <ThemeToggle />
      </div>
      <div className="h-full w-full flex justify-center items-center register-auth-frame">
        <div className="flex justify-center w-full">
          <div className="xl:w-1/2 lg:w-3/5 md:w-4/5 w-full">
            <div className="register-card-width px-3 mx-auto">
              <div className="card">
                <div className="card-body">
                  <div className="mx-auto text-center mb-12">
                    <div className="flex justify-center">
                      <img src="/html/assets/images/logos/dark-logo.svg" className="dark:hidden block" alt="Bemantis" />
                      <img src="/html/assets/images/logos/light-logo.svg" className="dark:block hidden" alt="Bemantis" />
                    </div>
                  </div>
                  <form onSubmit={handleSubmit}>
                    <div className="flex flex-col gap-4 mt-4">
                      <div className="grid grid-cols-2 gap-4 auth-grid">
                        <div>
                          <label className="text-dark dark:text-darklink font-semibold mb-2 block">Nombre</label>
                          <input name="nombre" value={form.nombre} onChange={handleChange} type="text" className="form-control py-2" required />
                        </div>
                        <div>
                          <label className="text-dark dark:text-darklink font-semibold mb-2 block">Correo</label>
                          <input name="correo" value={form.correo} onChange={handleChange} type="email" className="form-control py-2" required />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4 auth-grid">
                        <div>
                          <label className="text-dark dark:text-darklink font-semibold mb-2 block">Password</label>
                          <input name="password" value={form.password} onChange={handleChange} type="password" className="form-control py-2" required />
                        </div>
                        <div>
                          <label className="text-dark dark:text-darklink font-semibold mb-2 block">Confirmar Password</label>
                          <input name="confirmPassword" value={form.confirmPassword} onChange={handleChange} type="password" className="form-control py-2" required />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4 auth-grid">
                        <div>
                          <label className="text-dark dark:text-darklink font-semibold mb-2 block">Empresa</label>
                          <input name="empresa" value={form.empresa} onChange={handleChange} type="text" className="form-control py-2" />
                        </div>
                        <div>
                          <label className="text-dark dark:text-darklink font-semibold mb-2 block">Telefono</label>
                          <input name="telefono" value={form.telefono} onChange={handleChange} type="tel" className="form-control py-2" />
                        </div>
                      </div>
                      <button className="btn btn-md py-3 mt-3 cursor-pointer" disabled={loading}>
                        {loading ? 'Registrando...' : 'Registrarse'}
                      </button>
                      <div className="mt-2.5 text-center">
                        <span className="text-base font-medium">
                          Ya tienes cuenta?
                          <Link to="/login" className="text-primary font-medium text-sm ms-2">Ingresar</Link>
                        </span>
                      </div>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
