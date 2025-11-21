export interface GeoPoint {
  lat: number
  lng: number
}

export interface Order {
  id: number
  sender_city: string
  receiver_city: string
  pickup: GeoPoint
  delivery: GeoPoint
  status: 'Новый' | 'В пути' | 'Доставлен'
  date: string
  weight: number
}

export interface OrderFilters {
  status: string | null
  city: string
  dateFrom: string | null
  dateTo: string | null
}
