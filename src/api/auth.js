import api from './axios.js'

export const authApi = {
  signup: (data)  => api.post('/auth/signup', data),
  login:  (data)  => api.post('/auth/login',  data),
  me:     ()      => api.get('/auth/me'),
}
