import { useQuery } from '@tanstack/react-query'
import { NavLink, useNavigate } from 'react-router-dom'
import { getMe, logout } from '../api/auth'
import ThemeToggle from './ThemeToggle.jsx'

const navSections = [
  {
    caption: 'Principal',
    items: [
      { path: '/dashboard', label: 'Dashboard', icon: 'solar:widget-linear' },
    ],
  },
  {
    caption: 'CRM',
    items: [
      { path: '/leads', label: 'Leads', icon: 'solar:users-group-rounded-linear' },
      { path: '/contactos', label: 'Contactos', icon: 'solar:user-id-linear' },
    ],
  },
  {
    caption: 'Ventas',
    items: [
      { path: '/cotizaciones', label: 'Cotizaciones', icon: 'solar:document-text-linear' },
    ],
  },
  {
    caption: 'Catálogo',
    items: [
      { path: '/servicios', label: 'Servicios', icon: 'solar:bag-linear' },
    ],
  },
  {
    caption: 'Cuenta',
    items: [
      { path: '/perfil', label: 'Mi Perfil', icon: 'solar:user-linear' },
    ],
  },
]

export default function Sidebar({ open, onClose }) {
  const navigate = useNavigate()
  const { data: usuario } = useQuery({
    queryKey: ['me'],
    queryFn: getMe,
    staleTime: 1000 * 60 * 5,
  })

  function handleLogout() {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <>
      <div className={`mobile-sidebar-backdrop ${open ? 'is-open' : ''}`} onClick={onClose} />
      <aside id="application-sidebar-brand" className={`app-sidebar border-r border-border dark:border-darkborder bg-white dark:bg-dark ${open ? 'is-open' : ''}`}>
        <div className="py-5 px-5 flex justify-between">
          <NavLink to="/dashboard" className="text-nowrap logo-img" onClick={onClose}>
            <img src="/html/assets/images/logos/dark-logo.svg" className="dark:hidden block" alt="Bemantis" />
            <img src="/html/assets/images/logos/light-logo.svg" className="dark:block hidden" alt="Bemantis" />
          </NavLink>
        </div>

        <div className="px-6 mt-4">
          <div className="user-panel bg-lightprimary dark:bg-darkgray">
            <img src="/html/assets/images/profile/user-1.jpg" alt="" />
            <div>
              <p className="font-semibold text-dark dark:text-white">{usuario?.nombre ?? 'Bemantis User'}</p>
              <p className="text-xs text-bodytext dark:text-darklink">{usuario?.empresa ?? 'Gestión comercial IA'}</p>
            </div>
          </div>
        </div>

        <div className="scroll-sidebar">
          <div className="px-6 mt-8 mini-layout">
            <nav className="w-full flex flex-col">
              <ul id="sidebarnav">
                {navSections.map((section) => (
                  <div key={section.caption}>
                    <div className="caption">
                      <iconify-icon icon="solar:menu-dots-bold" className="nav-small-cap-icon" />
                      <span className="hide-menu">{section.caption}</span>
                    </div>
                    {section.items.map((item) => (
                      <li className="sidebar-item" key={item.path}>
                        <NavLink
                          to={item.path}
                          onClick={onClose}
                          className={({ isActive }) => `sidebar-link dark-sidebar-link ${isActive ? 'active activemenu dark:text-white' : ''}`}
                        >
                          <iconify-icon icon={item.icon} className="shrink-0 text-xl" />
                          <span className="hide-menu shrink-0">{item.label}</span>
                        </NavLink>
                      </li>
                    ))}
                  </div>
                ))}
              </ul>
            </nav>
          </div>
        </div>

        <div className="sidebar-footer px-6">
          <ThemeToggle />
          <button type="button" className="btn-outline-primary w-full mt-3 flex items-center justify-center gap-2" onClick={handleLogout}>
            <iconify-icon icon="solar:logout-2-linear" />
            Cerrar sesión
          </button>
        </div>
      </aside>
    </>
  )
}
