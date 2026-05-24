import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar.jsx'
import ThemeToggle from './ThemeToggle.jsx'

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <main>
      <div id="main-wrapper" className="flex">
        <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <main className="app-main bg-lightgray dark:bg-dark">
          <header className="app-topbar bg-white dark:bg-dark border-b border-border dark:border-darkborder">
            <button type="button" className="icon-btn xl:hidden" onClick={() => setSidebarOpen(true)} aria-label="Abrir menu">
              <iconify-icon icon="solar:hamburger-menu-linear" />
            </button>
            <div>
              <p className="text-xs text-bodytext dark:text-darklink">Dashboard comercial</p>
              <h1 className="text-xl text-dark dark:text-white">Bemantis</h1>
            </div>
            <div className="topbar-actions">
              <ThemeToggle compact />
            </div>
          </header>
          <section className="app-content">
            <Outlet />
          </section>
        </main>
      </div>
    </main>
  )
}
