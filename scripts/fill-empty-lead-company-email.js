import axios from 'axios'

const API_BASE_URL = process.env.VITE_API_URL || 'http://127.0.0.1:8000'
const API_EMAIL = process.env.API_EMAIL || 'greivin@bemantis.com'
const API_PASSWORD = process.env.API_PASSWORD || '123456'

function slugify(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '.')
    .replace(/^\.+|\.+$/g, '')
}

function buildEmail(nombre) {
  const base = slugify(nombre) || 'lead'
  return `${base}@bemantis.com`
}

async function main() {
  const api = axios.create({
    baseURL: API_BASE_URL,
    headers: { 'Content-Type': 'application/json' },
  })

  const loginResponse = await api.post('/auth/login', { correo: API_EMAIL, password: API_PASSWORD })
  const token = loginResponse.data.access_token
  api.defaults.headers.Authorization = `Bearer ${token}`

  const { data } = await api.get('/leads/', { params: { limit: 200 } })
  const leads = data.leads || []

  const targets = leads.filter((lead) => !String(lead.empresa || '').trim())

  if (targets.length === 0) {
    console.log('No hay leads con Empresa vacía para actualizar.')
    return
  }

  let updated = 0
  for (const lead of targets) {
    const payload = {
      empresa: lead.empresa || lead.nombre,
      correo: lead.correo || buildEmail(lead.nombre),
    }

    await api.put(`/leads/${lead.id}`, payload)
    updated += 1
    console.log(`OK #${lead.id} -> empresa=${payload.empresa} correo=${payload.correo}`)
  }

  console.log(`Actualización terminada. Leads actualizados: ${updated} de ${targets.length}`)
}

main().catch((error) => {
  console.error('Error al actualizar leads:', error.response?.data || error.message)
  process.exitCode = 1
})
