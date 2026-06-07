import api from './axios'

export async function getServices({ category, is_active } = {}) {
  const params = {}
  if (category) params.category = category
  if (is_active !== undefined && is_active !== '') params.is_active = is_active
  const { data } = await api.get('/services', { params })
  return data
}

export async function getServiceCategories() {
  const { data } = await api.get('/services/categories')
  return data
}

export async function getService(id) {
  const { data } = await api.get(`/services/${id}`)
  return data
}

export async function createService(payload) {
  const { data } = await api.post('/services', payload)
  return data
}

export async function updateService(id, payload) {
  const { data } = await api.put(`/services/${id}`, payload)
  return data
}

export async function deactivateService(id) {
  const { data } = await api.delete(`/services/${id}`)
  return data
}
