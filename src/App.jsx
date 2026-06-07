import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import PrivateRoute from './components/PrivateRoute.jsx'
import Conversaciones from './pages/Conversaciones.jsx'
import Contactos from './pages/Contactos.jsx'
import Cotizaciones from './pages/Cotizaciones.jsx'
import Dashboard from './pages/Dashboard.jsx'
import DetalleCotizacion from './pages/DetalleCotizacion.jsx'
import Leads from './pages/Leads.jsx'
import Login from './pages/Login.jsx'
import NuevaCotizacion from './pages/NuevaCotizacion.jsx'
import NuevoLead from './pages/NuevoLead.jsx'
import NuevoServicio from './pages/NuevoServicio.jsx'
import Perfil from './pages/Perfil.jsx'
import Register from './pages/Register.jsx'
import Servicios from './pages/Servicios.jsx'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route element={<PrivateRoute />}>
          <Route element={<Layout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/leads" element={<Leads />} />
            <Route path="/leads/nuevo" element={<NuevoLead />} />
            <Route path="/leads/:id/editar" element={<NuevoLead />} />
            <Route path="/leads/:id/conversaciones" element={<Conversaciones />} />
            <Route path="/contactos" element={<Contactos />} />
            <Route path="/cotizaciones" element={<Cotizaciones />} />
            <Route path="/cotizaciones/nueva" element={<NuevaCotizacion />} />
            <Route path="/cotizaciones/:id" element={<DetalleCotizacion />} />
            <Route path="/servicios" element={<Servicios />} />
            <Route path="/servicios/nuevo" element={<NuevoServicio />} />
            <Route path="/servicios/:id/editar" element={<NuevoServicio />} />
            <Route path="/perfil" element={<Perfil />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
