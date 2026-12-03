<template>
  <div
    class="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#4A3638]/65 p-0 sm:p-4"
    @click.self="$emit('close')"
  >
    <div
      class="w-full sm:max-w-xl max-h-[88vh] bg-[#FFFDFB] rounded-t-[30px] sm:rounded-[30px] border border-blush-200 shadow-2xl flex flex-col overflow-hidden"
    >
      <!-- Modal Header -->
      <div class="px-6 py-4 border-b border-blush-100 flex items-center justify-between bg-blush-50/70">
        <div>
          <h3 class="text-base sm:text-lg font-semibold text-ink flex items-center gap-2">
            <i class="fa-solid fa-wand-magic-sparkles text-blush-500"></i>
            จัดการรูปภาพและข้อมูลการ์ดเอง
          </h3>
          <p class="text-xs text-ink-muted">อัปโหลดรูปของบ่าวสาว รูป QR หรือแก้ข้อมูลได้ทันที</p>
        </div>
        <button
          type="button"
          class="w-9 h-9 rounded-full bg-white border border-blush-200 text-ink-soft hover:text-ink flex items-center justify-center"
          @click="$emit('close')"
        >
          <i class="fa-solid fa-xmark"></i>
        </button>
      </div>

      <!-- Tabs -->
      <div class="flex border-b border-blush-100 px-4 pt-2 gap-2 bg-white">
        <button
          v-for="tab in tabs"
          :key="tab.id"
          type="button"
          class="px-4 py-2 text-xs sm:text-sm font-medium border-b-2 transition-colors"
          :class="
            activeTab === tab.id
              ? 'border-blush-500 text-blush-600'
              : 'border-transparent text-ink-muted hover:text-ink'
          "
          @click="activeTab = tab.id"
        >
          {{ tab.label }}
        </button>
      </div>

      <!-- Body -->
      <div class="p-5 sm:p-6 overflow-y-auto space-y-5 flex-1">
        <!-- TAB 1: PHOTOS UPLOAD -->
        <div v-if="activeTab === 'photos'" class="space-y-5">
          <!-- Hero & Envelope Card -->
          <div class="p-4 rounded-2xl bg-blush-50/50 border border-blush-200/70 space-y-3">
            <p class="text-sm font-semibold text-ink">1. รูปปกซองจดหมาย &amp; รูปหน้าแรก (Hero)</p>
            <div class="flex items-center gap-4">
              <img :src="draft.photos.hero" class="w-16 h-20 object-cover rounded-xl border border-white shadow-sm" alt="Hero preview" />
              <label class="cursor-pointer px-4 py-2 rounded-xl bg-white border border-blush-300 text-xs sm:text-sm font-medium text-blush-600 hover:bg-blush-50">
                <i class="fa-solid fa-upload mr-1.5"></i> อัปโหลดรูปหน้าปก
                <input type="file" accept="image/*" class="hidden" @change="(e) => uploadSingle(e, 'hero')" />
              </label>
            </div>
          </div>

          <!-- Single Featured Photo -->
          <div class="p-4 rounded-2xl bg-blush-50/50 border border-blush-200/70 space-y-3">
            <p class="text-sm font-semibold text-ink">2. รูปเดียวเด่น (Single Feature)</p>
            <div class="flex items-center gap-4">
              <img :src="draft.photos.singleFeature" class="w-16 h-20 object-cover rounded-xl border border-white shadow-sm" alt="Single preview" />
              <label class="cursor-pointer px-4 py-2 rounded-xl bg-white border border-blush-300 text-xs sm:text-sm font-medium text-blush-600 hover:bg-blush-50">
                <i class="fa-solid fa-upload mr-1.5"></i> เปลี่ยนรูปเดี่ยว
                <input type="file" accept="image/*" class="hidden" @change="(e) => uploadSingle(e, 'singleFeature')" />
              </label>
            </div>
          </div>

          <!-- Two-Photo Pair -->
          <div class="p-4 rounded-2xl bg-blush-50/50 border border-blush-200/70 space-y-3">
            <p class="text-sm font-semibold text-ink">3. ชุดสองรูปคู่ (Duo Pair)</p>
            <div class="grid grid-cols-2 gap-3">
              <div v-for="(item, idx) in draft.photos.duoPair" :key="item.id || idx" class="bg-white p-2.5 rounded-xl border border-blush-100 text-center space-y-2">
                <img :src="item.src" class="w-full aspect-[3/4] object-cover rounded-lg" alt="Duo preview" />
                <label class="inline-block cursor-pointer px-3 py-1.5 rounded-lg bg-blush-50 text-xs font-medium text-blush-600 hover:bg-blush-100">
                  เปลี่ยนรูปที่ {{ idx + 1 }}
                  <input type="file" accept="image/*" class="hidden" @change="(e) => uploadDuo(e, idx)" />
                </label>
              </div>
            </div>
          </div>

          <!-- Multi-Photo Gallery -->
          <div class="p-4 rounded-2xl bg-blush-50/50 border border-blush-200/70 space-y-3">
            <div class="flex items-center justify-between">
              <p class="text-sm font-semibold text-ink">4. แกลเลอรีหลายๆรูป ({{ draft.photos.gallery.length }} รูป)</p>
              <label class="cursor-pointer px-3 py-1.5 rounded-xl btn-rose text-xs font-medium">
                <i class="fa-solid fa-plus mr-1"></i> เพิ่มรูป
                <input type="file" accept="image/*" multiple class="hidden" @change="uploadGalleryMultiple" />
              </label>
            </div>
            <div class="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
              <div v-for="(photo, idx) in draft.photos.gallery" :key="photo.id || idx" class="relative group aspect-square rounded-xl overflow-hidden border border-white shadow-sm">
                <img :src="photo.src" class="w-full h-full object-cover" alt="Gallery item" />
                <button
                  v-if="draft.photos.gallery.length > 1"
                  type="button"
                  class="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/60 text-white text-[10px] flex items-center justify-center opacity-90 hover:bg-rose-600"
                  title="ลบรูปนี้"
                  @click="draft.photos.gallery.splice(idx, 1)"
                >
                  <i class="fa-solid fa-trash"></i>
                </button>
              </div>
            </div>
          </div>

          <!-- Bank QR Upload -->
          <div class="p-4 rounded-2xl bg-blush-50/50 border border-blush-200/70 space-y-3">
            <p class="text-sm font-semibold text-ink">5. รูป QR ธนาคาร / PromptPay</p>
            <div class="flex items-center gap-4">
              <div class="w-16 h-16 rounded-xl bg-white border border-blush-200 flex items-center justify-center overflow-hidden">
                <img v-if="draft.bankGift.qrImage" :src="draft.bankGift.qrImage" class="w-full h-full object-contain" alt="QR preview" />
                <i v-else class="fa-solid fa-qrcode text-2xl text-blush-400"></i>
              </div>
              <label class="cursor-pointer px-4 py-2 rounded-xl bg-white border border-blush-300 text-xs sm:text-sm font-medium text-blush-600 hover:bg-blush-50">
                <i class="fa-solid fa-upload mr-1.5"></i> อัปโหลดรูป QR ธนาคาร
                <input type="file" accept="image/*" class="hidden" @change="uploadQr" />
              </label>
            </div>
          </div>
        </div>

        <!-- TAB 2: INFO & GOOGLE MAPS API -->
        <div v-else class="space-y-4">
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-medium text-ink mb-1">ชื่อเล่นเจ้าสาว</label>
              <input v-model="draft.couple.brideNickname" type="text" class="w-full px-3.5 py-2.5 rounded-xl border border-blush-200 text-sm bg-white" />
            </div>
            <div>
              <label class="block text-xs font-medium text-ink mb-1">ชื่อเล่นเจ้าบ่าว</label>
              <input v-model="draft.couple.groomNickname" type="text" class="w-full px-3.5 py-2.5 rounded-xl border border-blush-200 text-sm bg-white" />
            </div>
            <div>
              <label class="block text-xs font-medium text-ink mb-1">เบอร์โทรเจ้าสาว</label>
              <input v-model="draft.couple.bridePhone" type="text" class="w-full px-3.5 py-2.5 rounded-xl border border-blush-200 text-sm bg-white" />
            </div>
            <div>
              <label class="block text-xs font-medium text-ink mb-1">เบอร์โทรเจ้าบ่าว</label>
              <input v-model="draft.couple.groomPhone" type="text" class="w-full px-3.5 py-2.5 rounded-xl border border-blush-200 text-sm bg-white" />
            </div>
          </div>

          <div class="pt-2 border-t border-blush-100 space-y-3">
            <p class="text-xs font-semibold text-blush-600 uppercase tracking-wider">บัญชีธนาคาร</p>
            <input v-model="draft.bankGift.bankName" type="text" placeholder="ชื่อธนาคาร" class="w-full px-3.5 py-2.5 rounded-xl border border-blush-200 text-sm bg-white" />
            <input v-model="draft.bankGift.accountName" type="text" placeholder="ชื่อบัญชี" class="w-full px-3.5 py-2.5 rounded-xl border border-blush-200 text-sm bg-white" />
            <input v-model="draft.bankGift.accountNumber" type="text" placeholder="เลขที่บัญชี" class="w-full px-3.5 py-2.5 rounded-xl border border-blush-200 text-sm bg-white" />
          </div>

          <div class="pt-2 border-t border-blush-100 space-y-3">
            <p class="text-xs font-semibold text-blush-600 uppercase tracking-wider">สถานที่ &amp; Google Maps API</p>
            <input v-model="draft.location.venueNameTH" type="text" placeholder="ชื่อสถานที่ (ภาษาไทย)" class="w-full px-3.5 py-2.5 rounded-xl border border-blush-200 text-sm bg-white" />
            <div class="grid grid-cols-2 gap-3">
              <input v-model.number="draft.location.lat" type="number" step="0.0001" placeholder="Latitude" class="w-full px-3.5 py-2.5 rounded-xl border border-blush-200 text-sm bg-white" />
              <input v-model.number="draft.location.lng" type="number" step="0.0001" placeholder="Longitude" class="w-full px-3.5 py-2.5 rounded-xl border border-blush-200 text-sm bg-white" />
            </div>
            <div>
              <label class="block text-xs font-medium text-ink mb-1">Google Maps JavaScript API Key (ถ้ามี)</label>
              <input
                v-model.trim="draft.location.googleMapsApiKey"
                type="text"
                placeholder="AIzaSy... (ปล่อยว่างเพื่อใช้แผนที่ฝังอัตโนมัติ)"
                class="w-full px-3.5 py-2.5 rounded-xl border border-blush-200 text-sm bg-white"
              />
            </div>
          </div>

          <div class="pt-2 border-t border-blush-100 space-y-3">
            <p class="text-xs font-semibold text-blush-600 uppercase tracking-wider">เชื่อมต่อ Google Sheets (Apps Script)</p>
            <div>
              <label class="block text-xs font-medium text-ink mb-1">Google Apps Script Web App URL</label>
              <input
                v-model.trim="draft.backend.googleScriptUrl"
                type="url"
                placeholder="https://script.google.com/macros/s/.../exec"
                class="w-full px-3.5 py-2.5 rounded-xl border border-blush-200 text-sm bg-white"
              />
              <p class="text-[11px] text-ink-muted mt-1">
                เมื่อใส่ URL นี้แล้ว คำอวยพร รูป Share Moment สลิป และ RSVP จะบันทึกลง Google Sheet &amp; Drive จริง
              </p>
            </div>
          </div>
        </div>
      </div>

      <!-- Footer -->
      <div class="px-6 py-4 border-t border-blush-100 bg-white flex items-center justify-between gap-3">
        <button
          type="button"
          class="text-xs text-ink-muted hover:text-rose-600 underline underline-offset-2"
          @click="$emit('reset')"
        >
          รีเซ็ตค่าเริ่มต้น
        </button>
        <div class="flex gap-2.5">
          <button
            type="button"
            class="px-4 py-2.5 rounded-xl text-sm border border-blush-200 text-ink hover:bg-blush-50"
            @click="$emit('close')"
          >
            ยกเลิก
          </button>
          <button
            type="button"
            class="btn-rose px-5 py-2.5 rounded-xl text-sm font-medium"
            @click="save"
          >
            บันทึกการเปลี่ยนแปลง
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { compressImageFile } from '@/utils/storage'

const props = defineProps({
  config: { type: Object, required: true },
})

const emit = defineEmits(['close', 'save', 'reset'])

const activeTab = ref('photos')
const tabs = [
  { id: 'photos', label: 'อัปโหลดรูปภาพ' },
  { id: 'info', label: 'ข้อมูล & แผนที่' },
]

// Deep clone config for editing
const draft = ref(JSON.parse(JSON.stringify(props.config)))

async function uploadSingle(e, field) {
  const file = e.target.files?.[0]
  if (!file) return
  const dataUrl = await compressImageFile(file, 1400, 0.86)
  draft.value.photos[field] = dataUrl
  if (field === 'hero') {
    draft.value.photos.envelopeCard = dataUrl
  }
}

async function uploadDuo(e, idx) {
  const file = e.target.files?.[0]
  if (!file) return
  const dataUrl = await compressImageFile(file, 1200, 0.85)
  draft.value.photos.duoPair[idx].src = dataUrl
}

async function uploadGalleryMultiple(e) {
  const files = Array.from(e.target.files || [])
  for (const file of files) {
    const dataUrl = await compressImageFile(file, 1200, 0.84)
    draft.value.photos.gallery.push({
      id: `gal-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      src: dataUrl,
      caption: 'ความทรงจำแสนพิเศษ',
    })
  }
  e.target.value = ''
}

async function uploadQr(e) {
  const file = e.target.files?.[0]
  if (!file) return
  draft.value.bankGift.qrImage = await compressImageFile(file, 900, 0.9)
}

function save() {
  emit('save', JSON.parse(JSON.stringify(draft.value)))
}
</script>
