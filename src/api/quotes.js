import api from './axios'

export async function getQuotes({ status, contact_id, seller_id } = {}) {
  const params = {}
  if (status) params.status = status
  if (contact_id) params.contact_id = contact_id
  if (seller_id) params.seller_id = seller_id
  const { data } = await api.get('/quotes', { params })
  return data
}

export async function getQuote(id) {
  const { data } = await api.get(`/quotes/${id}`)
  return data
}

export async function createQuote(payload) {
  const { data } = await api.post('/quotes', payload)
  return data
}

export async function updateQuote(id, payload) {
  const { data } = await api.put(`/quotes/${id}`, payload)
  return data
}

export async function updateQuoteStatus(id, status) {
  const { data } = await api.patch(`/quotes/${id}/status`, { status })
  return data
}

export async function addQuoteItem(quoteId, payload) {
  const { data } = await api.post(`/quotes/${quoteId}/items`, payload)
  return data
}

export async function updateQuoteItem(quoteId, itemId, payload) {
  const { data } = await api.put(`/quotes/${quoteId}/items/${itemId}`, payload)
  return data
}

export async function deleteQuoteItem(quoteId, itemId) {
  const { data } = await api.delete(`/quotes/${quoteId}/items/${itemId}`)
  return data
}
