<template>
  <div class="min-h-screen relative wedding-paper-bg text-ink overflow-x-hidden">
    <!-- Three.js 3D Butterflies, Petals & Golden Bokeh Overlay -->
    <ThreeWeddingCanvas ref="threeRef" />

    <!-- Stage 1: Interactive Two-Tap 3D Envelope Intro (NO separate button — tap the envelope) -->
    <EnvelopeIntro
      v-if="!isEnvelopeOpened"
      :couple="weddingConfig.couple"
      :event-date="weddingConfig.event.dateDisplayTH"
      :card-photo="weddingConfig.photos.envelopeCard || weddingConfig.photos.hero"
      @burst="triggerThreeBurst"
      @opened="onEnvelopeOpened"
    />

    <!-- Stage 2: Main Scrollable Wedding Invitation -->
    <main
      v-show="isEnvelopeOpened"
      class="relative z-10 min-h-screen transition-opacity duration-700"
      :class="contentReady ? 'opacity-100' : 'opacity-0'"
    >
      <!-- Top Navigation Bar (no backdrop-filter for max FPS) -->
      <div class="sticky top-0 z-30 flex items-center justify-between px-4 sm:px-6 py-3 bg-[#FFFDFB]/95 border-b border-blush-200/60 shadow-sm">
        <a
          href="#hero"
          class="font-script text-2xl sm:text-[26px] text-ink leading-none hover:text-blush-600 transition-colors"
        >
          {{ weddingConfig.couple.brideEnglish }} &amp; {{ weddingConfig.couple.groomEnglish }}
        </a>

        <!-- Desktop quick nav links -->
        <nav class="hidden md:flex items-center gap-5 text-xs font-medium text-ink-soft">
          <a href="#story" class="hover:text-blush-600 transition-colors">ภาพความทรงจำ</a>
          <a href="#timeline" class="hover:text-blush-600 transition-colors">กำหนดการ</a>
          <a href="#location" class="hover:text-blush-600 transition-colors">สถานที่</a>
          <a href="#rsvp" class="hover:text-blush-600 transition-colors">ตอบรับคำเชิญ</a>
          <a href="#wishes" class="hover:text-blush-600 transition-colors">คำอวยพร</a>
          <a href="#gift-qr" class="hover:text-blush-600 transition-colors">QR ธนาคาร</a>
          <a href="#share-moment" class="hover:text-blush-600 transition-colors">Share Moment</a>
        </nav>

        <div class="flex items-center gap-2">
          <!-- Cloud live sync badge / refresh button when connected to Google Sheets -->
          <button
            v-if="cloudActive"
            type="button"
            class="w-8 h-8 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 hover:bg-emerald-100 transition-all flex items-center justify-center shadow-sm"
            title="เชื่อมต่อ Google Sheets แล้ว — กดเพื่อรีเฟรชข้อมูลล่าสุด"
            @click="syncPublicFromCloud"
          >
            <i class="fa-solid fa-cloud-arrow-down text-xs" :class="{ 'animate-pulse': syncingCloud }"></i>
          </button>

          <button
            v-if="weddingConfig.backend?.showPublicStudio !== false"
            type="button"
            class="px-3 py-1.5 rounded-full text-xs font-medium bg-white border border-blush-200 text-blush-600 hover:bg-blush-50 transition-all flex items-center gap-1.5 shadow-sm"
            title="อัปโหลดรูปและตั้งค่าการ์ดเอง"
            @click="showStudio = true"
          >
            <i class="fa-solid fa-images text-[11px]"></i>
            <span class="hidden sm:inline">จัดการรูปภาพ</span>
          </button>

          <!-- Couple Admin Button (also accessible via /#admin) -->
          <button
            type="button"
            class="w-8 h-8 rounded-full bg-white border border-blush-200 text-blush-500 hover:bg-blush-50 transition-all flex items-center justify-center shadow-sm"
            title="สำหรับคู่บ่าวสาว (ดูรายชื่อแขก RSVP & สลิป)"
            @click="showAdmin = true"
          >
            <i class="fa-solid fa-lock text-[11px]"></i>
          </button>

          <button
            type="button"
            class="w-8 h-8 rounded-full bg-white border border-blush-200 text-blush-500 hover:bg-blush-50 transition-all flex items-center justify-center shadow-sm"
            title="ดูซองจดหมายอีกครั้ง"
            @click="replayEnvelope"
          >
            <i class="fa-regular fa-envelope text-xs"></i>
          </button>
        </div>
      </div>

      <!-- Centered Wedding Editorial Container (framed gracefully on tablet & desktop) -->
      <div class="max-w-3xl mx-auto relative">
        <!-- Delicate botanical vertical frame lines on desktop -->
        <div
          class="hidden lg:block pointer-events-none fixed inset-y-6 left-1/2 -translate-x-1/2 w-[780px] rounded-[42px] border border-blush-200/50"
        ></div>

        <!-- 1. Hero Section (Slide-up continuation from envelope) -->
        <HeroSection
          :couple="weddingConfig.couple"
          :event="weddingConfig.event"
          :hero-photo="weddingConfig.photos.hero"
          @preview-image="openLightbox"
        />

        <!-- 2. Photo Storytelling Layouts (Single, Two-Photo Pair, Multi-Photo Gallery) -->
        <PhotoStorySection
          :photos="weddingConfig.photos"
          @preview-image="openLightbox"
          @open-studio="showStudio = true"
        />

        <!-- 3. Time Events / Wedding Schedule -->
        <TimelineSection
          :timeline="weddingConfig.timeline"
          :date-display-t-h="weddingConfig.event.dateDisplayTH"
        />

        <!-- 3.5 Dress Code (Separate Card Section) -->
        <DressCodeSection
          v-if="weddingConfig.dressCode"
          :dress-code="weddingConfig.dressCode"
        />

        <!-- 4. Location (Google Maps API / Interactive Map) -->
        <LocationMapSection :location="weddingConfig.location" />

        <!-- 5. RSVP (ตอบรับคำเชิญ) -->
        <RsvpSection
          :rsvp-list="rsvpList"
          :total-count="cloudActive ? cloudRsvpCount : null"
          @submit-rsvp="handleAddRsvp"
        />

        <!-- 6. Wishes & Guestbook (Separate Section) -->
        <WishesSection
          :wishes="wishes"
          @submit-wish="handleAddWish"
        />

        <!-- 6.5 Bank QR Code & Transfer Slip Upload (Separate Section) -->
        <BankGiftSection
          :bank-gift="weddingConfig.bankGift"
          @submit-slip="handleAddSlip"
          @preview-image="openLightbox"
          @open-studio="showStudio = true"
        />

        <!-- 7. Share Moment (Guest Photo Upload Wall) -->
        <ShareMomentSection
          :moments="moments"
          @add-moment="handleAddMoment"
          @toggle-like="handleToggleLike"
          @preview-image="openLightbox"
        />

        <!-- 8. Thank You & Bride/Groom Contact Numbers -->
        <ThankYouFooter :couple="weddingConfig.couple" />
      </div>
    </main>

    <!-- Floating Scroll-To-Top Button -->
    <transition name="pop">
      <button
        v-if="isEnvelopeOpened && showScrollTop"
        type="button"
        aria-label="เลื่อนขึ้นด้านบน"
        class="fixed bottom-5 right-5 z-40 w-11 h-11 rounded-full btn-rose flex items-center justify-center shadow-lg"
        @click="scrollToTop"
      >
        <i class="fa-solid fa-arrow-up text-sm"></i>
      </button>
    </transition>

    <!-- Fullscreen Image Lightbox -->
    <transition name="fade">
      <div
        v-if="lightbox.open"
        class="fixed inset-0 z-50 bg-[#2C1E20]/90 flex flex-col items-center justify-center p-4"
        @click.self="closeLightbox"
      >
        <button
          type="button"
          aria-label="ปิดภาพขยาย"
          class="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition"
          @click="closeLightbox"
        >
          <i class="fa-solid fa-xmark text-lg"></i>
        </button>

        <img
          :src="lightbox.src"
          :alt="lightbox.caption"
          class="max-w-full max-h-[80vh] rounded-2xl shadow-2xl object-contain border border-white/20"
        />
        <p v-if="lightbox.caption" class="text-white/90 text-sm mt-4 text-center max-w-md">
          {{ lightbox.caption }}
        </p>
      </div>
    </transition>

    <!-- Couple Photo & Card Customization Studio Modal -->
    <PhotoStudioModal
      v-if="showStudio"
      :config="weddingConfig"
      @close="showStudio = false"
      @save="handleSaveConfig"
      @reset="handleResetConfig"
    />

    <!-- Password-Protected Couple Admin Dashboard (RSVP list, Slips, Sheet link) -->
    <CoupleAdminModal
      v-if="showAdmin"
      :script-url="scriptUrl"
      :local-admin-pin="weddingConfig.backend?.localAdminPin || '2026'"
      :local-rsvps="rsvpList"
      :local-slips="slips"
      :local-wishes="wishes"
      :local-moments="moments"
      @close="closeAdmin"
      @preview-image="openLightbox"
      @open-studio="openStudioFromAdmin"
    />
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { defaultWeddingConfig } from '@/config/weddingConfig'
import { dbGet, dbSet } from '@/utils/storage'
import { isCloudEnabled, fetchPublicData, postToSheet } from '@/utils/googleSheetsApi'

import ThreeWeddingCanvas from '@/components/ThreeWeddingCanvas.vue'
import EnvelopeIntro from '@/components/EnvelopeIntro.vue'
import HeroSection from '@/components/HeroSection.vue'
import PhotoStorySection from '@/components/PhotoStorySection.vue'
import TimelineSection from '@/components/TimelineSection.vue'
import DressCodeSection from '@/components/DressCodeSection.vue'
import LocationMapSection from '@/components/LocationMapSection.vue'
import RsvpSection from '@/components/RsvpSection.vue'
import WishesSection from '@/components/WishesSection.vue'
import BankGiftSection from '@/components/BankGiftSection.vue'
import ShareMomentSection from '@/components/ShareMomentSection.vue'
import ThankYouFooter from '@/components/ThankYouFooter.vue'
import PhotoStudioModal from '@/components/PhotoStudioModal.vue'
import CoupleAdminModal from '@/components/CoupleAdminModal.vue'

const STORAGE_KEYS = {
  config: 'wedding_custom_config_v1',
  rsvps: 'wedding_rsvps_v1',
  wishes: 'wedding_wishes_v1',
  slips: 'wedding_slips_v1',
  moments: 'wedding_moments_v1',
  likedIds: 'wedding_liked_moments_v1',
}

const sampleWishes = [
  {
    id: 'wish-seed-1',
    name: 'พี่มิ้นท์ & พี่บอล',
    message: 'ขอแสดงความยินดีกับทั้งสองคนด้วยนะ ขอให้ชีวิตคู่เต็มไปด้วยรอยยิ้ม ความอบอุ่น และความเข้าใจกันตลอดไปครับ',
    createdAt: '2026-12-01T10:30:00+07:00',
  },
  {
    id: 'wish-seed-2',
    name: 'แพรวา (เพื่อนเจ้าสาว)',
    message: 'ดีใจกับทั้งคู่มากๆ เลย สวยหล่อเหมาะสมกันที่สุด ถือไม้เท้ายอดทองกระบองยอดเพชร มีเจ้าตัวเล็กน่ารักๆ เร็วๆ น้า 💕',
    createdAt: '2026-12-02T15:20:00+07:00',
  },
]

const sampleMoments = [
  {
    id: 'moment-seed-1',
    image: './images/story-2.jpg',
    author: 'แก๊งเพื่อนเจ้าสาว',
    caption: 'บรรยากาศซุ้มดอกไม้หวานละมุนเหมือนในเทพนิยายเลย ยินดีด้วยที่สุด!',
    likes: 12,
    liked: false,
    createdAt: '2026-12-02T16:00:00+07:00',
  },
  {
    id: 'moment-seed-2',
    image: './images/gallery-1.jpg',
    author: 'ตูน & เฟิร์น',
    caption: 'ดีเทลงานน่ารักทุกมุมเลย โทนสีขาวชมพูอบอุ่นมากๆ ค่ะ',
    likes: 9,
    liked: false,
    createdAt: '2026-12-02T17:15:00+07:00',
  },
  {
    id: 'moment-seed-3',
    image: './images/story-1.jpg',
    author: 'คุณอาสมชาย',
    caption: 'ยินดีกับหลานทั้งสองคนด้วยนะครับ เป็นคู่ที่น่ารักมากจริงๆ',
    likes: 15,
    liked: false,
    createdAt: '2026-12-03T09:05:00+07:00',
  },
]

const threeRef = ref(null)
const isEnvelopeOpened = ref(false)
const contentReady = ref(false)
const showStudio = ref(false)
const showAdmin = ref(false)
const showScrollTop = ref(false)
const syncingCloud = ref(false)
const cloudRsvpCount = ref(0)
const likedMomentIds = ref(new Set())

const weddingConfig = ref(JSON.parse(JSON.stringify(defaultWeddingConfig)))
const rsvpList = ref([])
const wishes = ref([...sampleWishes])
const slips = ref([])
const moments = ref([...sampleMoments])

const scriptUrl = computed(() => weddingConfig.value.backend?.googleScriptUrl || '')
const cloudActive = computed(() => isCloudEnabled(scriptUrl.value))

const lightbox = reactive({
  open: false,
  src: '',
  caption: '',
})

let revealObserver = null

function triggerThreeBurst() {
  threeRef.value?.triggerBurst?.()
}

function onEnvelopeOpened() {
  isEnvelopeOpened.value = true
  window.scrollTo({ top: 0, behavior: 'instant' })
  nextTick(() => {
    setTimeout(() => {
      contentReady.value = true
      setupScrollReveal()
    }, 60)
  })
}

function replayEnvelope() {
  contentReady.value = false
  isEnvelopeOpened.value = false
  window.scrollTo({ top: 0, behavior: 'instant' })
}

function setupScrollReveal() {
  if (revealObserver) revealObserver.disconnect()
  const targets = document.querySelectorAll('.reveal-section')
  revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible')
        }
      })
    },
    { threshold: 0.12, rootMargin: '0px 0px -36px 0px' }
  )
  targets.forEach((el) => revealObserver.observe(el))
}

function openLightbox(src, caption = '') {
  lightbox.src = src
  lightbox.caption = caption
  lightbox.open = true
}

function closeLightbox() {
  lightbox.open = false
}

function closeAdmin() {
  showAdmin.value = false
  if (window.location.hash === '#admin') {
    history.replaceState(null, '', window.location.pathname + window.location.search)
  }
}

function openStudioFromAdmin() {
  showAdmin.value = false
  showStudio.value = true
}

async function syncPublicFromCloud() {
  if (!cloudActive.value) return
  syncingCloud.value = true
  try {
    const data = await fetchPublicData(scriptUrl.value)
    if (!data) return
    cloudRsvpCount.value = Number(data.rsvpCount) || 0
    if (Array.isArray(data.wishes)) {
      wishes.value = data.wishes.length > 0 ? data.wishes : [...sampleWishes]
    }
    if (Array.isArray(data.moments)) {
      const cloudMoments = data.moments.map((m) => ({
        ...m,
        liked: likedMomentIds.value.has(m.id),
      }))
      moments.value = cloudMoments.length > 0 ? cloudMoments : [...sampleMoments]
    }
  } catch (err) {
    console.warn('Google Sheets sync warning:', err)
  } finally {
    syncingCloud.value = false
  }
}

async function handleAddRsvp(entry) {
  rsvpList.value = [entry, ...rsvpList.value]
  cloudRsvpCount.value += 1
  triggerThreeBurst()
  await dbSet(STORAGE_KEYS.rsvps, JSON.parse(JSON.stringify(rsvpList.value)))

  if (cloudActive.value) {
    try {
      await postToSheet(scriptUrl.value, 'addRsvp', entry)
    } catch (err) {
      console.warn('Failed to post RSVP to Google Sheets:', err)
    }
  }
}

async function handleAddWish(wish) {
  // Replace sample seeds once real cloud wishes are being used
  const filtered = wishes.value.filter((w) => !String(w.id).startsWith('wish-seed-'))
  wishes.value = [wish, ...(cloudActive.value ? filtered : wishes.value)]
  triggerThreeBurst()
  await dbSet(STORAGE_KEYS.wishes, JSON.parse(JSON.stringify(wishes.value)))

  if (cloudActive.value) {
    try {
      await postToSheet(scriptUrl.value, 'addWish', wish)
      await syncPublicFromCloud()
    } catch (err) {
      console.warn('Failed to post Wish to Google Sheets:', err)
    }
  }
}

async function handleAddSlip(slip) {
  slips.value = [slip, ...slips.value]
  triggerThreeBurst()
  await dbSet(STORAGE_KEYS.slips, JSON.parse(JSON.stringify(slips.value)))

  if (cloudActive.value) {
    try {
      const res = await postToSheet(scriptUrl.value, 'addSlip', slip)
      if (res?.imageUrl) {
        slips.value = slips.value.map((s) =>
          s.id === slip.id ? { ...s, slipData: res.imageUrl, driveUrl: res.driveUrl || '' } : s
        )
        await dbSet(STORAGE_KEYS.slips, JSON.parse(JSON.stringify(slips.value)))
      }
    } catch (err) {
      console.warn('Failed to upload Slip to Google Drive/Sheets:', err)
    }
  }
}

async function handleAddMoment(moment) {
  const filtered = moments.value.filter((m) => !String(m.id).startsWith('moment-seed-'))
  moments.value = [moment, ...(cloudActive.value ? filtered : moments.value)]
  likedMomentIds.value.add(moment.id)
  triggerThreeBurst()
  await dbSet(STORAGE_KEYS.likedIds, Array.from(likedMomentIds.value))
  await dbSet(STORAGE_KEYS.moments, JSON.parse(JSON.stringify(moments.value)))

  if (cloudActive.value) {
    try {
      const res = await postToSheet(scriptUrl.value, 'addMoment', moment)
      if (res?.imageUrl) {
        moments.value = moments.value.map((m) =>
          m.id === moment.id ? { ...m, image: res.imageUrl, driveUrl: res.driveUrl || '' } : m
        )
      }
      await syncPublicFromCloud()
    } catch (err) {
      console.warn('Failed to upload Share Moment to Google Drive/Sheets:', err)
    }
  }
}

async function handleToggleLike(id) {
  let delta = 0
  moments.value = moments.value.map((m) => {
    if (m.id !== id) return m
    const nextLiked = !m.liked
    delta = nextLiked ? 1 : -1
    if (nextLiked) likedMomentIds.value.add(id)
    else likedMomentIds.value.delete(id)
    return {
      ...m,
      liked: nextLiked,
      likes: Math.max(0, (m.likes || 0) + delta),
    }
  })

  await dbSet(STORAGE_KEYS.likedIds, Array.from(likedMomentIds.value))
  await dbSet(STORAGE_KEYS.moments, JSON.parse(JSON.stringify(moments.value)))

  if (cloudActive.value && delta !== 0 && !String(id).startsWith('moment-seed-')) {
    try {
      await postToSheet(scriptUrl.value, 'likeMoment', { id, delta })
    } catch (err) {
      console.warn('Failed to sync like to Google Sheets:', err)
    }
  }
}

async function handleSaveConfig(newConfig) {
  weddingConfig.value = newConfig
  showStudio.value = false
  await dbSet(STORAGE_KEYS.config, JSON.parse(JSON.stringify(newConfig)))
  if (isCloudEnabled(newConfig.backend?.googleScriptUrl)) {
    await syncPublicFromCloud()
  }
}

async function handleResetConfig() {
  const fresh = JSON.parse(JSON.stringify(defaultWeddingConfig))
  weddingConfig.value = fresh
  showStudio.value = false
  await dbSet(STORAGE_KEYS.config, fresh)
}

function handleScroll() {
  showScrollTop.value = window.scrollY > 420
}

function handleHashChange() {
  if (window.location.hash === '#admin') {
    isEnvelopeOpened.value = true
    contentReady.value = true
    showAdmin.value = true
  }
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

onMounted(async () => {
  window.addEventListener('scroll', handleScroll, { passive: true })
  window.addEventListener('hashchange', handleHashChange)

  // Restore saved liked IDs
  const savedLikes = await dbGet(STORAGE_KEYS.likedIds, [])
  if (Array.isArray(savedLikes)) {
    likedMomentIds.value = new Set(savedLikes)
  }

  // Restore local custom config (preserving newly added backend/env defaults)
  const savedConfig = await dbGet(STORAGE_KEYS.config, null)
  if (savedConfig) {
    const defaults = JSON.parse(JSON.stringify(defaultWeddingConfig))
    weddingConfig.value = {
      ...defaults,
      ...savedConfig,
      backend: {
        ...defaults.backend,
        ...(savedConfig.backend || {}),
        // Env variable always wins if configured on Vercel
        googleScriptUrl:
          defaults.backend.googleScriptUrl || savedConfig.backend?.googleScriptUrl || '',
      },
    }
  }

  // Restore local fallback data first
  const savedRsvps = await dbGet(STORAGE_KEYS.rsvps, null)
  if (Array.isArray(savedRsvps)) rsvpList.value = savedRsvps

  const savedSlips = await dbGet(STORAGE_KEYS.slips, null)
  if (Array.isArray(savedSlips)) slips.value = savedSlips

  const savedWishes = await dbGet(STORAGE_KEYS.wishes, null)
  if (Array.isArray(savedWishes) && savedWishes.length > 0) wishes.value = savedWishes

  const savedMoments = await dbGet(STORAGE_KEYS.moments, null)
  if (Array.isArray(savedMoments) && savedMoments.length > 0) moments.value = savedMoments

  // If Google Sheets Web App URL is set, fetch real shared cloud data for ALL guests!
  if (cloudActive.value) {
    await syncPublicFromCloud()
  }

  // Allow direct /#admin access for the couple without opening the envelope
  handleHashChange()
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', handleScroll)
  window.removeEventListener('hashchange', handleHashChange)
  if (revealObserver) revealObserver.disconnect()
})
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.pop-enter-active,
.pop-leave-active {
  transition: opacity 0.28s ease, transform 0.28s cubic-bezier(0.22, 1, 0.36, 1);
}
.pop-enter-from,
.pop-leave-to {
  opacity: 0;
  transform: scale(0.75) translateY(10px);
}
</style>
