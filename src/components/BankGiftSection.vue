<template>
  <section id="gift-qr" class="reveal-section py-10 sm:py-14 px-4 sm:px-6">
    <div class="max-w-[520px] mx-auto">
      <!-- Header -->
      <div class="text-center mb-7">
        <div class="inline-flex items-center gap-2.5 text-blush-500 mb-1.5">
          <span class="h-[1px] w-7 bg-blush-300"></span>
          <span class="font-serif tracking-[0.28em] uppercase text-[11px] sm:text-xs font-medium">
            Wedding Gift
          </span>
          <span class="h-[1px] w-7 bg-blush-300"></span>
        </div>
        <h2 class="text-2xl sm:text-3xl font-semibold text-ink">
          ร่วมแสดงความยินดีผ่าน QR
        </h2>
        <p class="text-xs sm:text-sm text-ink-soft mt-2 max-w-md mx-auto leading-relaxed">
          สามารถสแกน QR Code ด้านล่างและแนบสลิปการโอนเงินเพื่อส่งให้คู่บ่าวสาวได้ทันที
        </p>
      </div>

      <!-- Standalone QR + Attach Slip + Send Slip Card -->
      <form
        class="relative rounded-[32px] bg-[#FFFDFC] border border-[#E4C2C8] shadow-soft-card p-2.5 sm:p-3"
        @submit.prevent="handleSubmitSlip"
      >
        <div class="rounded-[24px] border border-[#F0D8DC] bg-gradient-to-b from-[#FFFDFC] via-[#FFFAFA] to-[#FDF5F6] p-6 sm:p-7 text-center">
          <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FBECEE] border border-[#ECCBD1] text-blush-700 text-xs font-medium mb-5">
            <i class="fa-solid fa-qrcode text-[11px]"></i>
            <span>PromptPay / โอนผ่านบัญชีธนาคาร</span>
          </div>

          <!-- Framed QR Container with delicate corner brackets -->
          <div class="relative mx-auto w-56 sm:w-60 p-3.5 rounded-[24px] bg-white border border-[#EAD0D5] shadow-sm">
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
                  v-if="showStudioButton"
                  type="button"
                  class="mt-1 text-[11px] text-blush-600 underline underline-offset-2 hover:text-blush-700"
                  @click="$emit('open-studio')"
                >
                  เปลี่ยนเป็นรูป QR จริงของบ่าวสาว
                </button>
              </div>
            </div>
          </div>

          <!-- Bank Account Details -->
          <div class="mt-5 rounded-2xl bg-white border border-[#F0DCE0] px-4 py-3.5 max-w-sm mx-auto">
            <p class="text-sm font-semibold text-ink">{{ bankGift.bankName }}</p>
            <p class="text-xs text-ink-soft mt-0.5">{{ bankGift.accountName }}</p>
            <p class="text-lg font-semibold tracking-wider text-blush-600 mt-1">
              {{ bankGift.accountNumber }}
            </p>
          </div>

          <!-- Hidden Slip File Input -->
          <input
            ref="slipInputRef"
            type="file"
            accept="image/*"
            class="hidden"
            @change="handleSlipChange"
          />

          <!-- QR Action Buttons + Attach Slip Button RIGHT TOGETHER -->
          <div class="mt-4 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              class="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-medium bg-white border border-[#E5C8CE] text-ink hover:border-blush-400 hover:bg-blush-50 transition-all"
              @click="copyAccountNumber"
            >
              <i :class="copiedAcc ? 'fa-solid fa-check text-emerald-500' : 'fa-regular fa-copy text-blush-500'"></i>
              <span>{{ copiedAcc ? 'คัดลอกเลขบัญชีแล้ว' : 'คัดลอกเลขบัญชี' }}</span>
            </button>

            <button
              type="button"
              class="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-medium transition-all border"
              :class="
                slipForm.slipPreview
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-700 hover:bg-emerald-100/70'
                  : 'btn-rose border-transparent'
              "
              @click="slipInputRef?.click()"
            >
              <i :class="slipForm.slipPreview ? 'fa-solid fa-circle-check' : 'fa-solid fa-receipt'"></i>
              <span>{{ slipForm.slipPreview ? 'เปลี่ยนรูปสลิป' : 'แนบสลิปโอนเงิน' }}</span>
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

          <!-- Slip Preview & Send Slip Section (appears smoothly once slip is attached) -->
          <div v-if="slipForm.slipPreview" class="mt-5 max-w-sm mx-auto space-y-3 text-left">
            <div class="p-3 rounded-2xl bg-white border border-emerald-200 shadow-sm flex items-center gap-3">
              <img
                :src="slipForm.slipPreview"
                alt="Transfer Slip Preview"
                class="w-12 h-14 object-cover rounded-xl border border-blush-100 cursor-pointer shrink-0"
                @click="$emit('preview-image', slipForm.slipPreview, 'สลิปการโอนเงิน')"
              />
              <div class="flex-1 min-w-0">
                <p class="text-xs sm:text-sm font-medium text-ink truncate">
                  {{ slipForm.slipFileName || 'แนบสลิปเรียบร้อยแล้ว' }}
                </p>
                <p class="text-[11px] text-emerald-600 mt-0.5 flex items-center gap-1">
                  <i class="fa-solid fa-shield-heart"></i> เก็บเป็นความลับสำหรับคู่บ่าวสาว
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

            <div class="relative">
              <span class="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-blush-400 text-xs">
                <i class="fa-regular fa-user"></i>
              </span>
              <input
                v-model.trim="slipForm.senderName"
                type="text"
                placeholder="ชื่อผู้โอน (ไม่บังคับ)"
                class="w-full pl-10 pr-4 py-3 rounded-2xl bg-white border border-[#E7D2D6] text-ink placeholder-[#B8A3A7] text-sm focus:outline-none focus:border-blush-500 focus:ring-2 focus:ring-blush-200/70 transition-all"
              />
            </div>

            <button
              type="submit"
              :disabled="submitting"
              class="btn-rose w-full py-3 rounded-2xl text-sm sm:text-base font-medium flex items-center justify-center gap-2 disabled:opacity-60"
            >
              <i class="fa-solid fa-paper-plane text-xs"></i>
              <span>{{ submitting ? 'กำลังส่งสลิป...' : 'ส่งสลิปให้คู่บ่าวสาว' }}</span>
            </button>
          </div>

          <transition name="fade">
            <div
              v-if="showSlipSuccess"
              class="mt-4 max-w-sm mx-auto p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs sm:text-sm text-center"
            >
              <i class="fa-solid fa-heart text-blush-500 mr-1"></i>
              ส่งสลิปเรียบร้อยแล้ว ขอบพระคุณสำหรับน้ำใจอันแสนอบอุ่นครับ/ค่ะ
            </div>
          </transition>
        </div>
      </form>
    </div>
  </section>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { compressImageFile } from '@/utils/storage'

const props = defineProps({
  bankGift: { type: Object, required: true },
  showStudioButton: { type: Boolean, default: false },
})

const emit = defineEmits(['submit-slip', 'preview-image', 'open-studio'])

const slipInputRef = ref(null)
const copiedAcc = ref(false)
const submitting = ref(false)
const showSlipSuccess = ref(false)

const slipForm = reactive({
  senderName: '',
  slipPreview: '',
  slipFileName: '',
})

async function handleSlipChange(e) {
  const file = e.target.files?.[0]
  if (!file) return
  try {
    slipForm.slipPreview = await compressImageFile(file, 1000, 0.82)
    slipForm.slipFileName = file.name
  } catch {
    slipForm.slipPreview = ''
  }
}

function clearSlip() {
  slipForm.slipPreview = ''
  slipForm.slipFileName = ''
  if (slipInputRef.value) slipInputRef.value.value = ''
}

function handleSubmitSlip() {
  if (!slipForm.slipPreview) return
  submitting.value = true

  emit('submit-slip', {
    id: `slip-${Date.now()}`,
    senderName: slipForm.senderName || 'แขกผู้มีเกียรติ',
    slipData: slipForm.slipPreview,
    createdAt: new Date().toISOString(),
  })

  slipForm.senderName = ''
  clearSlip()
  submitting.value = false
  showSlipSuccess.value = true
  setTimeout(() => {
    showSlipSuccess.value = false
  }, 4500)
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
</script>
