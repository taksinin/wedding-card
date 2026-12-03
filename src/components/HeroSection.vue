<template>
  <section id="hero" class="relative pt-10 pb-14 sm:pt-14 sm:pb-20 px-4 sm:px-6 text-center">
    <div class="max-w-xl mx-auto">
      <!-- Subtle top ornament -->
      <div class="flex items-center justify-center gap-3 mb-4 text-blush-500">
        <span class="h-[1px] w-10 bg-gradient-to-r from-transparent to-blush-300"></span>
        <span class="font-serif uppercase tracking-[0.3em] text-[11px] sm:text-xs font-medium">
          The Wedding Celebration
        </span>
        <span class="h-[1px] w-10 bg-gradient-to-l from-transparent to-blush-300"></span>
      </div>

      <!-- Couple Script Names -->
      <h1 class="font-script text-5xl sm:text-6xl text-ink leading-tight">
        {{ couple.brideEnglish }}
        <span class="text-blush-500 mx-1">&amp;</span>
        {{ couple.groomEnglish }}
      </h1>

      <p class="text-sm sm:text-base text-ink-soft mt-2 font-normal tracking-wide">
        {{ couple.brideFullName }}
        <span class="text-blush-500 mx-1.5">♥</span>
        {{ couple.groomFullName }}
      </p>

      <!-- Hero Arched Framed Photo (continuous reveal from envelope) -->
      <div class="relative mt-8 mb-8 mx-auto max-w-[340px] sm:max-w-[400px] group">
        <!-- Decorative outer halo border -->
        <div
          class="absolute -inset-2.5 rounded-t-[200px] rounded-b-[28px] border border-blush-300/70 pointer-events-none"
        ></div>
        <div
          class="relative overflow-hidden rounded-t-[192px] rounded-b-[24px] bg-white shadow-soft-card aspect-[3/4] cursor-pointer"
          @click="$emit('preview-image', heroPhoto, `${couple.brideEnglish} & ${couple.groomEnglish}`)"
        >
          <img
            :src="heroPhoto"
            alt="Bride and Groom"
            class="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
          />
          <div class="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#4A3638]/65 via-[#4A3638]/15 to-transparent"></div>
          <div class="absolute inset-x-0 bottom-4 text-center text-white px-4">
            <p class="font-serif tracking-[0.26em] text-[11px] uppercase text-blush-100">
              {{ event.dateDisplayEN }}
            </p>
          </div>
        </div>
      </div>

      <!-- Thai Date & Quote -->
      <div class="space-y-3 px-2">
        <p class="text-base sm:text-lg font-medium text-blush-600">
          {{ event.dateDisplayTH }}
        </p>
        <p class="text-sm sm:text-[15px] text-ink-soft leading-relaxed max-w-md mx-auto">
          {{ event.invitationNote }}
        </p>
        <p class="text-xs sm:text-sm italic text-ink-muted max-w-md mx-auto pt-1">
          {{ event.quote }}
        </p>
      </div>

      <!-- Live Countdown -->
      <div class="mt-8 grid grid-cols-4 gap-2.5 sm:gap-4 max-w-md mx-auto">
        <div
          v-for="item in countdownItems"
          :key="item.label"
          class="wedding-card rounded-2xl py-3 px-2 text-center"
        >
          <div class="font-serif text-2xl sm:text-3xl font-semibold text-blush-600 leading-none">
            {{ item.value }}
          </div>
          <div class="text-[11px] text-ink-muted mt-1.5">{{ item.label }}</div>
        </div>
      </div>

      <!-- Scroll down cue -->
      <div class="mt-10 flex flex-col items-center text-blush-400">
        <span class="text-[11px] tracking-[0.2em] uppercase font-serif">Scroll Down</span>
        <i class="fa-solid fa-chevron-down text-xs mt-1.5 animate-bounce"></i>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'

const props = defineProps({
  couple: { type: Object, required: true },
  event: { type: Object, required: true },
  heroPhoto: { type: String, required: true },
})

defineEmits(['preview-image'])

const now = ref(Date.now())
let timer = null

const countdownItems = computed(() => {
  const target = new Date(props.event.dateISO).getTime()
  const diff = Math.max(0, target - now.value)
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24)
  const minutes = Math.floor((diff / (1000 * 60)) % 60)
  const seconds = Math.floor((diff / 1000) % 60)

  const pad = (n) => String(n).padStart(2, '0')
  return [
    { value: String(days), label: 'วัน' },
    { value: pad(hours), label: 'ชั่วโมง' },
    { value: pad(minutes), label: 'นาที' },
    { value: pad(seconds), label: 'วินาที' },
  ]
})

onMounted(() => {
  timer = setInterval(() => {
    now.value = Date.now()
  }, 1000)
})

onBeforeUnmount(() => {
  if (timer) clearInterval(timer)
})
</script>
