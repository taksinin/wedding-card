<template>
  <section id="dress-code" class="reveal-section py-8 sm:py-10 px-4 sm:px-6">
    <div class="max-w-xl mx-auto">
      <div class="wedding-card rounded-[28px] px-6 py-7 sm:px-8 sm:py-8 text-center">
        <p class="font-serif tracking-[0.28em] uppercase text-[11px] text-blush-500">
          Theme Colors
        </p>
        <h3 class="text-lg sm:text-xl font-semibold text-ink mt-1 flex items-center justify-center gap-2">
          <i class="fa-solid fa-palette text-blush-500 text-base"></i>
          {{ dressCode.label }}
        </h3>
        <p class="text-xs sm:text-sm text-ink-muted mt-1.5">
          เชิญร่วมแต่งกายในโทนสีหวานละมุนเพื่อร่วมบันทึกภาพความทรงจำไปด้วยกัน
        </p>

        <div class="mt-6 flex items-center justify-center flex-wrap gap-5 sm:gap-8">
          <div
            v-for="color in dressCode.colors"
            :key="color.name"
            class="flex flex-col items-center gap-2 group"
          >
            <span
              class="w-11 h-11 sm:w-12 sm:h-12 rounded-full shadow-inner transition-transform duration-300 group-hover:scale-110"
              :style="{ backgroundColor: color.hex, border: `2px solid ${color.border}` }"
            ></span>
            <span class="text-xs text-ink-soft font-medium">{{ color.name }}</span>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
defineProps({
  dressCode: { type: Object, required: true },
})
</script>
