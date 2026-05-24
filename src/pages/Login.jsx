import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import Swal from 'sweetalert2'
import { login } from '../api/auth'
import ThemeToggle from '../components/ThemeToggle.jsx'

function alertError(error, fallback) {
  return Swal.fire({
    icon: 'error',
    title: 'No se pudo continuar',
    text: error.response?.data?.detail ?? fallback,
    confirmButtonColor: 'var(--primary)',
  })
}

export default function Login() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ correo: '', password: '' })
  const [loading, setLoading] = useState(false)

  if (localStorage.getItem('token')) return <Navigate to="/dashboard" replace />

  function handleChange(event) {
    setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setLoading(true)
    try {
      await login(form.correo, form.password)
      await Swal.fire({
        icon: 'success',
        title: 'Bienvenido',
        text: 'Sesion iniciada correctamente.',
        timer: 1200,
        showConfirmButton: false,
      })
      navigate('/dashboard', { replace: true })
    } catch (error) {
      alertError(error, 'Error al iniciar sesion')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-shell h-screen w-full bg-lightprimary dark:bg-dark">
      <div className="auth-theme-toggle">
        <ThemeToggle />
      </div>
      <div className="h-full w-full flex justify-center items-center">
        <div className="flex justify-center w-full">
          <div className="xl:w-2/6 sm:w-3/5 w-full">
            <div className="max-w-[460px] px-3 mx-auto">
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
                      <div>
                        <label className="text-dark dark:text-darklink font-semibold mb-2 block">Correo</label>
                        <input name="correo" type="email" value={form.correo} onChange={handleChange} className="form-control py-2" placeholder="usuario@empresa.com" required />
                      </div>
                      <div>
                        <label className="text-dark dark:text-darklink font-semibold mb-2 block">Password</label>
                        <input name="password" type="password" value={form.password} onChange={handleChange} className="form-control py-2" placeholder="********" required />
                      </div>
                      <div className="flex justify-between my-2">
                        <label className="cursor-pointer label flex items-center">
                          <input type="checkbox" className="border-bordergray w-4 h-4 rounded-md text-primary dark:border-darkborder bg-transparent" defaultChecked />
                          <span className="label-text ms-2">Recordar dispositivo</span>
                        </label>
                        <Link to="/register" className="text-primary font-semibold">Crear cuenta</Link>
                      </div>
                      <button className="btn btn-md py-3 cursor-pointer" disabled={loading}>
                        {loading ? 'Ingresando...' : 'Ingresar'}
                      </button>
                      <div className="mt-2.5 text-center">
                        <span className="text-base font-medium">
                          Nuevo en Bemantis?
                          <Link to="/register" className="text-primary font-medium text-sm ms-2">Registrarse</Link>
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
