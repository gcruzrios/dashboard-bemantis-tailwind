import api from './axios'

export async function getContacts({ sale_status, search } = {}) {
  const params = {}
  if (sale_status) params.sale_status = sale_status
  if (search) params.search = search
  const { data } = await api.get('/contacts', { params })
  return data
}

export async function getContact(id) {
  const { data } = await api.get(`/contacts/${id}`)
  return data
}

export async function updateContact(id, payload) {
  const { data } = await api.put(`/contacts/${id}`, payload)
  return data
}

export async function updateContactStatus(id, sale_status) {
  const { data } = await api.patch(`/contacts/${id}/status`, { sale_status })
  return data
}

export async function convertLeadToContact(leadId) {
  const { data } = await api.post(`/contacts/from-lead/${leadId}`, { sale_status: 'cotizado' })
  return data
}
