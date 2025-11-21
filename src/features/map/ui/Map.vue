<script setup lang="ts">
import { onMounted, ref, watch, shallowRef } from 'vue'
import maplibregl from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import { useOrderStore } from '@/entities/order/model/store'
import { storeToRefs } from 'pinia'
import type { GeoJSON } from 'geojson'

const mapContainer = ref<HTMLElement | null>(null)
const map = shallowRef<maplibregl.Map | null>(null)
const store = useOrderStore()
const { filteredOrders, selectedOrders } = storeToRefs(store)

const markers: maplibregl.Marker[] = []

const fetchRoute = async (
  start: [number, number],
  end: [number, number],
): Promise<[number, number][]> => {
  try {
    const url = `https://router.project-osrm.org/route/v1/driving/${start[0]},${start[1]};${end[0]},${end[1]}?overview=full&geometries=geojson`
    const response = await fetch(url)
    const data = await response.json()

    if (data.code === 'Ok' && data.routes && data.routes[0]) {
      return data.routes[0].geometry.coordinates
    }
  } catch (error) {
    console.error('Routing API error:', error)
  }

  return [start, end]
}

const updateMarkers = () => {
  if (!map.value) return

  markers.forEach((marker) => marker.remove())
  markers.length = 0

  filteredOrders.value.forEach((order) => {
    const selectedIndex = selectedOrders.value.findIndex((o) => o.id === order.id)
    const isSelected = selectedIndex !== -1

    let isPickupHighlighted = false
    let isDeliveryHighlighted = false

    if (selectedOrders.value.length === 1 && isSelected) {
      isPickupHighlighted = true
      isDeliveryHighlighted = true
    } else if (selectedOrders.value.length === 2 && isSelected) {
      if (selectedIndex === 0) isPickupHighlighted = true
      if (selectedIndex === 1) isDeliveryHighlighted = true
    }

    const zIndex = isSelected ? '10' : '1'

    const pickupPopup = new maplibregl.Popup({ offset: 25 }).setHTML(
      `<strong>
        Заказ #${order.id}</strong><br>
        Отправка: ${order.sender_city}<br>
        Статус: ${order.status}
      `,
    )

    const pMarker = new maplibregl.Marker({
      color: isPickupHighlighted ? '#1d4ed8' : isSelected ? '#60a5fa' : '#bfdbfe',
      scale: isPickupHighlighted ? 1.5 : isSelected ? 1.0 : 0.8,
    })
      .setLngLat([order.pickup.lng, order.pickup.lat])
      .setPopup(pickupPopup)
      .addTo(map.value!)

    const pEl = pMarker.getElement()
    pEl.style.cursor = 'pointer'
    pEl.style.zIndex = zIndex
    markers.push(pMarker)

    const deliveryPopup = new maplibregl.Popup({ offset: 25 }).setHTML(
      `<strong>
        Заказ #${order.id}</strong><br>
        Доставка: ${order.receiver_city}<br>
        Вес: ${order.weight} кг
      `,
    )

    const dMarker = new maplibregl.Marker({
      color: isDeliveryHighlighted ? '#b91c1c' : isSelected ? '#f87171' : '#fecaca',
      scale: isDeliveryHighlighted ? 1.5 : isSelected ? 1.0 : 0.8,
    })
      .setLngLat([order.delivery.lng, order.delivery.lat])
      .setPopup(deliveryPopup)
      .addTo(map.value!)

    const dEl = dMarker.getElement()
    dEl.style.cursor = 'pointer'
    dEl.style.zIndex = zIndex
    markers.push(dMarker)
  })
}

const updateRoutes = async () => {
  if (!map.value) return

  const features: GeoJSON.Feature<GeoJSON.LineString>[] = []
  const bounds = new maplibregl.LngLatBounds()
  let hasBounds = false

  if (selectedOrders.value.length === 2) {
    for (const order of selectedOrders.value) {
      const routeCoords = await fetchRoute(
        [order.pickup.lng, order.pickup.lat],
        [order.delivery.lng, order.delivery.lat],
      )

      features.push({
        type: 'Feature',
        properties: { type: 'order-route' },
        geometry: {
          type: 'LineString',
          coordinates: routeCoords,
        },
      })

      routeCoords.forEach((coord) => bounds.extend(coord))
      hasBounds = true
    }

    for (let i = 0; i < selectedOrders.value.length - 1; i++) {
      const currentOrder = selectedOrders.value[i]
      const nextOrder = selectedOrders.value[i + 1]

      const connectionCoords = await fetchRoute(
        [currentOrder!.pickup.lng, currentOrder!.pickup.lat],
        [nextOrder!.delivery.lng, nextOrder!.delivery.lat],
      )

      features.push({
        type: 'Feature',
        properties: { type: 'connection-route' },
        geometry: {
          type: 'LineString',
          coordinates: connectionCoords,
        },
      })

      connectionCoords.forEach((coord) => bounds.extend(coord))
      hasBounds = true
    }
  }

  const sourceData: GeoJSON.FeatureCollection = {
    type: 'FeatureCollection',
    features,
  }

  if (map.value.getSource('routes')) {
    ;(map.value.getSource('routes') as maplibregl.GeoJSONSource).setData(sourceData)
  } else {
    map.value.addSource('routes', {
      type: 'geojson',
      data: sourceData,
    })

    map.value.addLayer({
      id: 'routes-solid',
      type: 'line',
      source: 'routes',
      filter: ['==', 'type', 'order-route'],
      layout: {
        'line-join': 'round',
        'line-cap': 'round',
      },
      paint: {
        'line-color': '#99e852', // Blue-500
        'line-width': 5,
      },
    })

    map.value.addLayer({
      id: 'routes-dashed',
      type: 'line',
      source: 'routes',
      filter: ['==', 'type', 'connection-route'],
      layout: {
        'line-join': 'round',
        'line-cap': 'round',
      },
      paint: {
        'line-color': '#4949dc',
        'line-width': 5,
      },
    })
  }

  if (hasBounds) {
    map.value.fitBounds(bounds, { padding: 100 })
  }
}

const initMap = () => {
  if (!mapContainer.value) return

  map.value = new maplibregl.Map({
    container: mapContainer.value,
    style: 'https://demotiles.maplibre.org/style.json',
    center: [37.6184, 55.7512],
    zoom: 4,
  })

  map.value.on('load', () => {
    updateMarkers()
    updateRoutes()
  })
}

watch(
  filteredOrders,
  () => {
    if (map.value?.loaded()) updateMarkers()
  },
  { deep: true },
)

watch(
  selectedOrders,
  () => {
    if (map.value?.loaded()) {
      updateMarkers()
      updateRoutes()
    }
  },
  { deep: true },
)

onMounted(() => {
  initMap()
})
</script>

<template>
  <div class="w-full h-full relative rounded-lg overflow-hidden border border-gray-200 shadow-sm">
    <div ref="mapContainer" class="w-full h-full min-h-[400px]"></div>

    <div class="absolute top-4 left-4 bg-white p-3 rounded shadow-md text-sm z-10">
      <div class="flex items-center gap-2 mb-1">
        <div class="w-3 h-3 rounded-full bg-blue-500"></div>
        <span>Забор груза</span>
      </div>
      <div class="flex items-center gap-2 mb-1">
        <div class="w-3 h-3 rounded-full bg-red-500"></div>
        <span>Доставка</span>
      </div>
      <div class="flex items-center gap-2 mb-1">
        <div class="w-8 h-1 bg-[#99e852]"></div>
        <span>Автомобильный маршрут</span>
      </div>
      <div class="flex items-center gap-2">
        <div class="w-8 h-1 bg-[#4949dc] border-dashed border-t-2 border-indigo-500"></div>
        <span>Связь заказов</span>
      </div>
    </div>
  </div>
</template>
