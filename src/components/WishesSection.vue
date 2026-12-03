<template>
  <section id="wishes" class="reveal-section py-12 sm:py-16 px-4 sm:px-6">
    <div class="max-w-[520px] mx-auto space-y-7">
      <!-- Header -->
      <div class="text-center">
        <div class="inline-flex items-center gap-2.5 text-blush-500 mb-1.5">
          <span class="h-[1px] w-7 bg-blush-300"></span>
          <span class="font-serif tracking-[0.28em] uppercase text-[11px] sm:text-xs font-medium">
            Wedding Wishes
          </span>
          <span class="h-[1px] w-7 bg-blush-300"></span>
        </div>
        <h2 class="text-2xl sm:text-3xl font-semibold text-ink">
          เขียนคำอวยพรถึงคู่บ่าวสาว
        </h2>
        <p class="text-xs sm:text-sm text-ink-soft mt-2 max-w-md mx-auto leading-relaxed">
          ทุกคำอวยพรของท่านคือความทรงจำและของขวัญอันล้ำค่าสำหรับเราทั้งสอง
        </p>
      </div>

      <!-- Standalone Wishes Card -->
      <form
        class="relative rounded-[32px] bg-[#FFFDFC] border border-[#E4C2C8] shadow-soft-card p-2.5 sm:p-3"
        @submit.prevent="handleSubmitWish"
      >
        <div class="rounded-[24px] border border-[#F0D8DC] bg-gradient-to-b from-[#FFFDFC] via-[#FFFAFA] to-[#FDF5F6] p-6 sm:p-7 space-y-5">
          <div class="flex justify-center">
            <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FBECEE] border border-[#ECCBD1] text-blush-700 text-xs font-medium">
              <i class="fa-solid fa-feather-pointed text-[11px]"></i>
              <span>สมุดอวยพร • Blessing Book</span>
            </div>
          </div>

          <div>
            <label for="wish-name" class="block text-sm font-medium text-ink mb-1.5">
              ชื่อผู้อวยพร <span class="text-blush-500">*</span>
            </label>
            <div class="relative">
              <span class="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-blush-400 text-sm">
                <i class="fa-regular fa-user"></i>
              </span>
              <input
                id="wish-name"
                v-model.trim="wishForm.name"
                type="text"
                required
                placeholder="ชื่อเล่น หรือ ชื่อ-นามสกุล ของท่าน"
                class="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-white border border-[#E7D2D6] text-ink placeholder-[#B8A3A7] text-sm focus:outline-none focus:border-blush-500 focus:ring-2 focus:ring-blush-200/70 transition-all"
              />
            </div>
          </div>

          <div>
            <label for="wish-message" class="block text-sm font-medium text-ink mb-1.5">
              ข้อความคำอวยพร <span class="text-blush-500">*</span>
            </label>
            <textarea
              id="wish-message"
              v-model.trim="wishForm.message"
              rows="3"
              required
              placeholder="ขอให้ทั้งคู่มีความสุขมากๆ ครองรักกันยืนยาวตลอดไป..."
              class="w-full px-4 py-3 rounded-2xl bg-white border border-[#E7D2D6] text-ink placeholder-[#B8A3A7] text-sm focus:outline-none focus:border-blush-500 focus:ring-2 focus:ring-blush-200/70 transition-all resize-none"
            ></textarea>
          </div>

          <button
            type="submit"
            :disabled="submitting"
            class="btn-rose w-full py-3.5 rounded-2xl text-base font-medium flex items-center justify-center gap-2 disabled:opacity-60"
          >
            <i class="fa-solid fa-paper-plane text-sm"></i>
            <span>{{ submitting ? 'กำลังส่งคำอวยพร...' : 'ส่งคำอวยพร' }}</span>
          </button>

          <transition name="fade">
            <div
              v-if="showSuccessToast"
              class="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs sm:text-sm text-center"
            >
              <i class="fa-solid fa-heart text-blush-500 mr-1"></i>
              ส่งคำอวยพรเรียบร้อยแล้ว ขอบพระคุณสำหรับคำอวยพรอันแสนอบอุ่นครับ/ค่ะ
            </div>
          </transition>
        </div>
      </form>

      <!-- Guestbook Wall -->
      <div v-if="wishes.length > 0" class="space-y-4">
        <div class="flex items-center justify-between px-1">
          <h3 class="text-base sm:text-lg font-semibold text-ink">
            คำอวยพรจากแขกผู้มีเกียรติ ({{ wishes.length }})
          </h3>
          <span class="font-serif italic text-xs text-blush-500">Guestbook</span>
        </div>

        <div class="space-y-3 max-h-[360px] overflow-y-auto pr-1">
          <article
            v-for="wish in wishes"
            :key="wish.id"
            class="rounded-2xl bg-white border border-blush-200/80 p-4 shadow-sm"
          >
            <div class="flex items-center gap-2.5 mb-1.5">
              <div class="w-8 h-8 rounded-full bg-blush-100 text-blush-600 flex items-center justify-center text-xs font-semibold shrink-0">
                {{ wish.name.charAt(0) }}
              </div>
              <div>
                <p class="text-sm font-semibold text-ink leading-tight">{{ wish.name }}</p>
                <p class="text-[11px] text-ink-muted">{{ formatDate(wish.createdAt) }}</p>
              </div>
            </div>
            <p class="text-xs sm:text-sm text-ink-soft leading-relaxed pl-10">
              “{{ wish.message }}”
            </p>
          </article>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, reactive } from 'vue'

defineProps({
  wishes: { type: Array, default: () => [] },
})

const emit = defineEmits(['submit-wish'])

const submitting = ref(false)
const showSuccessToast = ref(false)

const wishForm = reactive({
  name: '',
  message: '',
})

function handleSubmitWish() {
  if (!wishForm.name || !wishForm.message) return
  submitting.value = true

  emit('submit-wish', {
    id: `wish-${Date.now()}`,
    name: wishForm.name,
    message: wishForm.message,
    createdAt: new Date().toISOString(),
  })

  wishForm.name = ''
  wishForm.message = ''
  submitting.value = false
  showSuccessToast.value = true
  setTimeout(() => {
    showSuccessToast.value = false
  }, 4000)
}

function formatDate(iso) {
  if (!iso) return ''
  try {
    return new Date(iso).toLocaleDateString('th-TH', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch {
    return ''
  }
}
</script>
