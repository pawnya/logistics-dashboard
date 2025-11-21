import axios from 'axios'
import type { Order } from '../types'

const apiClient = axios.create({
  baseURL: '/',
})

export default apiClient
