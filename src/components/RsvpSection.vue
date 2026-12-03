<template>
  <section id="rsvp" class="reveal-section py-12 sm:py-16 px-4 sm:px-6">
    <div class="max-w-[480px] mx-auto">
      <!-- Header -->
      <div class="text-center mb-8">
        <div class="inline-flex items-center gap-2.5 text-blush-500 mb-1.5">
          <span class="h-[1px] w-7 bg-blush-300"></span>
          <span class="font-serif tracking-[0.34em] uppercase text-[11px] sm:text-xs font-medium">
            YOU'RE INVITED
          </span>
          <span class="h-[1px] w-7 bg-blush-300"></span>
        </div>
        <h2 class="text-3xl sm:text-[34px] font-semibold text-ink tracking-tight">
          ตอบรับคำเชิญ
        </h2>
        <div class="text-sm sm:text-[15px] text-ink-soft leading-relaxed mt-2.5 space-y-0.5">
          <p>กรุณากรอกข้อมูลด้านล่างเพื่อยืนยันการเข้าร่วมงาน</p>
          <p>เราหวังเป็นอย่างยิ่งว่าจะได้พบท่านในวันสำคัญนี้</p>
        </div>
      </div>

      <!-- Luxury Stationery Double-Framed RSVP Card -->
      <div class="relative rounded-[32px] bg-[#FFFDFC] border border-[#E4C2C8] shadow-soft-card p-2.5 sm:p-3">
        <!-- Inner hairline stationery frame -->
        <div class="relative rounded-[24px] border border-[#F0D8DC] bg-gradient-to-b from-[#FFFDFC] via-[#FFFAFA] to-[#FDF5F6] px-5 py-7 sm:px-7 sm:py-8 overflow-hidden">
          <!-- Delicate botanical corner ornaments -->
          <svg
            class="pointer-events-none absolute top-2.5 left-2.5 w-8 h-8 text-blush-300/70"
            viewBox="0 0 36 36"
            fill="none"
          >
            <path d="M2 16V6a4 4 0 0 1 4-4h10" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" />
            <circle cx="8" cy="8" r="1.5" fill="currentColor" />
          </svg>
          <svg
            class="pointer-events-none absolute top-2.5 right-2.5 w-8 h-8 text-blush-300/70 -scale-x-100"
            viewBox="0 0 36 36"
            fill="none"
          >
            <path d="M2 16V6a4 4 0 0 1 4-4h10" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" />
            <circle cx="8" cy="8" r="1.5" fill="currentColor" />
          </svg>
          <svg
            class="pointer-events-none absolute bottom-2.5 left-2.5 w-8 h-8 text-blush-300/70 -scale-y-100"
            viewBox="0 0 36 36"
            fill="none"
          >
            <path d="M2 16V6a4 4 0 0 1 4-4h10" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" />
            <circle cx="8" cy="8" r="1.5" fill="currentColor" />
          </svg>
          <svg
            class="pointer-events-none absolute bottom-2.5 right-2.5 w-8 h-8 text-blush-300/70 scale-x-[-1] scale-y-[-1]"
            viewBox="0 0 36 36"
            fill="none"
          >
            <path d="M2 16V6a4 4 0 0 1 4-4h10" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" />
            <circle cx="8" cy="8" r="1.5" fill="currentColor" />
          </svg>

          <!-- Top emblem badge -->
          <div class="flex justify-center mb-5">
            <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FBECEE] border border-[#ECCBD1] text-blush-700 text-xs font-medium">
              <i class="fa-regular fa-envelope-open text-[11px]"></i>
              <span>R.S.V.P. • ยืนยันการร่วมงาน</span>
            </div>
          </div>

          <!-- Submitted Confirmation State -->
          <div v-if="submittedEntry" class="text-center py-4 space-y-5">
            <div
              class="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-[#FBECEE] to-[#F3D2D8] border border-blush-300 text-blush-600 flex items-center justify-center text-2xl shadow-sm"
            >
              <i class="fa-solid fa-heart"></i>
            </div>
            <div>
              <h3 class="text-xl font-semibold text-ink">
                ขอบคุณที่ตอบรับคำเชิญครับ/ค่ะ
              </h3>
              <p class="text-sm text-ink-soft mt-1">
                บันทึกข้อมูลของ <span class="font-semibold text-blush-700">{{ submittedEntry.name }}</span> เรียบร้อยแล้ว
              </p>
            </div>

            <div class="rounded-2xl bg-white border border-blush-200/80 p-4 text-left text-xs sm:text-sm space-y-2 text-ink-soft shadow-sm">
              <div class="flex justify-between items-center pb-2 border-b border-blush-100">
                <span class="text-ink-muted">แขกฝ่าย</span>
                <span class="font-medium text-ink">
                  {{ submittedEntry.side === 'bride' ? 'ฝ่ายเจ้าสาว' : 'ฝ่ายเจ้าบ่าว' }}
                </span>
              </div>
              <div class="flex justify-between items-center pb-2 border-b border-blush-100">
                <span class="text-ink-muted">การเข้าร่วมงาน</span>
                <span
                  class="px-2.5 py-0.5 rounded-full text-xs font-medium"
                  :class="
                    submittedEntry.attending === 'yes'
                      ? 'bg-blush-100 text-blush-700'
                      : 'bg-gray-100 text-ink-soft'
                  "
                >
                  {{ submittedEntry.attending === 'yes' ? 'สะดวกมาร่วมงาน' : 'ไม่สะดวกมาร่วมงาน' }}
                </span>
              </div>
              <div v-if="submittedEntry.attending === 'yes'" class="flex justify-between items-center">
                <span class="text-ink-muted">จำนวนผู้เข้าร่วม (รวมตัวท่าน)</span>
                <span class="font-semibold text-blush-600">{{ submittedEntry.guests }} ท่าน</span>
              </div>
            </div>

            <button
              type="button"
              class="inline-flex items-center gap-1.5 text-xs sm:text-sm text-blush-600 hover:text-blush-700 underline underline-offset-4"
              @click="resetForm"
            >
              <i class="fa-solid fa-pen text-[11px]"></i>
              แก้ไขหรือส่งคำตอบเพิ่มเติม
            </button>
          </div>

          <!-- Redesigned RSVP Form -->
          <form v-else class="space-y-5" @submit.prevent="handleSubmit">
            <!-- Field 1: ชื่อ * -->
            <div>
              <label for="rsvp-name" class="block text-sm font-medium text-ink mb-2">
                ชื่อ <span class="text-blush-500">*</span>
              </label>
              <div class="relative">
                <span class="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-blush-400 text-sm">
                  <i class="fa-regular fa-user"></i>
                </span>
                <input
                  id="rsvp-name"
                  v-model.trim="form.name"
                  type="text"
                  required
                  placeholder="กรอกชื่อของท่าน"
                  class="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-white border border-[#E7D2D6] text-ink placeholder-[#B8A3A7] text-sm sm:text-[15px] shadow-[inset_0_1px_2px_rgba(176,114,123,0.06)] focus:outline-none focus:border-blush-500 focus:ring-2 focus:ring-blush-200/70 transition-all"
                />
              </div>
            </div>

            <!-- Field 2: ท่านเป็นแขกฝ่ายใด? * -->
            <div>
              <p class="block text-sm font-medium text-ink mb-2">
                ท่านเป็นแขกฝ่ายใด? <span class="text-blush-500">*</span>
              </p>
              <div class="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  class="relative py-3.5 px-3 rounded-2xl text-sm sm:text-[15px] font-medium transition-all duration-200 border flex items-center justify-center gap-2"
                  :class="
                    form.side === 'bride'
                      ? 'btn-rose border-transparent'
                      : 'bg-white text-ink border-[#E7D2D6] hover:border-blush-300 hover:bg-blush-50/60'
                  "
                  @click="form.side = 'bride'"
                >
                  <i
                    class="fa-solid fa-heart text-xs"
                    :class="form.side === 'bride' ? 'text-white/90' : 'text-blush-400'"
                  ></i>
                  <span>ฝ่ายเจ้าสาว</span>
                </button>
                <button
                  type="button"
                  class="relative py-3.5 px-3 rounded-2xl text-sm sm:text-[15px] font-medium transition-all duration-200 border flex items-center justify-center gap-2"
                  :class="
                    form.side === 'groom'
                      ? 'btn-rose border-transparent'
                      : 'bg-white text-ink border-[#E7D2D6] hover:border-blush-300 hover:bg-blush-50/60'
                  "
                  @click="form.side = 'groom'"
                >
                  <i
                    class="fa-solid fa-heart text-xs"
                    :class="form.side === 'groom' ? 'text-white/90' : 'text-blush-400'"
                  ></i>
                  <span>ฝ่ายเจ้าบ่าว</span>
                </button>
              </div>
            </div>

            <!-- Field 3: ท่านสะดวกมาร่วมงานหรือไม่? * -->
            <div>
              <p class="block text-sm font-medium text-ink mb-2">
                ท่านสะดวกมาร่วมงานหรือไม่? <span class="text-blush-500">*</span>
              </p>
              <div class="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  class="py-3.5 px-3 rounded-2xl text-sm sm:text-[15px] font-medium transition-all duration-200 border flex items-center justify-center gap-2"
                  :class="
                    form.attending === 'yes'
                      ? 'btn-rose border-transparent'
                      : 'bg-white text-ink border-[#E7D2D6] hover:border-blush-300 hover:bg-blush-50/60'
                  "
                  @click="selectAttending('yes')"
                >
                  <i
                    class="fa-solid fa-circle-check text-xs"
                    :class="form.attending === 'yes' ? 'text-white' : 'text-blush-400'"
                  ></i>
                  <span>สะดวก</span>
                </button>
                <button
                  type="button"
                  class="py-3.5 px-3 rounded-2xl text-sm sm:text-[15px] font-medium transition-all duration-200 border flex items-center justify-center gap-2"
                  :class="
                    form.attending === 'no'
                      ? 'btn-rose border-transparent'
                      : 'bg-white text-ink border-[#E7D2D6] hover:border-blush-300 hover:bg-blush-50/60'
                  "
                  @click="selectAttending('no')"
                >
                  <i
                    class="fa-regular fa-circle-xmark text-xs"
                    :class="form.attending === 'no' ? 'text-white' : 'text-ink-muted'"
                  ></i>
                  <span>ไม่สะดวก</span>
                </button>
              </div>
            </div>

            <!-- Field 4: จำนวนผู้ติดตาม (นับรวมตัวท่าน) * with easy +/- stepper -->
            <div>
              <label for="rsvp-guests" class="block text-sm font-medium text-ink mb-2">
                จำนวนผู้ติดตาม (นับรวมตัวท่าน) <span class="text-blush-500">*</span>
              </label>
              <div class="flex items-center gap-2.5">
                <button
                  type="button"
                  :disabled="form.attending === 'no'"
                  class="w-12 h-12 rounded-2xl bg-white border border-[#E7D2D6] text-blush-600 hover:bg-blush-50 hover:border-blush-400 flex items-center justify-center transition-all disabled:opacity-40"
                  aria-label="ลดจำนวนผู้ติดตาม"
                  @click="stepGuests(-1)"
                >
                  <i class="fa-solid fa-minus text-xs"></i>
                </button>

                <div class="relative flex-1">
                  <input
                    id="rsvp-guests"
                    v-model="form.guests"
                    type="number"
                    min="0"
                    max="20"
                    :disabled="form.attending === 'no'"
                    :required="form.attending !== 'no'"
                    placeholder="เช่น 2"
                    class="w-full px-4 py-3 rounded-2xl bg-white border border-[#E7D2D6] text-ink placeholder-[#B8A3A7] text-center text-base font-medium shadow-[inset_0_1px_2px_rgba(176,114,123,0.06)] focus:outline-none focus:border-blush-500 focus:ring-2 focus:ring-blush-200/70 transition-all disabled:bg-blush-50/70 disabled:text-ink-muted"
                  />
                </div>

                <button
                  type="button"
                  :disabled="form.attending === 'no'"
                  class="w-12 h-12 rounded-2xl bg-white border border-[#E7D2D6] text-blush-600 hover:bg-blush-50 hover:border-blush-400 flex items-center justify-center transition-all disabled:opacity-40"
                  aria-label="เพิ่มจำนวนผู้ติดตาม"
                  @click="stepGuests(1)"
                >
                  <i class="fa-solid fa-plus text-xs"></i>
                </button>
              </div>
            </div>

            <!-- Validation message -->
            <p v-if="errorMessage" class="text-xs text-rose-600 text-center">
              {{ errorMessage }}
            </p>

            <!-- Submit Button -->
            <button
              type="submit"
              class="btn-rose w-full py-3.5 rounded-2xl text-base font-medium tracking-wide mt-2 flex items-center justify-center gap-2"
            >
              <i class="fa-solid fa-paper-plane text-xs"></i>
              <span>ส่งคำตอบ</span>
            </button>
          </form>
        </div>
      </div>

      <!-- Subtle RSVP count badge (synced with Google Sheets when connected) -->
      <p v-if="displayCount > 0" class="text-center text-xs text-ink-muted mt-4">
        <i class="fa-solid fa-heart text-blush-400 mr-1"></i>
        มีแขกตอบรับคำเชิญแล้ว {{ displayCount }} ท่าน
      </p>
    </div>
  </section>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'

const props = defineProps({
  rsvpList: { type: Array, default: () => [] },
  totalCount: { type: Number, default: null },
})

const displayCount = computed(() =>
  props.totalCount !== null ? props.totalCount : props.rsvpList.length
)

const emit = defineEmits(['submit-rsvp'])

const form = reactive({
  name: '',
  side: 'bride',
  attending: '',
  guests: '',
})

const errorMessage = ref('')
const submittedEntry = ref(null)

function selectAttending(val) {
  form.attending = val
  if (val === 'no') {
    form.guests = '0'
  } else if (!form.guests || form.guests === '0') {
    form.guests = '1'
  }
}

function stepGuests(delta) {
  if (form.attending === 'no') return
  const current = Number(form.guests) || 0
  const next = Math.max(1, Math.min(20, current + delta))
  form.guests = String(next)
}

function handleSubmit() {
  errorMessage.value = ''
  if (!form.name) {
    errorMessage.value = 'กรุณากรอกชื่อของท่าน'
    return
  }
  if (!form.side) {
    errorMessage.value = 'กรุณาเลือกฝ่ายของท่าน'
    return
  }
  if (!form.attending) {
    errorMessage.value = 'กรุณาระบุว่าท่านสะดวกมาร่วมงานหรือไม่'
    return
  }
  if (form.attending === 'yes' && (!form.guests || Number(form.guests) < 1)) {
    errorMessage.value = 'กรุณาระบุจำนวนผู้เข้าร่วมงาน (อย่างน้อย 1 ท่าน)'
    return
  }

  const entry = {
    id: `rsvp-${Date.now()}`,
    name: form.name,
    side: form.side,
    attending: form.attending,
    guests: form.attending === 'yes' ? Number(form.guests) : 0,
    createdAt: new Date().toISOString(),
  }

  emit('submit-rsvp', entry)
  submittedEntry.value = entry
}

function resetForm() {
  submittedEntry.value = null
  form.name = ''
  form.attending = ''
  form.guests = ''
}
</script>
