<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import $ from 'jquery'

const props = defineProps({
  isDarkMode: {
    type: Boolean,
    default: false
  },
  bankBalance: {
    type: Number,
    default: 0
  },
  playerName: {
    type: String,
    default: 'ผู้เล่น'
  },
  playerPhone: {
    type: String,
    default: ''
  },
  serverId: {
    type: [Number, String],
    default: 1
  },
  resourceName: {
    type: String,
    default: 'catherina_phone'
  }
})

const emit = defineEmits(['close', 'update-balance', 'set-gps', 'open-chat', 'call'])

// --- FiveM Environment Helpers ---
const isFiveMEnv = computed(() => {
  return window.invokeNative !== undefined || navigator.userAgent.includes('FiveM')
})
const isDevMode = computed(() => {
  return import.meta.env.DEV || !isFiveMEnv.value
})

const getResourceUrl = (endpoint) => {
  const res = props.resourceName || (typeof window.GetParentResourceName === 'function' ? window.GetParentResourceName() : 'catherina_phone')
  return `https://${res}/${endpoint}`
}

// --- Audio Synthesizer for Touch Feedback & Success Chimes ---
const playBeep = (freq = 440, type = 'sine', duration = 0.08, gainVal = 0.08) => {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext
    if (!AudioContext) return
    const ctx = new AudioContext()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(freq, ctx.currentTime)
    gain.gain.setValueAtTime(gainVal, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start()
    osc.stop(ctx.currentTime + duration)
  } catch (e) {}
}

const playSuccessSound = () => {
  try {
    playBeep(523.25, 'triangle', 0.1, 0.1)
    setTimeout(() => playBeep(659.25, 'triangle', 0.12, 0.12), 90)
    setTimeout(() => playBeep(783.99, 'triangle', 0.2, 0.15), 180)
  } catch (e) {}
}

const playCashSound = () => {
  try {
    playBeep(880, 'sine', 0.08, 0.12)
    setTimeout(() => playBeep(1318.51, 'sine', 0.22, 0.18), 80)
  } catch (e) {}
}

// --- Navigation Tabs ---
// 'order' = สั่งซื้อ, 'history' = ออเดอร์, 'rider_work' = งานไรเดอร์
const activeTab = ref('order')

// Customer Flow Views: 'stores' | 'store_detail' | 'cart' | 'tracking'
const currentView = ref('stores')

// Filter pills
const categoryFilter = ref('all') // 'all' | 'convenience' | 'food' | 'health'

// --- Catalogue Data (Unified iOS / FiveM City Delivery) ---
const stores = ref([
  {
    id: 'groves_247',
    name: '24/7 Groves',
    category: 'convenience',
    categoryLabel: 'ร้านสะดวกซื้อ',
    menuCountText: '4 เมนู',
    deliveryFee: 50,
    icon: 'fa-solid fa-store',
    gradient: 'from-emerald-500 to-teal-600',
    location: 'Grove Street • 150m',
    coords: { x: -48.3, y: -1757.8, z: 29.4 },
    items: [
      { id: 'g1', name: 'แซนวิชทูน่า', price: 45, icon: 'fa-solid fa-bread-slice', desc: 'แซนวิชอบร้อนสดใหม่ ขนมปังโฮลวีท' },
      { id: 'g2', name: 'น้ำดื่มสิงห์ 600ml', price: 15, icon: 'fa-solid fa-bottle-water', desc: 'น้ำดื่มสะอาดบริสุทธิ์ เย็นสดชื่น' },
      { id: 'g3', name: 'มาม่าต้มยำกุ้ง', price: 25, icon: 'fa-solid fa-bowl-food', desc: 'บะหมี่กึ่งสำเร็จรูปรสจัดจ้าน' },
      { id: 'g4', name: 'ขนมปังเนยสด', price: 30, icon: 'fa-solid fa-cookie-bite', desc: 'ขนมปังนุ่มละมุน หอมเนยสดแท้' }
    ]
  },
  {
    id: 'burger_shot',
    name: 'Burger Shot',
    category: 'food',
    categoryLabel: 'ร้านอาหาร',
    menuCountText: '4 เมนู',
    deliveryFee: 50,
    icon: 'fa-solid fa-burger',
    gradient: 'from-amber-500 to-orange-600',
    location: 'Vespucci Blvd • 420m',
    coords: { x: -1193.2, y: -892.4, z: 14.0 },
    items: [
      { id: 'b1', name: 'เบอร์เกอร์', price: 85, icon: 'fa-solid fa-burger', desc: 'เนื้อย่างไฟเบอร์เกอร์พรีเมียม ชีสเยิ้ม' },
      { id: 'b2', name: 'โคล่า', price: 30, icon: 'fa-solid fa-glass-water', desc: 'น้ำอัดลมโคล่าเย็นฉ่ำ ชื่นใจดับกระหาย' },
      { id: 'b3', name: 'เฟรนช์ฟรายส์', price: 45, icon: 'fa-solid fa-stroopwafel', desc: 'มันฝรั่งทอดแท่งทองกรอบ โรยเกลือหอม' },
      { id: 'b4', name: 'ไก่ทอดกรอบ', price: 65, icon: 'fa-solid fa-drumstick-bite', desc: 'ไก่ทอดกรอบสูตรเด็ดไม่อมน้ำมัน' }
    ]
  },
  {
    id: 'pillbox_pharmacy',
    name: 'ร้านขายยา Pillbox',
    category: 'health',
    categoryLabel: 'สุขภาพ & ยา',
    menuCountText: '4 เมนู',
    deliveryFee: 50,
    icon: 'fa-solid fa-pills',
    gradient: 'from-sky-500 to-blue-600',
    location: 'Pillbox Hill • 310m',
    coords: { x: 310.2, y: -590.1, z: 43.3 },
    items: [
      { id: 'p1', name: 'ยาพาราเซตามอล', price: 35, icon: 'fa-solid fa-pills', desc: 'บรรเทาอาการปวด ลดไข้ 500mg' },
      { id: 'p2', name: 'ผ้าพันแผลห้ามเลือด', price: 50, icon: 'fa-solid fa-bandage', desc: 'ผ้าก๊อซยืดหยุ่น ปฐมพยาบาลเบื้องต้น' },
      { id: 'p3', name: 'สเปรย์แอลกอฮอล์', price: 40, icon: 'fa-solid fa-spray-can', desc: 'ทำความสะอาดฆ่าเชื้อ 75% พกพาสะดวก' },
      { id: 'p4', name: 'ยาดมสมุนไพร', price: 25, icon: 'fa-solid fa-wind', desc: 'บรรเทาอาการวิงเวียน สดชื่นโล่งจมูก' }
    ]
  },
  {
    id: 'cluckin_bell',
    name: "Cluckin' Bell",
    category: 'food',
    categoryLabel: 'ร้านอาหาร',
    menuCountText: '3 เมนู',
    deliveryFee: 50,
    icon: 'fa-solid fa-drumstick-bite',
    gradient: 'from-rose-500 to-amber-600',
    location: 'Rockford Hills • 650m',
    coords: { x: -560.5, y: 285.4, z: 82.1 },
    items: [
      { id: 'c1', name: 'ไก่ป็อปบักเก็ต', price: 79, icon: 'fa-solid fa-drumstick-bite', desc: 'ไก่ทอดชิ้นพอดีคำ กรอบนอกนุ่มใน' },
      { id: 'c2', name: 'ข้าวยำไก่แซ่บ', price: 89, icon: 'fa-solid fa-bowl-rice', desc: 'ข้าวหอมมะลิคลุกเคล้าไก่ทอดรสแซ่บ' },
      { id: 'c3', name: 'ชานมไข่มุก', price: 35, icon: 'fa-solid fa-mug-saucer', desc: 'ชานมเข้มข้น ไข่มุกหนึบหนับ' }
    ]
  }
])

// Filtered stores
const filteredStores = computed(() => {
  if (categoryFilter.value === 'all') return stores.value
  return stores.value.filter(s => s.category === categoryFilter.value)
})

// Current selected store
const selectedStore = ref(stores.value[0])

// Cart State: { [storeId]: { [itemId]: count } } (Clean empty default)
const cart = ref({})

// Payment Method: 'bank' | 'cash'
const paymentMethod = ref('bank')

const getItemQty = (storeId, itemId) => {
  if (!cart.value[storeId]) return 0
  return cart.value[storeId][itemId] || 0
}

const updateCartQty = (storeId, item, delta) => {
  playBeep(delta > 0 ? 580 : 420, 'sine', 0.05, 0.08)
  if (!cart.value[storeId]) {
    cart.value[storeId] = {}
  }
  const current = cart.value[storeId][item.id] || 0
  const next = Math.max(0, current + delta)
  if (next === 0) {
    delete cart.value[storeId][item.id]
  } else {
    cart.value[storeId][item.id] = next
  }
}

const currentStoreCartCount = computed(() => {
  if (!selectedStore.value) return 0
  const storeId = selectedStore.value.id
  if (!cart.value[storeId]) return 0
  return Object.values(cart.value[storeId]).reduce((sum, q) => sum + q, 0)
})

const currentStoreCartSubtotal = computed(() => {
  if (!selectedStore.value) return 0
  const storeId = selectedStore.value.id
  if (!cart.value[storeId]) return 0
  let total = 0
  for (const item of (selectedStore.value.items || [])) {
    const q = cart.value[storeId][item.id] || 0
    total += item.price * q
  }
  return total
})

const currentStoreCartTotal = computed(() => {
  if (currentStoreCartCount.value === 0) return 0
  return currentStoreCartSubtotal.value + (selectedStore.value?.deliveryFee || 50)
})

const cartItemList = computed(() => {
  if (!selectedStore.value) return []
  const storeId = selectedStore.value.id
  if (!cart.value[storeId]) return []
  const list = []
  for (const item of (selectedStore.value.items || [])) {
    const q = cart.value[storeId][item.id] || 0
    if (q > 0) {
      list.push({
        ...item,
        qty: q,
        itemTotal: item.price * q
      })
    }
  }
  return list
})

// --- Orders State (Clean empty default, fetched from real FiveM server) ---
const orders = ref([])
const activeTrackingOrderId = ref(null)

const trackingOrder = computed(() => {
  if (activeTrackingOrderId.value) {
    const found = orders.value.find(o => o.id === activeTrackingOrderId.value)
    if (found) return found
  }
  return orders.value[0] || null
})

const activeOrdersCount = computed(() => {
  return orders.value.filter(o => o.status !== 'delivered' && o.status !== 'cancelled').length
})

const availableRiderJobs = computed(() => {
  return orders.value.filter(o => o.status === 'pending')
})

// --- Rider Mode State ---
const riderIsOnline = ref(false)
const riderEarnings = ref(0)
const riderCompletedJobs = ref(0)
const riderRating = ref(5.0)
const riderCurrentJob = ref(null)
const isLoading = ref(false)
const isSubmitting = ref(false)

const steps = [
  { key: 'pending', label: 'รอไรเดอร์รับงาน', desc: 'ระบบกำลังค้นหาไรเดอร์ในเมือง' },
  { key: 'accepted', label: 'ไรเดอร์รับงานแล้ว', desc: 'ไรเดอร์กำลังมุ่งหน้าไปรับของที่ร้าน' },
  { key: 'buying', label: 'กำลังซื้อของ', desc: 'ไรเดอร์กำลังรอรับสินค้าที่ร้านค้า' },
  { key: 'delivering', label: 'กำลังจัดส่ง', desc: 'สินค้ากำลังเดินทางมาส่งให้คุณ' },
  { key: 'delivered', label: 'ส่งสำเร็จ', desc: 'จัดส่งสินค้าถึงมือเรียบร้อยแล้ว' }
]

const getStepIndex = (status) => {
  const map = { pending: 0, accepted: 1, buying: 2, delivering: 3, delivered: 4 }
  return map[status] ?? 0
}

const openStore = (store) => {
  playBeep(480, 'sine', 0.05)
  selectedStore.value = store
  currentView.value = 'store_detail'
}

// --- Fetch Real In-Game Data from FiveM Server ---
const fetchRiderData = () => {
  isLoading.value = true
  $.post(getResourceUrl('phone:rider:getData'), JSON.stringify({}), (res) => {
    isLoading.value = false
    if (res && res.ok) {
      if (Array.isArray(res.stores) && res.stores.length > 0) {
        stores.value = res.stores
        if (!selectedStore.value) {
          selectedStore.value = stores.value[0]
        }
      }
      if (Array.isArray(res.orders)) {
        orders.value = res.orders
        if (!activeTrackingOrderId.value && orders.value.length > 0) {
          activeTrackingOrderId.value = orders.value[0].id
        }
      }
      if (res.riderProfile) {
        riderEarnings.value = Number(res.riderProfile.earnings) || 0
        riderCompletedJobs.value = Number(res.riderProfile.completedJobs) || 0
        riderRating.value = Number(res.riderProfile.rating) || 5.0
        if (res.riderProfile.online !== undefined) {
          riderIsOnline.value = res.riderProfile.online === true
        }
      }
      if (res.currentJob) {
        riderCurrentJob.value = res.currentJob
      }
    }
  }).fail(() => {
    isLoading.value = false
  })
}

// --- Real In-Game Order Placement ---
const placeOrder = () => {
  if (currentStoreCartCount.value === 0 || isSubmitting.value) return
  const store = selectedStore.value
  if (!store) return

  const total = currentStoreCartTotal.value
  const subtotal = currentStoreCartSubtotal.value
  const items = [...cartItemList.value]

  // Validate balance if paying via bank
  if (paymentMethod.value === 'bank' && props.bankBalance < total) {
    playBeep(300, 'sawtooth', 0.15, 0.1)
    alert('ยอดเงินในธนาคารไม่เพียงพอสำหรับการสั่งซื้อ')
    return
  }

  isSubmitting.value = true

  const now = new Date()
  const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`

  const orderPayload = {
    id: 'ORD-' + Math.floor(1000 + Math.random() * 9000),
    storeId: store.id,
    storeName: store.name,
    storeCategory: store.categoryLabel || store.category,
    storeCoords: store.coords,
    items: items,
    itemsCount: currentStoreCartCount.value,
    itemsPrice: subtotal,
    deliveryFee: store.deliveryFee || 50,
    totalPrice: total,
    paymentMethod: paymentMethod.value,
    paymentLabel: paymentMethod.value === 'bank' ? 'โอนธนาคาร' : 'เงินสด',
    customerName: props.playerName || 'ผู้เล่น',
    customerPhone: props.playerPhone || '',
    customerServerId: props.serverId,
    location: 'พิกัดปัจจุบันของคุณ',
    status: 'pending',
    statusText: 'รอไรเดอร์รับงาน',
    statusColor: 'text-amber-400 bg-amber-400/10 border-amber-400/20',
    riderName: 'รอไรเดอร์รับงาน',
    riderPhone: '-',
    riderRating: '-',
    createdAt: Date.now(),
    timestamp: timeStr
  }

  // Post to FiveM Lua script
  $.post(getResourceUrl('phone:rider:placeOrder'), JSON.stringify(orderPayload), (res) => {
    isSubmitting.value = false
    if (res && res.ok) {
      if (paymentMethod.value === 'bank') {
        emit('update-balance', -total)
      }
      playCashSound()
      const savedOrder = res.order || orderPayload
      cart.value[store.id] = {}
      if (!orders.value.some(o => o.id === savedOrder.id)) {
        orders.value.unshift(savedOrder)
      }
      activeTrackingOrderId.value = savedOrder.id
      currentView.value = 'tracking'
    } else {
      const errMsg = res?.message || 'ไม่สามารถสั่งซื้อได้ กรุณาลองใหม่อีกครั้ง'
      alert(errMsg)
    }
  }).fail(() => {
    isSubmitting.value = false
    // Standalone fallback
    if (paymentMethod.value === 'bank') {
      emit('update-balance', -total)
    }
    playCashSound()
    cart.value[store.id] = {}
    orders.value.unshift(orderPayload)
    activeTrackingOrderId.value = orderPayload.id
    currentView.value = 'tracking'
  })
}

// --- Real In-Game Order Cancel ---
const cancelOrder = (order) => {
  if (!order || order.status !== 'pending') return
  if (!confirm('คุณต้องการยกเลิกออเดอร์นี้ใช่หรือไม่?')) return

  $.post(getResourceUrl('phone:rider:cancelOrder'), JSON.stringify({
    orderId: order.id
  }), (res) => {
    order.status = 'cancelled'
    order.statusText = 'ยกเลิกแล้ว'
    if (order.paymentMethod === 'bank') {
      emit('update-balance', order.totalPrice)
    }
    playBeep(320, 'sawtooth', 0.1)
  }).fail(() => {
    order.status = 'cancelled'
    order.statusText = 'ยกเลิกแล้ว'
    if (order.paymentMethod === 'bank') {
      emit('update-balance', order.totalPrice)
    }
    playBeep(320, 'sawtooth', 0.1)
  })
}

const openTracking = (order) => {
  playBeep(480, 'sine', 0.05)
  activeTrackingOrderId.value = order.id
  currentView.value = 'tracking'
}

// --- Real In-Game Job Acceptance ---
const acceptJob = (order) => {
  playSuccessSound()
  $.post(getResourceUrl('phone:rider:acceptOrder'), JSON.stringify({
    orderId: order.id,
    riderName: props.playerName || 'ไรเดอร์',
    riderPhone: props.playerPhone || '',
    riderServerId: props.serverId
  }), (res) => {
    if (res && res.ok) {
      order.status = 'accepted'
      order.statusText = 'ไรเดอร์รับงานแล้ว'
      order.riderName = props.playerName || 'คุณ'
      order.riderPhone = props.playerPhone || ''
      order.riderRating = String(riderRating.value)
      riderCurrentJob.value = order
      if (order.storeCoords) {
        setWaypoint(order.storeName, order.storeCoords)
      }
    }
  }).fail(() => {
    // Dev fallback
    order.status = 'accepted'
    order.statusText = 'ไรเดอร์รับงานแล้ว'
    order.riderName = props.playerName || 'คุณ'
    order.riderPhone = props.playerPhone || ''
    order.riderRating = String(riderRating.value)
    riderCurrentJob.value = order
    if (order.storeCoords) {
      setWaypoint(order.storeName, order.storeCoords)
    }
  })
}

// --- Real In-Game Job Status Progress ---
const progressJob = (order) => {
  playBeep(560, 'sine', 0.08)
  let nextStatus = 'buying'
  let nextText = 'กำลังซื้อของ'
  if (order.status === 'accepted') {
    nextStatus = 'buying'
    nextText = 'กำลังซื้อของ'
  } else if (order.status === 'buying') {
    nextStatus = 'delivering'
    nextText = 'กำลังจัดส่ง'
  } else if (order.status === 'delivering') {
    nextStatus = 'delivered'
    nextText = 'ส่งสำเร็จ'
  }

  $.post(getResourceUrl('phone:rider:updateStatus'), JSON.stringify({
    orderId: order.id,
    status: nextStatus,
    customerServerId: order.customerServerId
  }), (res) => {
    order.status = nextStatus
    order.statusText = nextText
    if (nextStatus === 'delivering' && order.deliveryCoords) {
      setWaypoint('ส่งของให้: ' + (order.customerName || 'ลูกค้า'), order.deliveryCoords)
    } else if (nextStatus === 'delivered') {
      const reward = (res && res.reward !== undefined) ? res.reward : (order.deliveryFee || 50)
      riderEarnings.value += reward
      riderCompletedJobs.value += 1
      emit('update-balance', reward)
      playCashSound()
      riderCurrentJob.value = null
    }
  }).fail(() => {
    order.status = nextStatus
    order.statusText = nextText
    if (nextStatus === 'delivering' && order.deliveryCoords) {
      setWaypoint('ส่งของให้: ' + (order.customerName || 'ลูกค้า'), order.deliveryCoords)
    } else if (nextStatus === 'delivered') {
      riderEarnings.value += (order.deliveryFee || 50)
      riderCompletedJobs.value += 1
      emit('update-balance', order.deliveryFee || 50)
      playCashSound()
      riderCurrentJob.value = null
    }
  })
}

// --- Real In-Game Rider Duty Switch ---
const toggleRiderDuty = () => {
  playBeep(riderIsOnline.value ? 640 : 380, 'sine', 0.05)
  $.post(getResourceUrl('phone:rider:toggleDuty'), JSON.stringify({
    online: riderIsOnline.value
  }))
}

const setWaypoint = (locationName, coords) => {
  playBeep(700, 'sine', 0.1)
  emit('set-gps', { name: locationName, coords: coords || { x: -1193.2, y: -892.4, z: 14.0 } })
}

// --- Real-Time NUI Message Listener for Live Game Sync ---
const handleNuiMessage = (event) => {
  const eventType = event.data?.type || event.data?.action || event.data?.element
  const payload = event.data?.data || event.data

  if (eventType === 'phone:rider:setOrders') {
    if (Array.isArray(payload.orders)) {
      orders.value = payload.orders
      if (!activeTrackingOrderId.value && orders.value.length > 0) {
        activeTrackingOrderId.value = orders.value[0].id
      }
    }
  } else if (eventType === 'phone:rider:newOrder') {
    if (payload && payload.id) {
      if (!orders.value.some(o => o.id === payload.id)) {
        orders.value.unshift(payload)
      }
      if (riderIsOnline.value) {
        playSuccessSound()
      }
    }
  } else if (eventType === 'phone:rider:orderUpdate') {
    if (payload && payload.id) {
      const target = orders.value.find(o => o.id === payload.id)
      if (target) {
        Object.assign(target, payload)
      }
      if (riderCurrentJob.value && riderCurrentJob.value.id === payload.id) {
        Object.assign(riderCurrentJob.value, payload)
      }
    }
  } else if (eventType === 'phone:rider:setProfile') {
    if (payload) {
      if (payload.earnings !== undefined) riderEarnings.value = Number(payload.earnings)
      if (payload.completedJobs !== undefined) riderCompletedJobs.value = Number(payload.completedJobs)
      if (payload.rating !== undefined) riderRating.value = Number(payload.rating)
      if (payload.online !== undefined) riderIsOnline.value = payload.online === true
    }
  } else if (eventType === 'phone:rider:setStores') {
    if (Array.isArray(payload.stores) && payload.stores.length > 0) {
      stores.value = payload.stores
    }
  }
}

onMounted(() => {
  fetchRiderData()
  window.addEventListener('message', handleNuiMessage)
})

onUnmounted(() => {
  window.removeEventListener('message', handleNuiMessage)
})
</script>

<template>
  <div 
    class="rider-app-root flex-1 flex flex-col w-full h-full select-none overflow-hidden transition-colors duration-200"
    :class="isDarkMode ? 'bg-black text-neutral-100' : 'bg-[#f2f2f7] text-neutral-900'"
  >
    <!-- ================= STICKY APP BAR (Matching Bank & Billing App Design) ================= -->
    <div 
      class="px-3 pt-2.5 pb-2 flex items-center justify-between border-b flex-shrink-0 z-20 backdrop-blur-xl transition-colors"
      :class="isDarkMode ? 'bg-black/85 border-white/10 text-white' : 'bg-white/85 border-black/10 text-neutral-900 shadow-2xs'"
    >
      <div class="flex items-center gap-2">
        <!-- Back Button -->
        <button 
          v-if="currentView !== 'stores' || activeTab !== 'order'" 
          @click="() => {
            playBeep(400, 'sine', 0.05)
            if (currentView === 'cart') currentView = 'store_detail'
            else if (currentView === 'store_detail') currentView = 'stores'
            else if (currentView === 'tracking') {
              if (activeTab === 'history') activeTab = 'history'
              else currentView = 'stores'
            } else {
              activeTab = 'order'
              currentView = 'stores'
            }
          }"
          class="w-7 h-7 rounded-full flex items-center justify-center transition-all active:scale-90 cursor-pointer shadow-sm"
          :class="isDarkMode ? 'bg-neutral-900 hover:bg-neutral-800 border border-white/10 text-neutral-200' : 'bg-neutral-100 hover:bg-neutral-200 border border-black/10 text-neutral-700'"
          title="ย้อนกลับ"
        >
          <i class="fa-solid fa-chevron-left text-[11px]"></i>
        </button>
        <button 
          v-else 
          @click="$emit('close')"
          class="w-7 h-7 rounded-full flex items-center justify-center transition-all active:scale-90 cursor-pointer shadow-sm"
          :class="isDarkMode ? 'bg-neutral-900 hover:bg-neutral-800 border border-white/10 text-neutral-200' : 'bg-neutral-100 hover:bg-neutral-200 border border-black/10 text-neutral-700'"
          title="กลับหน้าหลัก"
        >
          <i class="fa-solid fa-chevron-left text-[11px]"></i>
        </button>

        <!-- Brand Icon & Titles -->
        <div class="flex items-center gap-2">
          <div class="w-6 h-6 rounded-lg bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center text-white text-[10px] shadow-sm shadow-emerald-500/20 flex-shrink-0">
            <i class="fa-solid fa-motorcycle"></i>
          </div>
          <div class="flex flex-col text-left">
            <span class="text-[12px] font-black tracking-wider uppercase leading-none" :class="isDarkMode ? 'text-white' : 'text-neutral-900'">
              <template v-if="activeTab === 'order' && currentView === 'stores'">RIDER DELIVERY</template>
              <template v-else-if="activeTab === 'order' && currentView === 'store_detail'">{{ selectedStore?.name }}</template>
              <template v-else-if="activeTab === 'order' && currentView === 'cart'">CART / ตะกร้า</template>
              <template v-else-if="currentView === 'tracking'">TRACKING / ติดตาม</template>
              <template v-else-if="activeTab === 'history'">MY ORDERS / ประวัติ</template>
              <template v-else-if="activeTab === 'rider_work'">RIDER PORTAL</template>
            </span>
            <span class="text-[7px] text-emerald-500 font-bold uppercase tracking-widest leading-none mt-0.5">
              <template v-if="activeTab === 'rider_work'">Driver Earning Mode</template>
              <template v-else>City Express Courier</template>
            </span>
          </div>
        </div>
      </div>

      <!-- Right Close Action -->
      <button 
        @click="$emit('close')"
        class="w-7 h-7 rounded-full flex items-center justify-center transition-all active:scale-90 cursor-pointer shadow-sm"
        :class="isDarkMode ? 'bg-neutral-900 hover:bg-neutral-800 border border-white/10 text-neutral-300' : 'bg-neutral-100 hover:bg-neutral-200 border border-black/10 text-neutral-600'"
        title="ปิดแอป"
      >
        <i class="fa-solid fa-xmark text-[11px]"></i>
      </button>
    </div>

    <!-- ================= MAIN SCROLLABLE BODY ================= -->
    <div class="flex-1 overflow-y-auto px-3.5 py-3 pb-20 space-y-3 scrollbar-none">

      <!-- ================= TAB 1: ORDER / STORES ================= -->
      <template v-if="activeTab === 'order'">

        <!-- VIEW 1: STORES DIRECTORY -->
        <template v-if="currentView === 'stores'">
          
          <!-- Unified Luxury Hero Card -->
          <div 
            class="rounded-2xl p-3.5 border relative overflow-hidden transition-all shadow-md"
            :class="isDarkMode 
              ? 'bg-gradient-to-br from-neutral-900 via-neutral-900 to-neutral-950 border-white/10' 
              : 'bg-gradient-to-br from-white via-emerald-50/30 to-white border-black/10 shadow-xs'"
          >
            <!-- Soft Emerald Ambient Glow -->
            <div class="absolute -right-6 -bottom-6 w-24 h-24 rounded-full bg-emerald-500/10 blur-xl pointer-events-none"></div>

            <div class="relative z-10 space-y-1.5">
              <div class="flex items-center justify-between">
                <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[7.5px] font-bold uppercase tracking-wider bg-emerald-500/15 text-emerald-500 border border-emerald-500/20">
                  <i class="fa-solid fa-bolt text-[7px]"></i> In-Game City Delivery
                </span>
                <span class="text-[8px] font-bold text-neutral-400">
                  ค่าส่งเริ่มต้น ฿50
                </span>
              </div>

              <div>
                <h2 class="text-[13.5px] font-black tracking-tight" :class="isDarkMode ? 'text-white' : 'text-neutral-900'">
                  สั่งของด่วนในเมือง (ไรเดอร์)
                </h2>
                <p class="text-[8px] text-neutral-400 leading-relaxed mt-0.5">
                  เชื่อมต่อไรเดอร์ผู้เล่นจริงในเซิร์ฟเวอร์ สั่งสินค้าแล้วไรเดอร์จะไปรับของและนำมาส่งให้คุณถึงที่
                </p>
              </div>
            </div>
          </div>

          <!-- Segmented Filter Control -->
          <div 
            class="flex rounded-xl p-0.5 text-[8.5px] font-bold select-none border"
            :class="isDarkMode ? 'bg-neutral-900 border-white/10 text-neutral-400' : 'bg-white border-black/10 text-neutral-500 shadow-2xs'"
          >
            <button 
              @click="categoryFilter = 'all'; playBeep(500, 'sine', 0.04)"
              :class="[categoryFilter === 'all' ? (isDarkMode ? 'bg-[#2c2c2e] text-emerald-400 shadow' : 'bg-neutral-100 text-neutral-900 shadow-xs font-black') : '']"
              class="flex-1 py-1 rounded transition-all cursor-pointer text-center"
            >
              ทั้งหมด
            </button>
            <button 
              @click="categoryFilter = 'convenience'; playBeep(500, 'sine', 0.04)"
              :class="[categoryFilter === 'convenience' ? (isDarkMode ? 'bg-[#2c2c2e] text-emerald-400 shadow' : 'bg-neutral-100 text-neutral-900 shadow-xs font-black') : '']"
              class="flex-1 py-1 rounded transition-all cursor-pointer text-center"
            >
              สะดวกซื้อ
            </button>
            <button 
              @click="categoryFilter = 'food'; playBeep(500, 'sine', 0.04)"
              :class="[categoryFilter === 'food' ? (isDarkMode ? 'bg-[#2c2c2e] text-emerald-400 shadow' : 'bg-neutral-100 text-neutral-900 shadow-xs font-black') : '']"
              class="flex-1 py-1 rounded transition-all cursor-pointer text-center"
            >
              ร้านอาหาร
            </button>
            <button 
              @click="categoryFilter = 'health'; playBeep(500, 'sine', 0.04)"
              :class="[categoryFilter === 'health' ? (isDarkMode ? 'bg-[#2c2c2e] text-emerald-400 shadow' : 'bg-neutral-100 text-neutral-900 shadow-xs font-black') : '']"
              class="flex-1 py-1 rounded transition-all cursor-pointer text-center"
            >
              สุขภาพ
            </button>
          </div>

          <!-- Section Label -->
          <div class="flex justify-between items-center pt-0.5">
            <span class="text-[11px] font-black uppercase tracking-wider" :class="isDarkMode ? 'text-neutral-300' : 'text-neutral-800'">
              ร้านค้าในเมือง
            </span>
            <span class="text-[9px] text-neutral-400 font-bold">{{ filteredStores.length }} ร้าน</span>
          </div>

          <!-- Store Cards List -->
          <div class="space-y-2">
            <div 
              v-for="store in filteredStores" 
              :key="store.id"
              @click="openStore(store)"
              class="p-3 rounded-2xl border flex items-center justify-between cursor-pointer transition-all active:scale-[0.98] group"
              :class="isDarkMode 
                ? 'bg-neutral-900/90 hover:bg-neutral-850 border-white/5 hover:border-emerald-500/30 shadow-xs' 
                : 'bg-white hover:bg-neutral-50/90 border-black/10 hover:border-emerald-500/30 shadow-2xs'"
            >
              <div class="flex items-center gap-3 min-w-0 flex-1 pr-2">
                <!-- Store Icon Gradient Box -->
                <div 
                  class="w-10 h-10 rounded-xl flex items-center justify-center text-white text-sm flex-shrink-0 shadow-sm transition-transform group-hover:scale-105"
                  :class="['bg-gradient-to-tr', store.gradient || 'from-emerald-500 to-teal-600']"
                >
                  <i :class="store.icon || 'fa-solid fa-store'"></i>
                </div>

                <div class="flex flex-col min-w-0">
                  <div class="flex items-center gap-1.5">
                    <span class="text-[12px] font-black truncate leading-tight group-hover:text-emerald-500 transition-colors" :class="isDarkMode ? 'text-white' : 'text-neutral-900'">
                      {{ store.name }}
                    </span>
                  </div>
                  <span class="text-[8.5px] text-neutral-400 font-medium truncate mt-0.5">
                    {{ store.categoryLabel || store.category }} · {{ store.items?.length || 0 }} เมนู
                  </span>
                  
                  <div class="mt-1 flex items-center gap-1.5">
                    <span class="inline-flex items-center gap-1 px-1.5 py-0.2 rounded-md text-[8px] font-black bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                      <i class="fa-solid fa-motorcycle text-[7px]"></i> ค่าส่ง ฿{{ store.deliveryFee || 50 }}
                    </span>
                    <span class="text-[7.5px] text-neutral-400 truncate">
                      {{ store.location || 'Los Santos' }}
                    </span>
                  </div>
                </div>
              </div>

              <!-- Chevron -->
              <div class="text-neutral-400 group-hover:text-emerald-500 group-hover:translate-x-0.5 transition-all flex-shrink-0">
                <i class="fa-solid fa-chevron-right text-[10px]"></i>
              </div>
            </div>
          </div>
        </template>

        <!-- VIEW 2: STORE MENU -->
        <template v-else-if="currentView === 'store_detail'">
          <!-- Store Header Card -->
          <div 
            class="rounded-2xl p-3.5 border flex items-center justify-between shadow-xs"
            :class="isDarkMode ? 'bg-neutral-900/90 border-white/10' : 'bg-white border-black/10'"
          >
            <div class="flex items-center gap-2.5">
              <div 
                class="w-9 h-9 rounded-xl flex items-center justify-center text-white text-sm shadow-sm"
                :class="['bg-gradient-to-tr', selectedStore?.gradient || 'from-emerald-500 to-teal-500']"
              >
                <i :class="selectedStore?.icon || 'fa-solid fa-store'"></i>
              </div>
              <div class="flex flex-col">
                <span class="text-[12px] font-black" :class="isDarkMode ? 'text-white' : 'text-neutral-900'">{{ selectedStore?.name }}</span>
                <span class="text-[8px] text-neutral-400 font-medium">{{ selectedStore?.categoryLabel || selectedStore?.category }} · ค่าส่ง ฿{{ selectedStore?.deliveryFee || 50 }}</span>
              </div>
            </div>

            <!-- Set GPS Waypoint -->
            <button 
              @click="setWaypoint(selectedStore?.name, selectedStore?.coords)"
              class="px-2.5 py-1 rounded-xl text-[8.5px] font-bold bg-blue-500/15 text-blue-500 border border-blue-500/25 flex items-center gap-1 active:scale-90 transition-all cursor-pointer shadow-xs"
              title="ปักหมุด GPS ร้านนี้"
            >
              <i class="fa-solid fa-location-arrow text-[7.5px]"></i> GPS ร้าน
            </button>
          </div>

          <!-- Section Label -->
          <div class="flex justify-between items-center pt-0.5">
            <span class="text-[11px] font-black uppercase tracking-wider" :class="isDarkMode ? 'text-neutral-300' : 'text-neutral-800'">
              รายการเมนู
            </span>
            <span class="text-[9px] text-neutral-400 font-bold">{{ selectedStore?.items?.length || 0 }} เมนู</span>
          </div>

          <!-- 2-Column Menu Grid -->
          <div class="grid grid-cols-2 gap-2">
            <div 
              v-for="item in (selectedStore?.items || [])" 
              :key="item.id"
              class="p-3 rounded-2xl border flex flex-col justify-between transition-all relative"
              :class="[
                getItemQty(selectedStore.id, item.id) > 0
                  ? (isDarkMode ? 'bg-neutral-900 border-emerald-500/70 shadow-sm shadow-emerald-500/10' : 'bg-white border-emerald-500/70 shadow-xs')
                  : (isDarkMode ? 'bg-neutral-900/80 border-white/5 hover:border-white/10' : 'bg-white border-black/10 shadow-2xs')
              ]"
            >
              <div class="flex items-center justify-between text-emerald-500 pb-1">
                <i :class="[item.icon || 'fa-solid fa-utensils', 'text-base opacity-90']"></i>
                <span class="text-[11.5px] font-black text-emerald-500">฿{{ item.price }}</span>
              </div>

              <!-- Name & Desc -->
              <div class="my-1.5 flex flex-col">
                <span class="text-[10.5px] font-black leading-tight" :class="isDarkMode ? 'text-white' : 'text-neutral-900'">
                  {{ item.name }}
                </span>
                <span class="text-[7.5px] text-neutral-400 mt-0.5 line-clamp-2">
                  {{ item.desc }}
                </span>
              </div>

              <!-- Counter pill [- qty +] or plus button -->
              <div class="pt-1 flex items-center justify-end">
                <div 
                  v-if="getItemQty(selectedStore.id, item.id) > 0"
                  class="flex items-center gap-1.5 px-2 py-0.5 rounded-full border"
                  :class="isDarkMode ? 'bg-neutral-800 border-white/10' : 'bg-neutral-100 border-black/10'"
                >
                  <button 
                    @click.stop="updateCartQty(selectedStore.id, item, -1)"
                    class="w-4 h-4 rounded-full flex items-center justify-center text-neutral-400 hover:text-white font-bold active:scale-90 text-[10px] cursor-pointer"
                  >
                    -
                  </button>
                  <span class="text-[10px] font-black px-1" :class="isDarkMode ? 'text-white' : 'text-neutral-900'">
                    {{ getItemQty(selectedStore.id, item.id) }}
                  </span>
                  <button 
                    @click.stop="updateCartQty(selectedStore.id, item, 1)"
                    class="w-4 h-4 rounded-full flex items-center justify-center text-neutral-400 hover:text-white font-bold active:scale-90 text-[10px] cursor-pointer"
                  >
                    +
                  </button>
                </div>

                <button 
                  v-else
                  @click.stop="updateCartQty(selectedStore.id, item, 1)"
                  class="w-6 h-6 rounded-lg text-emerald-500 flex items-center justify-center active:scale-90 transition-all cursor-pointer border"
                  :class="isDarkMode ? 'bg-neutral-800 border-white/5 hover:bg-emerald-500 hover:text-white' : 'bg-neutral-100 border-black/5 hover:bg-emerald-500 hover:text-white'"
                >
                  <i class="fa-solid fa-plus text-[9px]"></i>
                </button>
              </div>
            </div>
          </div>

          <!-- Floating Dock Cart Button -->
          <Transition name="fade">
            <div 
              v-if="currentStoreCartCount > 0"
              class="fixed bottom-14 left-0 right-0 px-5 z-30 pointer-events-auto"
            >
              <div 
                @click="currentView = 'cart'; playBeep(520, 'sine', 0.05)"
                class="w-full py-2.5 px-3.5 rounded-2xl flex items-center justify-between text-white shadow-xl cursor-pointer active:scale-[0.98] transition-all bg-gradient-to-r from-emerald-500 to-green-600 shadow-emerald-500/25 border border-emerald-400/30"
              >
                <div class="flex items-center gap-2">
                  <div class="w-5 h-5 rounded-lg bg-black/25 flex items-center justify-center text-[10px] font-black text-white">
                    {{ currentStoreCartCount }}
                  </div>
                  <span class="text-[11.5px] font-black tracking-tight">ดูสรุปตะกร้าสินค้า</span>
                </div>

                <span class="text-[12.5px] font-black tracking-tight">
                  ฿{{ currentStoreCartTotal }}
                </span>
              </div>
            </div>
          </Transition>
        </template>

        <!-- VIEW 3: CART / CHECKOUT -->
        <template v-else-if="currentView === 'cart'">
          <!-- Store Card -->
          <div 
            class="p-3 rounded-2xl border flex items-center gap-2.5 shadow-xs"
            :class="isDarkMode ? 'bg-neutral-900 border-white/10' : 'bg-white border-black/10'"
          >
            <div 
              class="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs shadow-sm"
              :class="['bg-gradient-to-tr', selectedStore?.gradient || 'from-emerald-500 to-teal-500']"
            >
              <i :class="selectedStore?.icon || 'fa-solid fa-store'"></i>
            </div>
            <div class="flex flex-col">
              <span class="text-[11.5px] font-black" :class="isDarkMode ? 'text-white' : 'text-neutral-900'">{{ selectedStore?.name }}</span>
              <span class="text-[8px] text-neutral-400">{{ cartItemList.length }} เมนู · {{ currentStoreCartCount }} ชิ้น</span>
            </div>
          </div>

          <!-- Receipt Summary Card -->
          <div 
            class="p-3.5 rounded-2xl border space-y-2.5 shadow-xs"
            :class="isDarkMode ? 'bg-neutral-900 border-white/10' : 'bg-white border-black/10'"
          >
            <span class="text-[11px] font-black tracking-wider uppercase block" :class="isDarkMode ? 'text-neutral-300' : 'text-neutral-800'">
              สรุปรายการสั่งซื้อ
            </span>

            <div class="space-y-1.5 text-[9.5px]">
              <div 
                v-for="item in cartItemList" 
                :key="item.id"
                class="flex justify-between items-center"
              >
                <div class="flex items-center gap-1.5" :class="isDarkMode ? 'text-neutral-300' : 'text-neutral-700'">
                  <span class="font-bold text-neutral-400 text-[8.5px]">{{ item.qty }}×</span>
                  <span class="font-medium">{{ item.name }}</span>
                </div>
                <span class="font-bold" :class="isDarkMode ? 'text-neutral-200' : 'text-neutral-900'">฿{{ item.itemTotal }}</span>
              </div>
            </div>

            <div class="border-t my-1" :class="isDarkMode ? 'border-white/5' : 'border-black/5'"></div>

            <div class="space-y-1 text-[9px]" :class="isDarkMode ? 'text-neutral-400' : 'text-neutral-500'">
              <div class="flex justify-between items-center">
                <span>ราคาสินค้า</span>
                <span class="font-bold" :class="isDarkMode ? 'text-neutral-200' : 'text-neutral-800'">฿{{ currentStoreCartSubtotal }}</span>
              </div>
              <div class="flex justify-between items-center">
                <span>ค่าบริการจัดส่ง</span>
                <span class="font-bold" :class="isDarkMode ? 'text-neutral-200' : 'text-neutral-800'">฿{{ selectedStore?.deliveryFee || 50 }}</span>
              </div>
            </div>

            <div class="border-t my-1" :class="isDarkMode ? 'border-white/5' : 'border-black/5'"></div>

            <div class="flex justify-between items-center pt-0.5">
              <span class="text-[11.5px] font-black" :class="isDarkMode ? 'text-white' : 'text-neutral-900'">ยอดรวมสุทธิ</span>
              <span class="text-[13.5px] font-black text-emerald-500">฿{{ currentStoreCartTotal }}</span>
            </div>
          </div>

          <!-- Payment Options -->
          <div 
            class="p-3.5 rounded-2xl border space-y-2 shadow-xs"
            :class="isDarkMode ? 'bg-neutral-900 border-white/10' : 'bg-white border-black/10'"
          >
            <span class="text-[11px] font-black tracking-wider uppercase block" :class="isDarkMode ? 'text-neutral-300' : 'text-neutral-800'">
              วิธีชำระเงิน
            </span>

            <div class="space-y-1.5">
              <!-- Cash -->
              <div 
                @click="paymentMethod = 'cash'; playBeep(520, 'sine', 0.04)"
                class="p-2.5 rounded-xl border flex items-center justify-between cursor-pointer transition-all active:scale-[0.99]"
                :class="[
                  paymentMethod === 'cash' 
                    ? (isDarkMode ? 'border-emerald-500/80 bg-emerald-500/10' : 'border-emerald-500/80 bg-emerald-50/50')
                    : (isDarkMode ? 'bg-neutral-850/60 border-white/5' : 'bg-neutral-50 border-black/5')
                ]"
              >
                <div class="flex items-center gap-2.5">
                  <div class="w-7 h-7 rounded-lg flex items-center justify-center text-xs" :class="isDarkMode ? 'bg-neutral-800 text-neutral-300' : 'bg-neutral-200 text-neutral-700'">
                    <i class="fa-solid fa-money-bill-wave"></i>
                  </div>
                  <div class="flex flex-col">
                    <span class="text-[10.5px] font-bold" :class="isDarkMode ? 'text-white' : 'text-neutral-900'">เงินสด (Cash)</span>
                    <span class="text-[8px] text-neutral-400">จ่ายตอนรับของกับไรเดอร์</span>
                  </div>
                </div>
                <div class="w-4 h-4 rounded-full border flex items-center justify-center" :class="paymentMethod === 'cash' ? 'border-emerald-500' : 'border-neutral-500'">
                  <div v-if="paymentMethod === 'cash'" class="w-2 h-2 rounded-full bg-emerald-500"></div>
                </div>
              </div>

              <!-- Bank Transfer -->
              <div 
                @click="paymentMethod = 'bank'; playBeep(520, 'sine', 0.04)"
                class="p-2.5 rounded-xl border flex items-center justify-between cursor-pointer transition-all active:scale-[0.99]"
                :class="[
                  paymentMethod === 'bank' 
                    ? (isDarkMode ? 'border-emerald-500/80 bg-emerald-500/10' : 'border-emerald-500/80 bg-emerald-50/50')
                    : (isDarkMode ? 'bg-neutral-850/60 border-white/5' : 'bg-neutral-50 border-black/5')
                ]"
              >
                <div class="flex items-center gap-2.5">
                  <div class="w-7 h-7 rounded-lg flex items-center justify-center text-xs" :class="isDarkMode ? 'bg-neutral-800 text-emerald-400' : 'bg-emerald-100 text-emerald-600'">
                    <i class="fa-solid fa-credit-card"></i>
                  </div>
                  <div class="flex flex-col">
                    <span class="text-[10.5px] font-bold" :class="isDarkMode ? 'text-white' : 'text-neutral-900'">โอนผ่านธนาคาร</span>
                    <span class="text-[8px] text-neutral-400">หักจากบัญชีธนาคารในเกม (คงเหลือ ฿{{ bankBalance.toLocaleString() }})</span>
                  </div>
                </div>
                <div class="w-4 h-4 rounded-full border flex items-center justify-center" :class="paymentMethod === 'bank' ? 'border-emerald-500' : 'border-neutral-500'">
                  <div v-if="paymentMethod === 'bank'" class="w-2 h-2 rounded-full bg-emerald-500"></div>
                </div>
              </div>
            </div>
          </div>

          <!-- Checkout Confirm Button -->
          <div class="pt-1">
            <button 
              @click="placeOrder"
              :disabled="isSubmitting"
              class="w-full bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 text-white py-3 px-4 rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/25 font-black text-[12.5px] active:scale-[0.98] transition-all cursor-pointer border border-emerald-400/30 disabled:opacity-60"
            >
              <i v-if="isSubmitting" class="fa-solid fa-circle-notch animate-spin text-xs"></i>
              <span>{{ isSubmitting ? 'กำลังส่งคำสั่งซื้อ...' : (paymentMethod === 'bank' ? 'ยืนยันชำระผ่านธนาคาร' : 'ยืนยันสั่งซื้อเงินสด') }}</span>
              <span>฿{{ currentStoreCartTotal }}</span>
            </button>
          </div>
        </template>

      </template>

      <!-- ================= TRACKING VIEW (ORDER TIMELINE) ================= -->
      <template v-if="currentView === 'tracking'">
        <div v-if="!trackingOrder" class="p-8 text-center space-y-3">
          <div class="w-12 h-12 rounded-full bg-neutral-800/60 text-neutral-400 mx-auto flex items-center justify-center text-xl">
            <i class="fa-solid fa-receipt opacity-40"></i>
          </div>
          <p class="text-[11px] font-bold" :class="isDarkMode ? 'text-neutral-300' : 'text-neutral-700'">ไม่พบข้อมูลการติดตามออเดอร์</p>
          <button 
            @click="currentView = 'stores'; activeTab = 'order'"
            class="px-4 py-2 rounded-xl bg-emerald-500 text-white text-[10px] font-black shadow-md shadow-emerald-500/20 active:scale-95 transition-all cursor-pointer"
          >
            เลือกสั่งสินค้าในเมือง
          </button>
        </div>

        <template v-else>
          <!-- Status Alert Header Card -->
          <div 
            class="rounded-2xl p-3.5 border transition-all shadow-xs"
            :class="isDarkMode ? 'bg-neutral-900 border-white/10' : 'bg-white border-black/10'"
          >
            <div class="flex items-center justify-between">
              <div 
                class="flex items-center gap-1.5 text-[9.5px] font-black"
                :class="trackingOrder.status === 'delivered' ? 'text-emerald-500' : (trackingOrder.status === 'cancelled' ? 'text-rose-500' : 'text-amber-500')"
              >
                <span 
                  class="w-2 h-2 rounded-full"
                  :class="trackingOrder.status === 'delivered' ? 'bg-emerald-500' : (trackingOrder.status === 'cancelled' ? 'bg-rose-500' : 'bg-amber-500 animate-pulse')"
                ></span>
                <span>{{ trackingOrder.statusText }}</span>
              </div>
              <span class="text-[8px] font-bold text-neutral-400">{{ trackingOrder.id }}</span>
            </div>

            <h3 class="text-[13.5px] font-black tracking-tight mt-1" :class="isDarkMode ? 'text-white' : 'text-neutral-900'">
              {{ trackingOrder.storeName }}
            </h3>

            <span class="text-[8.5px] text-neutral-400 font-medium block mt-0.5">
              {{ trackingOrder.items?.length || 0 }} เมนู · ยอดรวม ฿{{ trackingOrder.totalPrice }} · {{ trackingOrder.paymentLabel }}
            </span>
          </div>

          <!-- Vertical Timeline Stepper Card -->
          <div 
            v-if="trackingOrder.status !== 'cancelled'"
            class="p-4 rounded-2xl border shadow-xs"
            :class="isDarkMode ? 'bg-neutral-900 border-white/10' : 'bg-white border-black/10'"
          >
            <div class="relative space-y-3.5">
              <!-- Timeline Line -->
              <div 
                class="absolute left-[9px] top-2 bottom-2 w-0.5"
                :class="isDarkMode ? 'bg-neutral-800' : 'bg-neutral-200'"
              ></div>

              <div 
                v-for="(st, idx) in steps" 
                :key="st.key"
                class="relative flex items-center gap-3"
              >
                <!-- Step Dot -->
                <div 
                  class="w-5 h-5 rounded-full flex items-center justify-center text-[9px] z-10 transition-all"
                  :class="[
                    getStepIndex(trackingOrder.status) >= idx 
                      ? 'bg-emerald-500 text-white shadow-xs shadow-emerald-500/30' 
                      : (isDarkMode ? 'bg-neutral-800 text-neutral-500 border border-white/5' : 'bg-neutral-100 text-neutral-400 border border-black/5')
                  ]"
                >
                  <i v-if="getStepIndex(trackingOrder.status) >= idx" class="fa-solid fa-check"></i>
                  <div v-else class="w-1.5 h-1.5 rounded-full bg-neutral-400"></div>
                </div>

                <!-- Step Label -->
                <div class="flex flex-col leading-tight">
                  <span 
                    class="text-[10.5px] font-bold transition-colors"
                    :class="[
                      getStepIndex(trackingOrder.status) === idx
                        ? 'text-emerald-500 font-black'
                        : (getStepIndex(trackingOrder.status) > idx ? (isDarkMode ? 'text-neutral-300' : 'text-neutral-800') : 'text-neutral-400')
                    ]"
                  >
                    {{ st.label }}
                  </span>
                  <span v-if="getStepIndex(trackingOrder.status) === idx" class="text-[7.5px] text-neutral-400 mt-0.5">
                    {{ st.desc }}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <!-- Rider Profile Card (When accepted by a real player rider) -->
          <div 
            v-if="trackingOrder.status !== 'pending' && trackingOrder.status !== 'cancelled' && trackingOrder.riderName && trackingOrder.riderName !== 'รอไรเดอร์รับงาน'"
            class="p-3 rounded-2xl border flex items-center justify-between shadow-xs"
            :class="isDarkMode ? 'bg-neutral-900 border-white/10' : 'bg-white border-black/10'"
          >
            <div class="flex items-center gap-2.5">
              <div class="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-500 flex items-center justify-center text-white text-sm shadow-sm">
                <i class="fa-solid fa-motorcycle"></i>
              </div>
              <div class="flex flex-col">
                <div class="flex items-center gap-1.5">
                  <span class="text-[11px] font-black" :class="isDarkMode ? 'text-white' : 'text-neutral-900'">{{ trackingOrder.riderName }}</span>
                  <span v-if="trackingOrder.riderRating && trackingOrder.riderRating !== '-'" class="text-[7px] bg-emerald-500/15 text-emerald-500 border border-emerald-500/30 px-1.5 py-0.2 rounded-full font-bold">
                    ★ {{ trackingOrder.riderRating }}
                  </span>
                </div>
                <span class="text-[8px] text-neutral-400">ไรเดอร์จัดส่ง · {{ trackingOrder.riderPhone || 'ไม่มีเบอร์' }}</span>
              </div>
            </div>

            <div class="flex items-center gap-1.5">
              <!-- Chat Rider -->
              <button 
                v-if="trackingOrder.riderPhone"
                @click="$emit('open-chat', { name: trackingOrder.riderName, phone: trackingOrder.riderPhone })"
                class="w-7 h-7 rounded-lg flex items-center justify-center text-xs active:scale-90 transition-all cursor-pointer border"
                :class="isDarkMode ? 'bg-neutral-800 hover:bg-neutral-700 text-emerald-400 border-white/5' : 'bg-neutral-100 hover:bg-neutral-200 text-emerald-600 border-black/5'"
                title="แชทกับไรเดอร์"
              >
                <i class="fa-solid fa-comment"></i>
              </button>
              <!-- Call Rider -->
              <button 
                v-if="trackingOrder.riderPhone"
                @click="$emit('call', trackingOrder.riderPhone)"
                class="w-7 h-7 rounded-lg flex items-center justify-center text-xs active:scale-90 transition-all cursor-pointer border"
                :class="isDarkMode ? 'bg-neutral-800 hover:bg-neutral-700 text-green-400 border-white/5' : 'bg-neutral-100 hover:bg-neutral-200 text-green-600 border-black/5'"
                title="โทรหาไรเดอร์"
              >
                <i class="fa-solid fa-phone"></i>
              </button>
              <!-- GPS Store -->
              <button 
                @click="setWaypoint(trackingOrder.storeName, trackingOrder.storeCoords)"
                class="w-7 h-7 rounded-lg flex items-center justify-center text-xs active:scale-90 transition-all cursor-pointer border"
                :class="isDarkMode ? 'bg-neutral-800 hover:bg-neutral-700 text-blue-400 border-white/5' : 'bg-neutral-100 hover:bg-neutral-200 text-blue-600 border-black/5'"
                title="ดู GPS ตำแหน่งร้านค้า"
              >
                <i class="fa-solid fa-location-dot"></i>
              </button>
            </div>
          </div>

          <!-- Pending Waiting Card -->
          <div 
            v-if="trackingOrder.status === 'pending'"
            class="p-3.5 rounded-2xl border space-y-2 text-center"
            :class="isDarkMode ? 'bg-neutral-900 border-amber-500/20' : 'bg-amber-50/50 border-amber-200/80'"
          >
            <div class="flex items-center justify-center gap-2 text-amber-500 text-[10.5px] font-black">
              <i class="fa-solid fa-tower-broadcast animate-pulse"></i>
              <span>กำลังจับคู่ไรเดอร์ในเมือง...</span>
            </div>
            <p class="text-[8px] text-neutral-400 leading-relaxed">
              ออเดอร์นี้ถูกส่งไปยังไรเดอร์ที่ออนไลน์อยู่ในเซิร์ฟเวอร์แล้ว เมื่อไรเดอร์กดรับงาน ข้อมูลและพิกัดจะอัปเดตทันที
            </p>
            <button 
              @click="cancelOrder(trackingOrder)"
              class="w-full py-2 px-3 rounded-xl text-[9.5px] font-bold border flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition-all bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 border-rose-500/30 mt-1"
            >
              <i class="fa-solid fa-ban text-[9px]"></i>
              <span>ยกเลิกคำสั่งซื้อ (คืนเงิน)</span>
            </button>
          </div>

          <!-- Cancelled Card -->
          <div 
            v-else-if="trackingOrder.status === 'cancelled'"
            class="p-3.5 rounded-2xl border text-center space-y-2"
            :class="isDarkMode ? 'bg-neutral-900 border-rose-500/20' : 'bg-rose-50 border-rose-200'"
          >
            <div class="text-rose-500 text-[11px] font-black">
              <i class="fa-solid fa-circle-xmark mr-1"></i> คำสั่งซื้อนี้ถูกยกเลิกแล้ว
            </div>
            <p class="text-[8px] text-neutral-400">
              หากชำระผ่านธนาคาร เงินจะถูกโอนคืนเข้าบัญชีเรียบร้อยแล้ว
            </p>
            <button 
              @click="currentView = 'stores'; activeTab = 'order'"
              class="w-full py-2 px-3 rounded-xl text-[10px] font-black bg-neutral-800 hover:bg-neutral-700 text-white active:scale-95 transition-all cursor-pointer mt-1"
            >
              สั่งซื้อสินค้าใหม่อีกครั้ง
            </button>
          </div>

          <!-- Ordered Items Summary -->
          <div 
            class="p-3.5 rounded-2xl border space-y-2 shadow-xs"
            :class="isDarkMode ? 'bg-neutral-900 border-white/10' : 'bg-white border-black/10'"
          >
            <span class="text-[10.5px] font-black tracking-wider uppercase block" :class="isDarkMode ? 'text-neutral-300' : 'text-neutral-800'">
              รายการสินค้า
            </span>

            <div class="space-y-1 text-[9px]">
              <div 
                v-for="it in trackingOrder.items" 
                :key="it.id"
                class="flex justify-between items-center"
              >
                <div class="flex items-center gap-1.5" :class="isDarkMode ? 'text-neutral-300' : 'text-neutral-700'">
                  <span class="font-bold text-neutral-400 text-[8px]">{{ it.qty }}×</span>
                  <span class="font-medium">{{ it.name }}</span>
                </div>
                <span class="font-bold" :class="isDarkMode ? 'text-neutral-200' : 'text-neutral-900'">฿{{ it.itemTotal }}</span>
              </div>
              <div class="flex justify-between items-center text-neutral-400 pt-0.5">
                <span>ค่าบริการจัดส่ง</span>
                <span class="font-bold">฿{{ trackingOrder.deliveryFee }}</span>
              </div>
            </div>

            <div class="border-t my-1" :class="isDarkMode ? 'border-white/5' : 'border-black/5'"></div>

            <div class="flex justify-between items-center pt-0.5">
              <span class="text-[11px] font-black" :class="isDarkMode ? 'text-white' : 'text-neutral-900'">ยอดรวมทั้งหมด</span>
              <span class="text-[12.5px] font-black text-emerald-500">฿{{ trackingOrder.totalPrice }}</span>
            </div>
          </div>

          <!-- Order Completed / Order Again -->
          <div v-if="trackingOrder.status === 'delivered'" class="pt-1">
            <button 
              @click="currentView = 'stores'; activeTab = 'order'"
              class="w-full bg-gradient-to-r from-emerald-500 to-green-600 text-white py-2.5 px-3 rounded-xl text-[11px] font-black shadow-md shadow-emerald-500/25 active:scale-95 transition-all cursor-pointer text-center"
            >
              สั่งซื้อสินค้าใหม่อีกครั้ง
            </button>
          </div>
        </template>
      </template>

      <!-- ================= TAB 2: ORDER HISTORY ================= -->
      <template v-else-if="activeTab === 'history'">
        <div class="flex justify-between items-center pt-0.5">
          <span class="text-[11px] font-black uppercase tracking-wider" :class="isDarkMode ? 'text-neutral-300' : 'text-neutral-800'">
            ประวัติการสั่งซื้อ
          </span>
          <span class="text-[9px] text-neutral-400 font-bold">{{ orders.length }} รายการ</span>
        </div>

        <div v-if="orders.length === 0" class="text-center py-12 text-neutral-400 space-y-2">
          <i class="fa-solid fa-receipt text-3xl opacity-30"></i>
          <p class="text-[10.5px] font-bold">ยังไม่มีรายการสั่งซื้อ</p>
          <p class="text-[8px] text-neutral-500">คุณสามารถเลือกสั่งซื้อของจากร้านสะดวกซื้อและร้านอาหารในเมืองได้</p>
          <button 
            @click="activeTab = 'order'; currentView = 'stores'"
            class="px-3.5 py-1.5 rounded-xl text-[9.5px] font-black bg-emerald-500 text-white shadow-md active:scale-95 transition-all cursor-pointer mt-1"
          >
            เลือกดูร้านค้า
          </button>
        </div>

        <div v-else class="space-y-2">
          <div 
            v-for="order in orders" 
            :key="order.id"
            @click="openTracking(order)"
            class="p-3.5 rounded-2xl border cursor-pointer transition-all active:scale-[0.98] group"
            :class="isDarkMode 
              ? 'bg-neutral-900/90 hover:bg-neutral-850 border-white/5 hover:border-emerald-500/30 shadow-xs' 
              : 'bg-white hover:bg-neutral-50/90 border-black/10 hover:border-emerald-500/30 shadow-2xs'"
          >
            <div class="flex justify-between items-start">
              <div class="flex items-center gap-2.5">
                <div class="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 flex items-center justify-center text-xs">
                  <i class="fa-solid fa-basket-shopping"></i>
                </div>
                <div class="flex flex-col">
                  <span class="text-[11.5px] font-black group-hover:text-emerald-500 transition-colors" :class="isDarkMode ? 'text-white' : 'text-neutral-900'">
                    {{ order.storeName }}
                  </span>
                  <span class="text-[8px] text-neutral-400 font-medium">
                    {{ order.timestamp }} · {{ order.items?.length || 0 }} เมนู ({{ order.itemsCount || 0 }} ชิ้น)
                  </span>
                </div>
              </div>

              <span 
                class="px-2 py-0.5 rounded-full text-[8px] font-black"
                :class="[
                  order.status === 'delivered' 
                    ? 'bg-emerald-500/15 text-emerald-500 border border-emerald-500/30' 
                    : (order.status === 'cancelled' ? 'bg-rose-500/15 text-rose-500 border border-rose-500/30' : 'bg-amber-500/15 text-amber-500 border border-amber-500/30 animate-pulse')
                ]"
              >
                {{ order.statusText }}
              </span>
            </div>

            <div class="border-t mt-2 pt-1.5 flex justify-between items-center" :class="isDarkMode ? 'border-white/5' : 'border-black/5'">
              <span class="text-[8.5px] text-neutral-400">ยอดชำระ</span>
              <div class="flex items-center gap-1.5">
                <span class="text-[11.5px] font-black text-emerald-500">฿{{ order.totalPrice }}</span>
                <i class="fa-solid fa-chevron-right text-[8px] text-neutral-400 group-hover:translate-x-0.5 transition-transform"></i>
              </div>
            </div>
          </div>
        </div>
      </template>

      <!-- ================= TAB 3: RIDER WORK MODE ================= -->
      <template v-else-if="activeTab === 'rider_work'">
        <!-- Driver Profile & Status Card -->
        <div 
          class="p-3.5 rounded-2xl border space-y-3 shadow-md"
          :class="isDarkMode ? 'bg-neutral-900/90 border-white/10' : 'bg-white border-black/10 shadow-xs'"
        >
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2.5">
              <div class="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center text-white text-sm shadow-sm">
                <i class="fa-solid fa-motorcycle"></i>
              </div>
              <div class="flex flex-col">
                <div class="flex items-center gap-1.5">
                  <span class="text-[11px] font-black" :class="isDarkMode ? 'text-white' : 'text-neutral-900'">{{ playerName || 'ผู้เล่น' }}</span>
                  <span class="text-[7.5px] bg-emerald-500/15 text-emerald-500 border border-emerald-500/30 px-1.5 py-0.2 rounded-full font-black">
                    ★ {{ riderRating }}
                  </span>
                </div>
                <span class="text-[8px] font-medium" :class="riderIsOnline ? 'text-emerald-500' : 'text-neutral-400'">
                  ● {{ riderIsOnline ? 'เปิดรับงานส่งของ (Online)' : 'พักงานชั่วคราว (Offline)' }}
                </span>
              </div>
            </div>

            <!-- Duty Toggle Switch -->
            <label class="relative inline-flex items-center cursor-pointer select-none">
              <input type="checkbox" v-model="riderIsOnline" @change="toggleRiderDuty" class="sr-only peer">
              <div :class="['w-9 h-5 rounded-full peer peer-checked:bg-emerald-500 peer-checked:after:translate-x-4 after:content-[\'\'] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all after:shadow-sm', isDarkMode ? 'bg-neutral-800' : 'bg-neutral-300']"></div>
            </label>
          </div>

          <!-- Stats Grid -->
          <div class="grid grid-cols-3 gap-2 pt-1 border-t" :class="isDarkMode ? 'border-white/5' : 'border-black/5'">
            <div class="p-2 rounded-xl text-center" :class="isDarkMode ? 'bg-neutral-800/50' : 'bg-neutral-50'">
              <span class="text-[7.5px] text-neutral-400 block font-medium">รายได้วันนี้</span>
              <span class="text-[11.5px] font-black text-emerald-500">฿{{ riderEarnings }}</span>
            </div>
            <div class="p-2 rounded-xl text-center" :class="isDarkMode ? 'bg-neutral-800/50' : 'bg-neutral-50'">
              <span class="text-[7.5px] text-neutral-400 block font-medium">ส่งสำเร็จ</span>
              <span class="text-[11.5px] font-black" :class="isDarkMode ? 'text-white' : 'text-neutral-900'">{{ riderCompletedJobs }} งาน</span>
            </div>
            <div class="p-2 rounded-xl text-center" :class="isDarkMode ? 'bg-neutral-800/50' : 'bg-neutral-50'">
              <span class="text-[7.5px] text-neutral-400 block font-medium">ค่าส่งเฉลี่ย</span>
              <span class="text-[11.5px] font-black text-amber-500">฿50</span>
            </div>
          </div>
        </div>

        <!-- Active Rider Task (When handling delivery) -->
        <div 
          v-if="riderCurrentJob && riderCurrentJob.status !== 'delivered' && riderCurrentJob.status !== 'cancelled'"
          class="p-3.5 rounded-2xl border-2 border-emerald-500 space-y-2.5 shadow-md"
          :class="isDarkMode ? 'bg-neutral-900' : 'bg-white'"
        >
          <div class="flex items-center justify-between">
            <span class="text-[9.5px] font-black uppercase tracking-wider text-emerald-500 flex items-center gap-1.5">
              <i class="fa-solid fa-circle-dot text-[8px] animate-pulse"></i> งานที่คุณกำลังจัดส่ง
            </span>
            <span class="px-2 py-0.5 rounded-full text-[8px] font-black bg-emerald-500/15 text-emerald-500 border border-emerald-500/30">
              {{ riderCurrentJob.statusText }}
            </span>
          </div>

          <div class="flex items-center justify-between">
            <div class="flex flex-col">
              <span class="text-[11.5px] font-black" :class="isDarkMode ? 'text-white' : 'text-neutral-900'">{{ riderCurrentJob.storeName }}</span>
              <span class="text-[8px] text-neutral-400">ลูกค้า: {{ riderCurrentJob.customerName }}</span>
            </div>
            <div class="flex items-center gap-1">
              <button 
                v-if="riderCurrentJob.customerPhone"
                @click="$emit('open-chat', { name: riderCurrentJob.customerName, phone: riderCurrentJob.customerPhone })"
                class="px-2 py-1 rounded-lg text-[8.5px] font-bold bg-neutral-800 text-emerald-400 border border-white/5 active:scale-90 transition-all cursor-pointer shadow-xs"
                title="แชทกับลูกค้า"
              >
                <i class="fa-solid fa-comment text-[7.5px]"></i> แชท
              </button>
              <button 
                @click="setWaypoint(riderCurrentJob.storeName, riderCurrentJob.storeCoords)"
                class="px-2 py-1 rounded-lg text-[8.5px] font-bold bg-blue-500 text-white flex items-center gap-1 active:scale-90 transition-all cursor-pointer shadow-xs"
              >
                <i class="fa-solid fa-location-arrow text-[7.5px]"></i> GPS ร้าน
              </button>
            </div>
          </div>

          <div class="p-2 rounded-xl text-[9px] space-y-1" :class="isDarkMode ? 'bg-neutral-800/60' : 'bg-neutral-50'">
            <span class="text-[7.5px] font-bold text-neutral-400 uppercase tracking-wider block">รายการที่ต้องซื้อ:</span>
            <div v-for="it in riderCurrentJob.items" :key="it.id" class="flex justify-between font-medium">
              <span>✓ {{ it.name }}</span>
              <span class="font-bold">x {{ it.qty }}</span>
            </div>
          </div>

          <div class="flex justify-between items-center text-[9.5px]">
            <span class="text-neutral-400">รายได้ที่จะได้รับ:</span>
            <span class="font-black text-emerald-500 text-[12.5px]">+฿{{ riderCurrentJob.deliveryFee || 50 }}</span>
          </div>

          <button 
            @click="progressJob(riderCurrentJob)"
            class="w-full bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 text-white py-2.5 px-3 rounded-xl text-[10.5px] font-black shadow-md shadow-emerald-500/25 active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-1.5"
          >
            <i class="fa-solid fa-circle-check"></i>
            <span v-if="riderCurrentJob.status === 'accepted'">ถึงร้านค้าแล้ว (เริ่มซื้อของ)</span>
            <span v-else-if="riderCurrentJob.status === 'buying'">ซื้อของครบแล้ว (เริ่มไปส่งลูกค้า)</span>
            <span v-else-if="riderCurrentJob.status === 'delivering'">ส่งมอบสินค้าสำเร็จ (รับเงิน ฿{{ riderCurrentJob.deliveryFee || 50 }})</span>
          </button>
        </div>

        <!-- Available Jobs List -->
        <div class="space-y-2 pt-0.5">
          <div class="flex justify-between items-center">
            <span class="text-[11px] font-black uppercase tracking-wider" :class="isDarkMode ? 'text-neutral-300' : 'text-neutral-800'">
              งานรอไรเดอร์ในเมือง
            </span>
            <span class="text-[9px] text-neutral-400 font-bold">{{ availableRiderJobs.length }} งาน</span>
          </div>

          <div v-if="!riderIsOnline" class="p-6 rounded-2xl border text-center space-y-2" :class="isDarkMode ? 'bg-neutral-900 border-white/5' : 'bg-white border-black/10'">
            <i class="fa-solid fa-power-off text-2xl text-neutral-400"></i>
            <p class="text-[10.5px] font-bold" :class="isDarkMode ? 'text-neutral-300' : 'text-neutral-700'">คุณปิดรับงานอยู่ (Offline)</p>
            <p class="text-[8px] text-neutral-400">เปิดสวิตช์ด้านบนเพื่อเริ่มรับงานจัดส่งจากผู้เล่นในเมือง</p>
          </div>

          <div v-else-if="availableRiderJobs.length === 0" class="p-5 rounded-2xl border text-center space-y-2" :class="isDarkMode ? 'bg-neutral-900 border-white/5' : 'bg-white border-black/10'">
            <div class="w-8 h-8 rounded-full bg-emerald-500/10 text-emerald-500 mx-auto flex items-center justify-center animate-pulse">
              <i class="fa-solid fa-tower-broadcast text-sm"></i>
            </div>
            <p class="text-[10.5px] font-bold" :class="isDarkMode ? 'text-neutral-200' : 'text-neutral-800'">กำลังรอออเดอร์จากผู้เล่นในเมือง...</p>
            <p class="text-[8px] text-neutral-400">เมื่อมีผู้เล่นสั่งซื้อสินค้า ระบบจะจับคู่และส่งงานเข้ามาที่หน้านี้แบบเรียลไทม์</p>
          </div>

          <div v-else class="space-y-2">
            <div 
              v-for="job in availableRiderJobs" 
              :key="job.id"
              class="p-3 rounded-2xl border space-y-2 shadow-xs"
              :class="isDarkMode ? 'bg-neutral-900 border-white/10' : 'bg-white border-black/10'"
            >
              <div class="flex justify-between items-start">
                <div class="flex items-center gap-2">
                  <div class="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 flex items-center justify-center text-xs">
                    <i class="fa-solid fa-store"></i>
                  </div>
                  <div class="flex flex-col">
                    <span class="text-[11px] font-black" :class="isDarkMode ? 'text-white' : 'text-neutral-900'">{{ job.storeName }}</span>
                    <span class="text-[8px] text-neutral-400">ลูกค้า: {{ job.customerName }} · {{ job.location }}</span>
                  </div>
                </div>

                <div class="text-right">
                  <span class="text-[7px] text-neutral-400 block font-medium">ค่าส่งที่ได้รับ</span>
                  <span class="text-[12px] font-black text-emerald-500">฿{{ job.deliveryFee }}</span>
                </div>
              </div>

              <div class="px-2 py-1 rounded-lg text-[8px] text-neutral-400 flex items-center justify-between" :class="isDarkMode ? 'bg-neutral-800/50' : 'bg-neutral-50'">
                <span>{{ job.items?.length }} เมนู ({{ job.itemsCount }} ชิ้น)</span>
                <span class="font-bold text-neutral-500">{{ job.paymentLabel }}</span>
              </div>

              <button 
                @click="acceptJob(job)"
                class="w-full bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 text-white py-1.5 px-3 rounded-xl text-[10px] font-black shadow-md shadow-emerald-500/20 active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-1.5"
              >
                <i class="fa-solid fa-motorcycle text-[10px]"></i>
                <span>กดรับงานนี้ (รับ ฿{{ job.deliveryFee }})</span>
              </button>
            </div>
          </div>
        </div>
      </template>

    </div>

    <!-- ================= FLOATING DOCK BOTTOM NAVIGATION (Matching Phone Dock Aesthetic) ================= -->
    <div 
      class="absolute bottom-2 left-3 right-3 rounded-[24px] px-2 py-1.5 flex justify-around items-center z-20 backdrop-blur-2xl transition-all duration-300"
      :class="isDarkMode 
        ? 'bg-neutral-900/90 border border-white/10 shadow-2xl' 
        : 'bg-white/85 border border-white/80 shadow-[0_12px_30px_rgba(0,0,0,0.08)]'"
    >
      <!-- Tab 1: สั่งซื้อ -->
      <button 
        @click="activeTab = 'order'; currentView = 'stores'; playBeep(480, 'sine', 0.04)"
        class="flex-1 py-1 px-2 rounded-xl flex flex-col items-center justify-center gap-0.5 transition-all cursor-pointer active:scale-95"
        :class="[
          activeTab === 'order' 
            ? (isDarkMode ? 'bg-emerald-500/15 text-emerald-400 font-bold border border-emerald-500/20' : 'bg-emerald-50 text-emerald-600 font-bold border border-emerald-200/60 shadow-2xs')
            : 'text-neutral-400 hover:text-neutral-200'
        ]"
      >
        <i class="fa-solid fa-basket-shopping text-sm"></i>
        <span class="text-[8px] font-bold">สั่งซื้อ</span>
      </button>

      <!-- Tab 2: ออเดอร์ -->
      <button 
        @click="activeTab = 'history'; currentView = 'stores'; playBeep(480, 'sine', 0.04)"
        class="flex-1 py-1 px-2 rounded-xl flex flex-col items-center justify-center gap-0.5 transition-all cursor-pointer active:scale-95 relative"
        :class="[
          activeTab === 'history' 
            ? (isDarkMode ? 'bg-emerald-500/15 text-emerald-400 font-bold border border-emerald-500/20' : 'bg-emerald-50 text-emerald-600 font-bold border border-emerald-200/60 shadow-2xs')
            : 'text-neutral-400 hover:text-neutral-200'
        ]"
      >
        <div class="relative">
          <i class="fa-solid fa-receipt text-sm"></i>
          <span 
            v-if="activeOrdersCount > 0"
            class="absolute -top-1 -right-2 w-3.5 h-3.5 rounded-full bg-amber-500 text-white text-[7px] font-black flex items-center justify-center shadow-xs animate-pulse"
          >
            {{ activeOrdersCount }}
          </span>
        </div>
        <span class="text-[8px] font-bold">ออเดอร์</span>
      </button>

      <!-- Tab 3: งานไรเดอร์ -->
      <button 
        @click="activeTab = 'rider_work'; playBeep(480, 'sine', 0.04)"
        class="flex-1 py-1 px-2 rounded-xl flex flex-col items-center justify-center gap-0.5 transition-all cursor-pointer active:scale-95 relative"
        :class="[
          activeTab === 'rider_work' 
            ? (isDarkMode ? 'bg-emerald-500/15 text-emerald-400 font-bold border border-emerald-500/20' : 'bg-emerald-50 text-emerald-600 font-bold border border-emerald-200/60 shadow-2xs')
            : 'text-neutral-400 hover:text-neutral-200'
        ]"
      >
        <div class="relative">
          <i class="fa-solid fa-motorcycle text-sm"></i>
          <span 
            v-if="availableRiderJobs.length > 0 && riderIsOnline"
            class="absolute -top-1 -right-2 w-3.5 h-3.5 rounded-full bg-emerald-500 text-white text-[7px] font-black flex items-center justify-center shadow-xs animate-bounce"
          >
            {{ availableRiderJobs.length }}
          </span>
        </div>
        <span class="text-[8px] font-bold">งานไรเดอร์</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.rider-app-root {
  font-family: 'Inter', 'Sarabun', -apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", "SF Pro Rounded", sans-serif;
}

.scrollbar-none::-webkit-scrollbar {
  display: none;
}
.scrollbar-none {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
</style>
