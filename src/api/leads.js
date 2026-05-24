import api from './axios'

export async function getLeads({ estado, telefono, skip = 0, limit = 50 } = {}) {
  const params = { skip, limit }
  if (estado) params.estado = estado
  if (telefono) params.telefono = telefono
  const { data } = await api.get('/leads/', { params })
  return data
}

export async function getLead(id) {
  const { data } = await api.get(`/leads/${id}`)
  return data
}

export async function createLead(payload) {
  const { data } = await api.post('/leads/', payload)
  return data
}

export async function updateLead(id, payload) {
  const { data } = await api.put(`/leads/${id}`, payload)
  return data
}

export async function deleteLead(id) {
  await api.delete(`/leads/${id}`)
}
