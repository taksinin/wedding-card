<template>
  <section id="story" class="py-10 sm:py-16 px-4 sm:px-6 space-y-16 sm:space-y-24">
    <!-- ==================== 1. SINGLE PHOTO FEATURE (รูปเดียว) ==================== -->
    <div class="reveal-section max-w-xl mx-auto text-center">
      <p class="font-serif tracking-[0.28em] uppercase text-[11px] text-blush-500">
        Our Story
      </p>
      <h2 class="font-script text-4xl sm:text-5xl text-ink mt-1 mb-6">
        Forever Begins Today
      </h2>

      <div class="relative mx-auto max-w-md group">
        <div
          class="wedding-card p-3 sm:p-4 rounded-[28px] transition-transform duration-500 hover:-translate-y-1"
        >
          <div
            class="overflow-hidden rounded-[20px] aspect-[4/5] bg-blush-50 cursor-pointer relative"
            @click="$emit('preview-image', photos.singleFeature, photos.singleCaption)"
          >
            <img
              :src="photos.singleFeature"
              alt="Featured Couple Portrait"
              class="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
            />
          </div>
          <p class="font-serif italic text-base sm:text-lg text-ink-soft mt-4 mb-1 px-2">
            “{{ photos.singleCaption }}”
          </p>
        </div>
      </div>
    </div>

    <!-- ==================== 2. TWO-PHOTO DUO LAYOUT (สองรูปคู่) ==================== -->
    <div class="reveal-section max-w-2xl mx-auto">
      <div class="text-center mb-7">
        <p class="font-serif tracking-[0.26em] uppercase text-[11px] text-blush-500">
          Sweet Memories
        </p>
        <h3 class="text-xl sm:text-2xl font-medium text-ink mt-1">
          เรื่องราวความรักของเราสองคน
        </h3>
      </div>

      <div class="grid grid-cols-2 gap-3.5 sm:gap-6 items-start">
        <div
          v-for="(item, idx) in photos.duoPair"
          :key="item.id || idx"
          class="wedding-card p-2.5 sm:p-3.5 rounded-[24px] transition-all duration-500 hover:-translate-y-1.5"
          :class="idx === 1 ? 'mt-6 sm:mt-10' : ''"
        >
          <div
            class="overflow-hidden rounded-[18px] aspect-[3/4] bg-blush-50 cursor-pointer group"
            @click="$emit('preview-image', item.src, item.caption)"
          >
            <img
              :src="item.src"
              :alt="item.caption || 'Wedding Couple Photo'"
              class="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
            />
          </div>
          <p
            v-if="item.caption"
            class="text-xs sm:text-sm text-ink-soft text-center mt-2.5 mb-0.5 line-clamp-2"
          >
            {{ item.caption }}
          </p>
        </div>
      </div>
    </div>

    <!-- ==================== 3. MULTI-PHOTO GALLERY (หลายๆรูป) ==================== -->
    <div class="reveal-section max-w-2xl mx-auto">
      <div class="text-center mb-7">
        <p class="font-serif tracking-[0.26em] uppercase text-[11px] text-blush-500">
          Pre-Wedding Gallery
        </p>
        <h3 class="text-xl sm:text-2xl font-medium text-ink mt-1">
          ประมวลภาพความทรงจำ
        </h3>
        <p class="text-xs sm:text-sm text-ink-muted mt-1">
          แตะที่รูปภาพเพื่อชมภาพขนาดใหญ่
        </p>
      </div>

      <!-- Editorial mixed-span responsive grid -->
      <div class="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
        <div
          v-for="(photo, index) in photos.gallery"
          :key="photo.id || index"
          class="group relative overflow-hidden rounded-[22px] bg-white border border-blush-200/80 shadow-soft-card cursor-pointer"
          :class="
            index === 0
              ? 'col-span-2 aspect-[16/10] sm:col-span-2 sm:aspect-[16/10]'
              : 'aspect-[3/4]'
          "
          @click="$emit('preview-image', photo.src, photo.caption)"
        >
          <img
            :src="photo.src"
            :alt="photo.caption || 'Gallery Photo'"
            class="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
          />
          <div
            class="absolute inset-0 bg-gradient-to-t from-[#4A3638]/55 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-3"
          >
            <span class="text-xs text-white font-light truncate">
              {{ photo.caption || 'ดูภาพขยาย' }}
            </span>
          </div>
        </div>
      </div>

      <!-- Subtle couple photo-customize button (hidden for guests unless enabled) -->
      <div v-if="showStudioButton" class="mt-6 text-center">
        <button
          type="button"
          class="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm text-blush-600 bg-white/90 border border-blush-200 hover:border-blush-400 hover:bg-blush-50 transition-all shadow-sm"
          @click="$emit('open-studio')"
        >
          <i class="fa-solid fa-wand-magic-sparkles text-xs"></i>
          อัปโหลด / เปลี่ยนรูปภาพในการ์ดเอง
        </button>
      </div>
    </div>
  </section>
</template>

<script setup>
defineProps({
  photos: { type: Object, required: true },
  showStudioButton: { type: Boolean, default: false },
})

defineEmits(['preview-image', 'open-studio'])
</script>
