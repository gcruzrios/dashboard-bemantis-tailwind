import api from './axios'

export async function login(correo, password) {
  const { data } = await api.post('/auth/login', { correo, password })
  localStorage.setItem('token', data.access_token)
  return data.usuario
}

export async function register(payload) {
  const { data } = await api.post('/auth/register', payload)
  return data
}

export async function getMe() {
  const { data } = await api.get('/auth/me')
  return data
}

export async function updateMe(payload) {
  const { data } = await api.put('/auth/me', payload)
  return data
}

export function logout() {
  localStorage.removeItem('token')
}
