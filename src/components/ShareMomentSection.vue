<template>
  <section id="share-moment" class="reveal-section py-12 sm:py-16 px-4 sm:px-6">
    <div class="max-w-2xl mx-auto">
      <!-- Header -->
      <div class="text-center mb-8">
        <p class="font-serif tracking-[0.28em] uppercase text-[11px] text-blush-500">
          Share Your Moment
        </p>
        <h2 class="text-2xl sm:text-3xl font-semibold text-ink mt-1">
          แชร์ภาพความประทับใจในงาน
        </h2>
        <p class="text-xs sm:text-sm text-ink-soft mt-2 max-w-md mx-auto leading-relaxed">
          มาร่วมเก็บโมเมนต์แสนอบอุ่นไปด้วยกัน อัปโหลดรูปถ่ายและบอกเล่าความประทับใจในงานแต่งงานของเราได้เลย!
        </p>
      </div>

      <!-- Upload Moment Card -->
      <form class="wedding-card rounded-[28px] p-5 sm:p-7 mb-9 max-w-xl mx-auto space-y-4" @submit.prevent="handlePostMoment">
        <input
          ref="photoInputRef"
          type="file"
          accept="image/*"
          class="hidden"
          @change="handlePhotoSelect"
        />

        <!-- Photo Dropzone / Preview -->
        <div
          v-if="!momentForm.image"
          class="rounded-2xl border-2 border-dashed border-blush-300/80 bg-blush-50/40 hover:bg-blush-50 transition-all p-7 text-center cursor-pointer group"
          @click="photoInputRef?.click()"
        >
          <div class="w-12 h-12 mx-auto rounded-full bg-white border border-blush-200 flex items-center justify-center text-blush-500 mb-3 group-hover:scale-110 transition-transform">
            <i class="fa-solid fa-camera text-lg"></i>
          </div>
          <p class="text-sm font-medium text-ink">แตะเพื่อเลือกรูปภาพความประทับใจ</p>
          <p class="text-xs text-ink-muted mt-1">ถ่ายภาพจากมือถือ หรือเลือกจากแกลเลอรีของคุณ</p>
        </div>

        <div v-else class="relative rounded-2xl overflow-hidden bg-blush-50 border border-blush-200">
          <img
            :src="momentForm.image"
            alt="Selected Moment Preview"
            class="w-full max-h-72 object-cover"
          />
          <button
            type="button"
            class="absolute top-3 right-3 px-3 py-1.5 rounded-full bg-white/90 text-ink text-xs font-medium shadow hover:bg-white transition"
            @click="clearPhoto"
          >
            <i class="fa-solid fa-rotate mr-1"></i> เปลี่ยนรูป
          </button>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            v-model.trim="momentForm.author"
            type="text"
            required
            placeholder="ชื่อของคุณ *"
            class="w-full px-4 py-3 rounded-2xl bg-white border border-[#E5D5D7] text-ink placeholder-[#B5A1A4] text-sm focus:outline-none focus:border-blush-500 focus:ring-2 focus:ring-blush-200/70 transition-all"
          />
          <input
            v-model.trim="momentForm.caption"
            type="text"
            required
            placeholder="บอกเล่าความประทับใจในงาน... *"
            class="w-full px-4 py-3 rounded-2xl bg-white border border-[#E5D5D7] text-ink placeholder-[#B5A1A4] text-sm focus:outline-none focus:border-blush-500 focus:ring-2 focus:ring-blush-200/70 transition-all"
          />
        </div>

        <button
          type="submit"
          :disabled="!momentForm.image || uploading"
          class="btn-rose w-full py-3.5 rounded-2xl text-sm sm:text-base font-medium flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <i class="fa-solid fa-cloud-arrow-up"></i>
          {{ uploading ? 'กำลังอัปโหลดรูป...' : 'แชร์ภาพความประทับใจ' }}
        </button>
      </form>

      <!-- Polaroid Moment Wall -->
      <div class="grid grid-cols-2 sm:grid-cols-3 gap-3.5 sm:gap-5">
        <article
          v-for="moment in moments"
          :key="moment.id"
          class="bg-white rounded-[22px] p-2.5 sm:p-3 border border-blush-200/80 shadow-soft-card flex flex-col transition-transform duration-300 hover:-translate-y-1"
        >
          <div
            class="aspect-square rounded-[16px] overflow-hidden bg-blush-50 cursor-pointer group relative"
            @click="$emit('preview-image', moment.image, `${moment.author}: ${moment.caption}`)"
          >
            <img
              :src="moment.image"
              :alt="moment.caption"
              class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </div>

          <div class="pt-2.5 px-1 flex-1 flex flex-col justify-between">
            <p class="text-xs sm:text-[13px] text-ink leading-snug line-clamp-2">
              {{ moment.caption }}
            </p>
            <div class="flex items-center justify-between mt-2.5 pt-2 border-t border-blush-100">
              <span class="text-[11px] text-ink-muted truncate max-w-[70%]">
                โดย {{ moment.author }}
              </span>
              <button
                type="button"
                class="inline-flex items-center gap-1 text-xs transition-transform active:scale-125"
                :class="moment.liked ? 'text-blush-500 font-medium' : 'text-ink-muted hover:text-blush-500'"
                @click="$emit('toggle-like', moment.id)"
              >
                <i :class="moment.liked ? 'fa-solid fa-heart' : 'fa-regular fa-heart'"></i>
                <span>{{ moment.likes || 0 }}</span>
              </button>
            </div>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { compressImageFile } from '@/utils/storage'

defineProps({
  moments: { type: Array, default: () => [] },
})

const emit = defineEmits(['add-moment', 'toggle-like', 'preview-image'])

const photoInputRef = ref(null)
const uploading = ref(false)

const momentForm = reactive({
  image: '',
  author: '',
  caption: '',
})

async function handlePhotoSelect(e) {
  const file = e.target.files?.[0]
  if (!file) return
  uploading.value = true
  try {
    momentForm.image = await compressImageFile(file, 1200, 0.84)
  } finally {
    uploading.value = false
  }
}

function clearPhoto() {
  momentForm.image = ''
  if (photoInputRef.value) photoInputRef.value.value = ''
}

function handlePostMoment() {
  if (!momentForm.image || !momentForm.author || !momentForm.caption) return
  emit('add-moment', {
    id: `moment-${Date.now()}`,
    image: momentForm.image,
    author: momentForm.author,
    caption: momentForm.caption,
    likes: 1,
    liked: true,
    createdAt: new Date().toISOString(),
  })
  momentForm.author = ''
  momentForm.caption = ''
  clearPhoto()
}
</script>
