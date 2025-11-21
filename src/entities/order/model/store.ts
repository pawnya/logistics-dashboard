import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import type { Order, OrderFilters } from '@/shared/types'
import { orderApi } from '../api/orderApi'

export const useOrderStore = defineStore('orders', () => {
  const orders = ref<Order[]>([])
  const loading = ref(false)
  const selectedOrderIds = ref<number[]>([])

  const filters = ref<OrderFilters>({
    status: '',
    city: '',
    dateFrom: null,
    dateTo: null,
  })

  const filteredOrders = ref<Order[]>([])
  let debounceTimeout: ReturnType<typeof setTimeout> | null = null

  const applyFilters = () => {
    selectedOrderIds.value = []
    filteredOrders.value = orders.value.filter((order) => {
      if (filters.value.status && order.status !== filters.value.status) return false

      if (filters.value.city) {
        const search = filters.value.city.toLowerCase()
        if (
          !order.sender_city.toLowerCase().includes(search) &&
          !order.receiver_city.toLowerCase().includes(search)
        ) {
          return false
        }
      }

      if (filters.value.dateFrom && new Date(order.date) < new Date(filters.value.dateFrom))
        return false
      if (filters.value.dateTo && new Date(order.date) > new Date(filters.value.dateTo))
        return false

      return true
    })
  }

  watch(
    [filters, orders],
    () => {
      if (debounceTimeout) clearTimeout(debounceTimeout)
      debounceTimeout = setTimeout(() => {
        applyFilters()
      }, 300)
    },
    { deep: true, immediate: true },
  )

  const fetchOrders = async () => {
    loading.value = true
    try {
      const data = await orderApi.getOrders()
      orders.value = data
    } catch (e) {
      console.error(e)
    } finally {
      loading.value = false
    }
  }

  const updateOrder = (updatedOrder: Order) => {
    const index = orders.value.findIndex((o) => o.id === updatedOrder.id)
    if (index !== -1) {
      orders.value[index] = { ...updatedOrder }
    }
  }

  const toggleOrderSelection = (id: number) => {
    const index = selectedOrderIds.value.indexOf(id)
    if (index === -1) {
      if (selectedOrderIds.value.length >= 2) return
      selectedOrderIds.value.push(id)
    } else {
      selectedOrderIds.value.splice(index, 1)
    }
  }

  const selectedOrders = computed(() =>
    orders.value.filter((o) => selectedOrderIds.value.includes(o.id)),
  )

  return {
    orders,
    loading,
    filters,
    selectedOrderIds,
    selectedOrders,
    filteredOrders,
    fetchOrders,
    toggleOrderSelection,
    updateOrder,
  }
})
