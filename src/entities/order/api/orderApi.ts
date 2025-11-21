import apiClient from '@/shared/api/client'
import type { Order } from '@/shared/types'

const API_BASE_URL = ''

export const orderApi = {
  async getOrders(): Promise<Order[]> {
    try {
      await new Promise((resolve) => setTimeout(resolve, Math.floor(Math.random() * 1501) + 500))
      const response = await apiClient.get<Order[]>(`${API_BASE_URL}/mock/orders.json`)
      return response.data
    } catch (error) {
      console.error('Ошибка загрузки заказов:', error)
      throw error
    }
  },
}
