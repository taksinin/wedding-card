<template>
  <div
    class="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#3C282B]/70 p-0 sm:p-4"
    @click.self="$emit('close')"
  >
    <div
      class="w-full sm:max-w-3xl max-h-[90vh] bg-[#FFFDFB] rounded-t-[30px] sm:rounded-[30px] border border-blush-200 shadow-2xl flex flex-col overflow-hidden"
    >
      <!-- Header -->
      <div class="px-5 sm:px-6 py-4 border-b border-blush-100 bg-blush-50/80 flex items-center justify-between gap-3">
        <div>
          <h3 class="text-base sm:text-lg font-semibold text-ink flex items-center gap-2">
            <i class="fa-solid fa-crown text-blush-500"></i>
            หน้าจัดการสำหรับคู่บ่าวสาว (Admin)
          </h3>
          <p class="text-xs text-ink-muted mt-0.5">
            <span v-if="cloudConnected" class="text-emerald-600 font-medium">
              <i class="fa-solid fa-circle-check mr-1"></i>เชื่อมต่อ Google Sheets + Drive แล้ว
            </span>
            <span v-else class="text-amber-600">
              <i class="fa-solid fa-database mr-1"></i>โหมดข้อมูลในเครื่อง (ยังไม่ได้ใส่ Google Script URL)
            </span>
          </p>
        </div>

        <button
          type="button"
          class="w-9 h-9 rounded-full bg-white border border-blush-200 text-ink-soft hover:text-ink flex items-center justify-center shrink-0"
          @click="$emit('close')"
        >
          <i class="fa-solid fa-xmark"></i>
        </button>
      </div>

      <!-- STEP 1: PIN LOCK SCREEN -->
      <div v-if="!unlocked" class="p-7 sm:p-10 text-center space-y-5">
        <div class="w-16 h-16 mx-auto rounded-full bg-blush-100 text-blush-600 flex items-center justify-center text-2xl">
          <i class="fa-solid fa-lock"></i>
        </div>
        <div>
          <h4 class="text-lg font-semibold text-ink">กรอกรหัสผ่านคู่บ่าวสาว</h4>
          <p class="text-xs sm:text-sm text-ink-muted mt-1">
            เพื่อดูรายชื่อแขก RSVP สรุปจำนวนผู้เข้าร่วมงาน และรูปสลิปโอนเงินทั้งหมด
          </p>
        </div>

        <form class="max-w-xs mx-auto space-y-3" @submit.prevent="unlock">
          <input
            v-model.trim="pinInput"
            type="password"
            inputmode="numeric"
            required
            placeholder="กรอกรหัส PIN (ค่าเริ่มต้น 2026)"
            class="w-full px-4 py-3 rounded-2xl bg-white border border-blush-200 text-center text-base tracking-widest focus:outline-none focus:border-blush-500"
          />
          <p v-if="pinError" class="text-xs text-rose-600">{{ pinError }}</p>
          <button
            type="submit"
            :disabled="loading"
            class="btn-rose w-full py-3 rounded-2xl text-sm font-medium disabled:opacity-60"
          >
            {{ loading ? 'กำลังตรวจสอบและดึงข้อมูล...' : 'เข้าสู่หน้าคู่บ่าวสาว' }}
          </button>
        </form>
      </div>

      <!-- STEP 2: UNLOCKED DASHBOARD -->
      <template v-else>
        <!-- Quick Actions & Tabs -->
        <div class="px-5 py-3 border-b border-blush-100 bg-white flex flex-wrap items-center justify-between gap-2">
          <div class="flex flex-wrap gap-1.5">
            <button
              v-for="tab in tabs"
              :key="tab.id"
              type="button"
              class="px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-all"
              :class="
                activeTab === tab.id
                  ? 'btn-rose'
                  : 'bg-blush-50 text-ink-soft hover:bg-blush-100'
              "
              @click="activeTab = tab.id"
            >
              {{ tab.label }} ({{ tab.count }})
            </button>
          </div>

          <div class="flex items-center gap-2">
            <a
              v-if="sheetUrl"
              :href="sheetUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="px-3 py-1.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 inline-flex items-center gap-1.5"
            >
              <i class="fa-solid fa-table"></i> เปิด Google Sheet
            </a>
            <button
              v-if="cloudConnected"
              type="button"
              :disabled="loading"
              class="px-3 py-1.5 rounded-full text-xs font-medium bg-white border border-blush-200 text-blush-600 hover:bg-blush-50 inline-flex items-center gap-1"
              @click="refreshCloudAdmin"
            >
              <i class="fa-solid fa-rotate" :class="{ 'animate-spin': loading }"></i> รีเฟรช
            </button>
            <button
              type="button"
              class="px-3 py-1.5 rounded-full text-xs font-medium bg-white border border-blush-200 text-ink hover:bg-blush-50 inline-flex items-center gap-1"
              @click="$emit('open-studio')"
            >
              <i class="fa-solid fa-sliders"></i> ตั้งค่าการ์ด
            </button>
          </div>
        </div>

        <!-- Body -->
        <div class="p-5 sm:p-6 overflow-y-auto space-y-5 flex-1">
          <!-- Summary Stats -->
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div class="rounded-2xl bg-blush-50/70 border border-blush-200/70 p-3.5 text-center">
              <p class="text-[11px] text-ink-muted">รวมแขกที่มาร่วมงาน</p>
              <p class="text-2xl font-bold text-blush-600 mt-0.5">{{ totalAttendingGuests }}</p>
              <p class="text-[11px] text-ink-muted">ท่าน (จาก {{ attendingEntriesCount }} กลุ่ม)</p>
            </div>
            <div class="rounded-2xl bg-white border border-blush-200/70 p-3.5 text-center">
              <p class="text-[11px] text-ink-muted">ฝ่ายเจ้าสาว / เจ้าบ่าว</p>
              <p class="text-xl font-bold text-ink mt-1">{{ brideGuests }} / {{ groomGuests }}</p>
              <p class="text-[11px] text-ink-muted">ท่านที่สะดวกมา</p>
            </div>
            <div class="rounded-2xl bg-white border border-blush-200/70 p-3.5 text-center">
              <p class="text-[11px] text-ink-muted">สลิปโอนเงิน</p>
              <p class="text-2xl font-bold text-emerald-600 mt-0.5">{{ displaySlips.length }}</p>
              <p class="text-[11px] text-ink-muted">รายการ</p>
            </div>
            <div class="rounded-2xl bg-white border border-blush-200/70 p-3.5 text-center">
              <p class="text-[11px] text-ink-muted">คำอวยพร / รูปแชร์</p>
              <p class="text-xl font-bold text-ink mt-1">{{ displayWishes.length }} / {{ displayMoments.length }}</p>
              <p class="text-[11px] text-ink-muted">รายการ</p>
            </div>
          </div>

          <!-- TAB: RSVP LIST -->
          <div v-if="activeTab === 'rsvp'" class="space-y-3">
            <div v-if="displayRsvps.length === 0" class="text-center py-10 text-sm text-ink-muted">
              ยังไม่มีแขกตอบรับคำเชิญ
            </div>
            <div v-else class="overflow-x-auto rounded-2xl border border-blush-200/80 bg-white">
              <table class="w-full text-left text-xs sm:text-sm">
                <thead class="bg-blush-50 text-ink-soft border-b border-blush-100">
                  <tr>
                    <th class="py-3 px-4 font-medium">ชื่อแขก</th>
                    <th class="py-3 px-3 font-medium">ฝ่าย</th>
                    <th class="py-3 px-3 font-medium">สถานะ</th>
                    <th class="py-3 px-3 font-medium text-center">จำนวน</th>
                    <th class="py-3 px-3 font-medium">เวลา</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-blush-100">
                  <tr v-for="item in displayRsvps" :key="item.id" class="hover:bg-blush-50/40">
                    <td class="py-3 px-4 font-medium text-ink">{{ item.name }}</td>
                    <td class="py-3 px-3 text-ink-soft">
                      {{ item.side === 'bride' ? 'ฝ่ายเจ้าสาว' : 'ฝ่ายเจ้าบ่าว' }}
                    </td>
                    <td class="py-3 px-3">
                      <span
                        class="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-medium"
                        :class="
                          item.attending === 'yes'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-gray-100 text-ink-muted'
                        "
                      >
                        {{ item.attending === 'yes' ? 'สะดวก' : 'ไม่สะดวก' }}
                      </span>
                    </td>
                    <td class="py-3 px-3 text-center font-semibold text-blush-600">
                      {{ item.attending === 'yes' ? item.guests : '-' }}
                    </td>
                    <td class="py-3 px-3 text-[11px] text-ink-muted whitespace-nowrap">
                      {{ formatDate(item.createdAt) }}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- TAB: TRANSFER SLIPS (Private to Couple) -->
          <div v-else-if="activeTab === 'slips'">
            <div v-if="displaySlips.length === 0" class="text-center py-10 text-sm text-ink-muted">
              ยังไม่มีสลิปที่แขกแนบเข้ามา
            </div>
            <div v-else class="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <div
                v-for="slip in displaySlips"
                :key="slip.id"
                class="rounded-2xl bg-white border border-blush-200 p-3 space-y-2 shadow-sm"
              >
                <div
                  class="aspect-[3/4] rounded-xl overflow-hidden bg-blush-50 cursor-pointer"
                  @click="$emit('preview-image', slip.slipData, `สลิปจาก: ${slip.senderName}`)"
                >
                  <img
                    :src="slip.slipData"
                    :alt="slip.senderName"
                    class="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <p class="text-xs sm:text-sm font-semibold text-ink truncate">{{ slip.senderName }}</p>
                  <p class="text-[11px] text-ink-muted">{{ formatDate(slip.createdAt) }}</p>
                  <a
                    v-if="slip.driveUrl"
                    :href="slip.driveUrl"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="inline-flex items-center gap-1 text-[11px] text-blush-600 hover:underline mt-1"
                  >
                    <i class="fa-brands fa-google-drive"></i> เปิดใน Drive
                  </a>
                </div>
              </div>
            </div>
          </div>

          <!-- TAB: WISHES -->
          <div v-else-if="activeTab === 'wishes'" class="space-y-3">
            <div
              v-for="wish in displayWishes"
              :key="wish.id"
              class="rounded-2xl bg-white border border-blush-200/80 p-4"
            >
              <div class="flex justify-between items-center mb-1">
                <p class="text-sm font-semibold text-ink">{{ wish.name }}</p>
                <span class="text-[11px] text-ink-muted">{{ formatDate(wish.createdAt) }}</span>
              </div>
              <p class="text-xs sm:text-sm text-ink-soft leading-relaxed">“{{ wish.message }}”</p>
            </div>
          </div>

          <!-- TAB: MOMENTS -->
          <div v-else-if="activeTab === 'moments'" class="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
            <div
              v-for="m in displayMoments"
              :key="m.id"
              class="rounded-2xl bg-white border border-blush-200/80 p-2.5 space-y-2"
            >
              <img
                :src="m.image"
                :alt="m.caption"
                class="w-full aspect-square object-cover rounded-xl cursor-pointer"
                @click="$emit('preview-image', m.image, `${m.author}: ${m.caption}`)"
              />
              <p class="text-xs text-ink line-clamp-2">{{ m.caption }}</p>
              <div class="flex justify-between text-[11px] text-ink-muted">
                <span class="truncate">{{ m.author }}</span>
                <span>♥ {{ m.likes || 0 }}</span>
              </div>
            </div>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { fetchAdminData, isCloudEnabled } from '@/utils/googleSheetsApi'

const props = defineProps({
  scriptUrl: { type: String, default: '' },
  localAdminPin: { type: String, default: '2026' },
  localRsvps: { type: Array, default: () => [] },
  localSlips: { type: Array, default: () => [] },
  localWishes: { type: Array, default: () => [] },
  localMoments: { type: Array, default: () => [] },
})

defineEmits(['close', 'preview-image', 'open-studio'])

const unlocked = ref(false)
const pinInput = ref('')
const pinError = ref('')
const loading = ref(false)
const activeTab = ref('rsvp')
const sheetUrl = ref('')

const cloudData = ref(null)
const cloudConnected = computed(() => isCloudEnabled(props.scriptUrl))

const displayRsvps = computed(() => (cloudData.value ? cloudData.value.rsvps : props.localRsvps))
const displaySlips = computed(() => (cloudData.value ? cloudData.value.slips : props.localSlips))
const displayWishes = computed(() => (cloudData.value ? cloudData.value.wishes : props.localWishes))
const displayMoments = computed(() => (cloudData.value ? cloudData.value.moments : props.localMoments))

const totalAttendingGuests = computed(() =>
  displayRsvps.value
    .filter((r) => r.attending === 'yes')
    .reduce((sum, r) => sum + (Number(r.guests) || 0), 0)
)

const attendingEntriesCount = computed(
  () => displayRsvps.value.filter((r) => r.attending === 'yes').length
)

const brideGuests = computed(() =>
  displayRsvps.value
    .filter((r) => r.attending === 'yes' && r.side === 'bride')
    .reduce((sum, r) => sum + (Number(r.guests) || 0), 0)
)

const groomGuests = computed(() =>
  displayRsvps.value
    .filter((r) => r.attending === 'yes' && r.side === 'groom')
    .reduce((sum, r) => sum + (Number(r.guests) || 0), 0)
)

const tabs = computed(() => [
  { id: 'rsvp', label: 'รายชื่อ RSVP', count: displayRsvps.value.length },
  { id: 'slips', label: 'สลิปโอนเงิน', count: displaySlips.value.length },
  { id: 'wishes', label: 'คำอวยพร', count: displayWishes.value.length },
  { id: 'moments', label: 'Share Moment', count: displayMoments.value.length },
])

async function unlock() {
  pinError.value = ''
  if (cloudConnected.value) {
    loading.value = true
    try {
      const data = await fetchAdminData(props.scriptUrl, pinInput.value)
      cloudData.value = data
      sheetUrl.value = data.sheetUrl || ''
      unlocked.value = true
    } catch (err) {
      pinError.value = err.message || 'รหัสผ่านไม่ถูกต้อง หรือไม่สามารถเชื่อมต่อ Google Sheets ได้'
    } finally {
      loading.value = false
    }
    return
  }

  // Local mode fallback verification
  if (pinInput.value === String(props.localAdminPin || '2026')) {
    unlocked.value = true
  } else {
    pinError.value = 'รหัส PIN ไม่ถูกต้อง (ค่าเริ่มต้นคือ 2026)'
  }
}

async function refreshCloudAdmin() {
  if (!cloudConnected.value || !pinInput.value) return
  loading.value = true
  try {
    const data = await fetchAdminData(props.scriptUrl, pinInput.value)
    cloudData.value = data
    sheetUrl.value = data.sheetUrl || ''
  } finally {
    loading.value = false
  }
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
