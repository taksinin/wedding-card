<template>
  <section id="location" class="reveal-section py-12 sm:py-16 px-4 sm:px-6">
    <div class="max-w-xl mx-auto">
      <!-- Header -->
      <div class="text-center mb-8">
        <p class="font-serif tracking-[0.28em] uppercase text-[11px] text-blush-500">
          Venue &amp; Location
        </p>
        <h2 class="text-2xl sm:text-3xl font-semibold text-ink mt-1">
          สถานที่จัดงาน
        </h2>
        <p class="text-xs sm:text-sm text-ink-muted mt-1">
          อ้างอิงพิกัดจาก Google Maps
        </p>
      </div>

      <div class="wedding-card rounded-[30px] overflow-hidden">
        <!-- Map Container: Google Maps JS API when API key is set, else graceful Google Maps Embed -->
        <div class="relative w-full h-[270px] sm:h-[320px] bg-blush-50">
          <div
            v-if="useJsApi"
            ref="mapContainerRef"
            class="w-full h-full"
          ></div>

          <iframe
            v-else
            :src="embedMapUrl"
            class="w-full h-full border-0"
            loading="lazy"
            referrerpolicy="no-referrer-when-downgrade"
            allowfullscreen
            title="Wedding Venue Google Map"
          ></iframe>

          <!-- Small badge indicating Google Maps status -->
          <div
            class="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/95 text-[11px] text-blush-700 font-medium shadow-sm border border-blush-200/80 flex items-center gap-1.5"
          >
            <i class="fa-solid fa-location-dot text-blush-500"></i>
            <span>{{ useJsApi ? 'Google Maps API' : 'Google Maps' }}</span>
          </div>
        </div>

        <!-- Venue Information -->
        <div class="p-6 sm:p-7 text-center">
          <h3 class="font-serif text-xl sm:text-2xl font-semibold text-ink">
            {{ location.venueName }}
          </h3>
          <p class="text-sm sm:text-base font-medium text-blush-600 mt-0.5">
            {{ location.venueNameTH }}
          </p>
          <p class="text-xs sm:text-sm text-ink-soft mt-3 leading-relaxed max-w-md mx-auto">
            {{ location.address }}
          </p>
          <p
            v-if="location.parkingNote"
            class="text-xs text-ink-muted mt-2 inline-flex items-center gap-1.5 bg-blush-50 px-3 py-1.5 rounded-full"
          >
            <i class="fa-solid fa-square-parking text-blush-500"></i>
            {{ location.parkingNote }}
          </p>

          <!-- Action Buttons -->
          <div class="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
            <a
              :href="googleMapsDirectionsUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="btn-rose inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl text-sm font-medium"
            >
              <i class="fa-solid fa-diamond-turn-right"></i>
              เปิดนำทางด้วย Google Maps
            </a>

            <button
              type="button"
              class="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl text-sm font-medium text-ink bg-white border border-blush-200 hover:border-blush-400 hover:bg-blush-50 transition-all"
              @click="copyAddress"
            >
              <i :class="copied ? 'fa-solid fa-check text-emerald-500' : 'fa-regular fa-copy text-blush-500'"></i>
              {{ copied ? 'คัดลอกที่อยู่แล้ว' : 'คัดลอกที่อยู่' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'

const props = defineProps({
  location: { type: Object, required: true },
})

const mapContainerRef = ref(null)
const copied = ref(false)
const jsApiLoaded = ref(false)

const useJsApi = computed(() => Boolean(props.location.googleMapsApiKey && jsApiLoaded.value))

const embedMapUrl = computed(() => {
  const { lat, lng, placeQuery } = props.location
  const query =
    lat && lng
      ? `${lat},${lng}`
      : encodeURIComponent(placeQuery || props.location.venueName)
  return `https://maps.google.com/maps?q=${query}&t=&z=15&ie=UTF8&iwloc=&output=embed`
})

const googleMapsDirectionsUrl = computed(() => {
  const { lat, lng, venueName } = props.location
  if (lat && lng) {
    return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`
  }
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(venueName)}`
})

function loadGoogleMapsScript(apiKey) {
  return new Promise((resolve, reject) => {
    if (window.google && window.google.maps) {
      resolve(window.google.maps)
      return
    }
    const existing = document.getElementById('google-maps-js-api')
    if (existing) {
      existing.addEventListener('load', () => resolve(window.google.maps))
      existing.addEventListener('error', reject)
      return
    }
    const script = document.createElement('script')
    script.id = 'google-maps-js-api'
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&language=th`
    script.async = true
    script.defer = true
    script.onload = () => resolve(window.google.maps)
    script.onerror = reject
    document.head.appendChild(script)
  })
}

async function initGoogleMap() {
  if (!props.location.googleMapsApiKey) {
    jsApiLoaded.value = false
    return
  }
  try {
    const maps = await loadGoogleMapsScript(props.location.googleMapsApiKey)
    jsApiLoaded.value = true

    // Wait one microtask for v-if container to mount
    await new Promise((r) => setTimeout(r, 30))
    if (!mapContainerRef.value) return

    const center = { lat: Number(props.location.lat), lng: Number(props.location.lng) }

    // Custom soft pastel ivory & blush wedding map styling
    const weddingMapStyle = [
      { elementType: 'geometry', stylers: [{ color: '#fdf8f8' }] },
      { elementType: 'labels.text.fill', stylers: [{ color: '#6e5659' }] },
      { elementType: 'labels.text.stroke', stylers: [{ color: '#fffdfb' }] },
      { featureType: 'poi.park', elementType: 'geometry', stylers: [{ color: '#f3e4e6' }] },
      { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#ffffff' }] },
      { featureType: 'road.arterial', elementType: 'geometry', stylers: [{ color: '#f9ecef' }] },
      { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#e9eff5' }] },
    ]

    const map = new maps.Map(mapContainerRef.value, {
      center,
      zoom: 15,
      styles: weddingMapStyle,
      disableDefaultUI: false,
      mapTypeControl: false,
      streetViewControl: false,
    })

    const marker = new maps.Marker({
      position: center,
      map,
      title: props.location.venueName,
      animation: maps.Animation.DROP,
    })

    const infoWindow = new maps.InfoWindow({
      content: `<div style="font-family:Prompt,sans-serif;padding:4px 6px;color:#4A3638;">
        <strong style="color:#B66C75;">${props.location.venueName}</strong><br/>
        <span style="font-size:12px;">${props.location.venueNameTH}</span>
      </div>`,
    })
    infoWindow.open(map, marker)
    marker.addListener('click', () => infoWindow.open(map, marker))
  } catch {
    jsApiLoaded.value = false
  }
}

async function copyAddress() {
  const fullText = `${props.location.venueName} (${props.location.venueNameTH}) ${props.location.address}`
  try {
    await navigator.clipboard.writeText(fullText)
    copied.value = true
    setTimeout(() => {
      copied.value = false
    }, 2200)
  } catch {
    copied.value = false
  }
}

onMounted(initGoogleMap)
watch(() => props.location.googleMapsApiKey, initGoogleMap)
</script>
