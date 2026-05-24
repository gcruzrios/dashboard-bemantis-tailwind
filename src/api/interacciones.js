import api from './axios'

export async function getInteracciones(leadId) {
  const { data } = await api.get(`/interacciones/${leadId}`)
  return data
}

export async function createInteraccion(payload) {
  const { data } = await api.post('/interacciones/', payload)
  return data
}

export async function updateInteraccion(id, payload) {
  const { data } = await api.put(`/interacciones/${id}`, payload)
  return data
}

export async function deleteInteraccion(id) {
  await api.delete(`/interacciones/${id}`)
}
