<template>
  <section id="wishes" class="reveal-section py-12 sm:py-16 px-4 sm:px-6">
    <div class="max-w-[520px] mx-auto space-y-8">
      <!-- Header -->
      <div class="text-center">
        <div class="inline-flex items-center gap-2.5 text-blush-500 mb-1.5">
          <span class="h-[1px] w-7 bg-blush-300"></span>
          <span class="font-serif tracking-[0.28em] uppercase text-[11px] sm:text-xs font-medium">
            Wishes &amp; Wedding Gift
          </span>
          <span class="h-[1px] w-7 bg-blush-300"></span>
        </div>
        <h2 class="text-2xl sm:text-3xl font-semibold text-ink">
          เขียนคำอวยพรและร่วมแสดงความยินดี
        </h2>
        <p class="text-xs sm:text-sm text-ink-soft mt-2 max-w-md mx-auto leading-relaxed">
          ทุกคำอวยพรของท่านคือของขวัญอันล้ำค่า สามารถสแกน QR แนบสลิป และส่งคำอวยพรถึงคู่บ่าวสาวในกล่องด้านล่างได้เลย
        </p>
      </div>

      <!-- Unified Luxury Stationery Card: QR + Attach Slip + Blessing Form TOGETHER -->
      <form
        class="relative rounded-[32px] bg-[#FFFDFC] border border-[#E4C2C8] shadow-soft-card p-2.5 sm:p-3"
        @submit.prevent="handleSubmitWish"
      >
        <div class="rounded-[24px] border border-[#F0D8DC] bg-gradient-to-b from-[#FFFDFC] via-[#FFFAFA] to-[#FDF5F6] overflow-hidden">
          <!-- ==================== PART 1: BANK QR + ATTACH SLIP TOGETHER ==================== -->
          <div class="p-6 sm:p-7 text-center">
            <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FBECEE] border border-[#ECCBD1] text-blush-700 text-xs font-medium mb-5">
              <i class="fa-solid fa-qrcode text-[11px]"></i>
              <span>สแกน QR ร่วมแสดงความยินดี &amp; แนบสลิป</span>
            </div>

            <!-- Framed QR Container with delicate corner brackets -->
            <div class="relative mx-auto w-56 sm:w-60 p-3.5 rounded-[24px] bg-white border border-[#EAD0D5] shadow-sm">
              <!-- Corner accents -->
              <span class="pointer-events-none absolute top-2 left-2 w-3.5 h-3.5 border-t-2 border-l-2 border-blush-300 rounded-tl-md"></span>
              <span class="pointer-events-none absolute top-2 right-2 w-3.5 h-3.5 border-t-2 border-r-2 border-blush-300 rounded-tr-md"></span>
              <span class="pointer-events-none absolute bottom-2 left-2 w-3.5 h-3.5 border-b-2 border-l-2 border-blush-300 rounded-bl-md"></span>
              <span class="pointer-events-none absolute bottom-2 right-2 w-3.5 h-3.5 border-b-2 border-r-2 border-blush-300 rounded-br-md"></span>

              <div class="aspect-square w-full flex items-center justify-center overflow-hidden rounded-xl bg-white">
                <img
                  v-if="bankGift.qrImage"
                  :src="bankGift.qrImage"
                  alt="Bank QR Code"
                  class="w-full h-full object-contain cursor-pointer"
                  @click="$emit('preview-image', bankGift.qrImage, `${bankGift.bankName} - ${bankGift.accountName}`)"
                />
                <!-- Clean default wedding QR placeholder -->
                <div v-else class="w-full h-full flex flex-col items-center justify-center">
                  <svg viewBox="0 0 120 120" class="w-36 h-36 sm:w-40 sm:h-40 text-ink" fill="currentColor" aria-label="Sample Wedding QR Code">
                    <path d="M8 8h28v28H8V8zm6 6v16h16V14H14zm4 4h8v8h-8v-8z"/>
                    <path d="M84 8h28v28H84V8zm6 6v16h16V14H90zm4 4h8v8h-8v-8z"/>
                    <path d="M8 84h28v28H8V84zm6 6v16h16V90H14zm4 4h8v8h-8v-8z"/>
                    <rect x="44" y="10" width="6" height="6" rx="1"/>
                    <rect x="56" y="10" width="6" height="6" rx="1"/>
                    <rect x="68" y="10" width="6" height="6" rx="1"/>
                    <rect x="44" y="22" width="12" height="6" rx="1"/>
                    <rect x="64" y="22" width="10" height="6" rx="1"/>
                    <rect x="48" y="34" width="6" height="6" rx="1"/>
                    <rect x="60" y="34" width="12" height="6" rx="1"/>
                    <rect x="10" y="46" width="8" height="6" rx="1"/>
                    <rect x="24" y="46" width="10" height="6" rx="1"/>
                    <rect x="14" y="58" width="12" height="6" rx="1"/>
                    <rect x="30" y="64" width="6" height="10" rx="1"/>
                    <rect x="86" y="46" width="8" height="6" rx="1"/>
                    <rect x="100" y="46" width="10" height="6" rx="1"/>
                    <rect x="88" y="58" width="14" height="6" rx="1"/>
                    <rect x="96" y="70" width="14" height="6" rx="1"/>
                    <rect x="44" y="84" width="8" height="6" rx="1"/>
                    <rect x="58" y="84" width="12" height="6" rx="1"/>
                    <rect x="76" y="84" width="8" height="6" rx="1"/>
                    <rect x="92" y="84" width="16" height="6" rx="1"/>
                    <rect x="46" y="96" width="12" height="6" rx="1"/>
                    <rect x="66" y="96" width="8" height="12" rx="1"/>
                    <rect x="82" y="96" width="10" height="6" rx="1"/>
                    <rect x="98" y="96" width="12" height="12" rx="1"/>
                    <rect x="44" y="106" width="16" height="6" rx="1"/>
                    <rect x="80" y="106" width="12" height="6" rx="1"/>
                    <circle cx="60" cy="60" r="14" fill="#FBECEE"/>
                    <path d="M60 67.5s-7.5-4.6-7.5-9.8a4.2 4.2 0 0 1 7.5-2.6 4.2 4.2 0 0 1 7.5 2.6c0 5.2-7.5 9.8-7.5 9.8z" fill="#C8828A"/>
                  </svg>
                  <button
                    type="button"
                    class="mt-1 text-[11px] text-blush-600 underline underline-offset-2 hover:text-blush-700"
                    @click="$emit('open-studio')"
                  >
                    เปลี่ยนเป็นรูป QR จริงของบ่าวสาว
                  </button>
                </div>
              </div>
            </div>

            <!-- Bank Account Info Box -->
            <div class="mt-5 rounded-2xl bg-white border border-[#F0DCE0] px-4 py-3.5 max-w-sm mx-auto">
              <p class="text-sm font-semibold text-ink">{{ bankGift.bankName }}</p>
              <p class="text-xs text-ink-soft mt-0.5">{{ bankGift.accountName }}</p>
              <p class="text-lg font-semibold tracking-wider text-blush-600 mt-1">
                {{ bankGift.accountNumber }}
              </p>
            </div>

            <!-- Hidden Slip Input -->
            <input
              ref="slipInputRef"
              type="file"
              accept="image/*"
              class="hidden"
              @change="handleSlipChange"
            />

            <!-- Action Buttons TOGETHER right below QR: Copy Account + Attach Slip (+ Save QR) -->
            <div class="mt-4 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                class="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-medium bg-white border border-[#E5C8CE] text-ink hover:border-blush-400 hover:bg-blush-50 transition-all"
                @click="copyAccountNumber"
              >
                <i :class="copiedAcc ? 'fa-solid fa-check text-emerald-500' : 'fa-regular fa-copy text-blush-500'"></i>
                <span>{{ copiedAcc ? 'คัดลอกเลขบัญชีแล้ว' : 'คัดลอกเลขบัญชี' }}</span>
              </button>

              <!-- Attach Transfer Slip button right next to QR controls -->
              <button
                type="button"
                class="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-medium transition-all border"
                :class="
                  wishForm.slipPreview
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-700 hover:bg-emerald-100/70'
                    : 'btn-rose border-transparent'
                "
                @click="slipInputRef?.click()"
              >
                <i :class="wishForm.slipPreview ? 'fa-solid fa-circle-check' : 'fa-solid fa-receipt'"></i>
                <span>{{ wishForm.slipPreview ? 'เปลี่ยนรูปสลิป' : 'แนบสลิปโอนเงิน' }}</span>
              </button>

              <button
                v-if="bankGift.qrImage"
                type="button"
                class="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-medium bg-blush-50 border border-blush-200 text-blush-700 hover:bg-blush-100 transition-all"
                @click="downloadQr"
              >
                <i class="fa-solid fa-download text-xs"></i>
                <span>บันทึกรูป QR</span>
              </button>
            </div>

            <!-- Inline Slip Preview right inside the QR panel once attached -->
            <div
              v-if="wishForm.slipPreview"
              class="mt-4 max-w-sm mx-auto p-3 rounded-2xl bg-white border border-emerald-200 shadow-sm flex items-center gap-3 text-left"
            >
              <img
                :src="wishForm.slipPreview"
                alt="Transfer Slip Preview"
                class="w-12 h-14 object-cover rounded-xl border border-blush-100 cursor-pointer shrink-0"
                @click="$emit('preview-image', wishForm.slipPreview, 'สลิปการโอนเงิน')"
              />
              <div class="flex-1 min-w-0">
                <p class="text-xs sm:text-sm font-medium text-ink truncate">
                  {{ wishForm.slipFileName || 'แนบสลิปเรียบร้อยแล้ว' }}
                </p>
                <p class="text-[11px] text-emerald-600 mt-0.5 flex items-center gap-1">
                  <i class="fa-solid fa-shield-heart"></i> แนบสลิปแล้ว (เก็บเป็นความลับสำหรับบ่าวสาว)
                </p>
              </div>
              <button
                type="button"
                class="w-8 h-8 rounded-full bg-blush-50 text-blush-600 hover:bg-blush-100 flex items-center justify-center shrink-0"
                title="ลบสลิป"
                @click="clearSlip"
              >
                <i class="fa-solid fa-xmark text-xs"></i>
              </button>
            </div>
          </div>

          <!-- Elegant Stationery Perforated Divider -->
          <div class="relative flex items-center justify-center px-6">
            <div class="w-full border-t border-dashed border-[#E4C2C8]"></div>
            <span class="shrink-0 mx-3 text-xs font-medium text-blush-500 flex items-center gap-1.5">
              <i class="fa-solid fa-heart text-[10px]"></i>
              เขียนคำอวยพร
              <i class="fa-solid fa-heart text-[10px]"></i>
            </span>
            <div class="w-full border-t border-dashed border-[#E4C2C8]"></div>
          </div>

          <!-- ==================== PART 2: BLESSING INPUTS & SUBMIT ==================== -->
          <div class="p-6 sm:p-7 space-y-4">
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
                  class="w-full pl-11 pr-4 py-3 rounded-2xl bg-white border border-[#E7D2D6] text-ink placeholder-[#B8A3A7] text-sm focus:outline-none focus:border-blush-500 focus:ring-2 focus:ring-blush-200/70 transition-all"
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

            <!-- Submit Wish + Slip Button -->
            <button
              type="submit"
              :disabled="submitting"
              class="btn-rose w-full py-3.5 rounded-2xl text-base font-medium flex items-center justify-center gap-2 disabled:opacity-60"
            >
              <i class="fa-solid fa-paper-plane text-sm"></i>
              <span>
                {{
                  submitting
                    ? 'กำลังส่งคำอวยพร...'
                    : wishForm.slipPreview
                      ? 'ส่งคำอวยพรพร้อมสลิป'
                      : 'ส่งคำอวยพร'
                }}
              </span>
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
        </div>
      </form>

      <!-- Guestbook Wall (Wishes List) -->
      <div v-if="wishes.length > 0" class="space-y-4">
        <div class="flex items-center justify-between px-1">
          <h3 class="text-base sm:text-lg font-semibold text-ink">
            สมุดอวยพร ({{ wishes.length }})
          </h3>
          <span class="font-serif italic text-xs text-blush-500">Guestbook</span>
        </div>

        <div class="space-y-3 max-h-[380px] overflow-y-auto pr-1">
          <article
            v-for="wish in wishes"
            :key="wish.id"
            class="rounded-2xl bg-white border border-blush-200/80 p-4 shadow-sm"
          >
            <div class="flex items-start justify-between gap-2 mb-1.5">
              <div class="flex items-center gap-2.5">
                <div class="w-8 h-8 rounded-full bg-blush-100 text-blush-600 flex items-center justify-center text-xs font-semibold">
                  {{ wish.name.charAt(0) }}
                </div>
                <div>
                  <p class="text-sm font-semibold text-ink leading-tight">{{ wish.name }}</p>
                  <p class="text-[11px] text-ink-muted">{{ formatDate(wish.createdAt) }}</p>
                </div>
              </div>
              <span
                v-if="wish.hasSlip"
                class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-medium bg-blush-50 text-blush-600 border border-blush-200"
              >
                <i class="fa-solid fa-gift text-[9px]"></i> แนบสลิปแล้ว
              </span>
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
import { compressImageFile } from '@/utils/storage'

const props = defineProps({
  bankGift: { type: Object, required: true },
  wishes: { type: Array, default: () => [] },
})

const emit = defineEmits(['submit-wish', 'preview-image', 'open-studio'])

const slipInputRef = ref(null)
const copiedAcc = ref(false)
const submitting = ref(false)
const showSuccessToast = ref(false)

const wishForm = reactive({
  name: '',
  message: '',
  slipPreview: '',
  slipFileName: '',
})

async function handleSlipChange(e) {
  const file = e.target.files?.[0]
  if (!file) return
  try {
    wishForm.slipPreview = await compressImageFile(file, 1000, 0.82)
    wishForm.slipFileName = file.name
  } catch {
    wishForm.slipPreview = ''
  }
}

function clearSlip() {
  wishForm.slipPreview = ''
  wishForm.slipFileName = ''
  if (slipInputRef.value) slipInputRef.value.value = ''
}

function handleSubmitWish() {
  if (!wishForm.name || !wishForm.message) return
  submitting.value = true

  const newWish = {
    id: `wish-${Date.now()}`,
    name: wishForm.name,
    message: wishForm.message,
    hasSlip: Boolean(wishForm.slipPreview),
    slipData: wishForm.slipPreview || null,
    createdAt: new Date().toISOString(),
  }

  emit('submit-wish', newWish)

  wishForm.name = ''
  wishForm.message = ''
  clearSlip()
  submitting.value = false
  showSuccessToast.value = true
  setTimeout(() => {
    showSuccessToast.value = false
  }, 4000)
}

async function copyAccountNumber() {
  const cleanNum = props.bankGift.accountNumber.replace(/[^0-9]/g, '')
  try {
    await navigator.clipboard.writeText(cleanNum)
    copiedAcc.value = true
    setTimeout(() => {
      copiedAcc.value = false
    }, 2200)
  } catch {
    copiedAcc.value = false
  }
}

function downloadQr() {
  if (!props.bankGift.qrImage) return
  const link = document.createElement('a')
  link.href = props.bankGift.qrImage
  link.download = 'wedding-gift-qr.jpg'
  link.click()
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
