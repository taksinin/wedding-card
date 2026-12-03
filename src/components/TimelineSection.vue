<template>
  <section id="timeline" class="reveal-section pt-12 pb-6 sm:pt-16 sm:pb-8 px-4 sm:px-6">
    <div class="max-w-xl mx-auto">
      <!-- Header -->
      <div class="text-center mb-10">
        <p class="font-serif tracking-[0.28em] uppercase text-[11px] text-blush-500">
          Wedding Schedule
        </p>
        <h2 class="text-2xl sm:text-3xl font-semibold text-ink mt-1">
          กำหนดการพิธีมงคลสมรส
        </h2>
        <p class="text-xs sm:text-sm text-ink-muted mt-1.5">
          {{ dateDisplayTH }}
        </p>
      </div>

      <!-- Vertical Timeline Card (Dedicated only to schedule events) -->
      <div class="wedding-card rounded-[30px] px-5 py-8 sm:px-8 sm:py-10 relative">
        <!-- Vertical soft rose line scoped cleanly to the timeline items -->
        <div
          class="absolute left-[39px] sm:left-[53px] top-12 bottom-12 w-[2px] bg-gradient-to-b from-blush-200 via-blush-400/70 to-blush-200"
        ></div>

        <div class="space-y-8 relative">
          <div
            v-for="(item, idx) in timeline"
            :key="idx"
            class="flex items-start gap-4 sm:gap-5 group"
          >
            <!-- Icon Node -->
            <div
              class="relative z-10 shrink-0 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-gradient-to-br from-[#FFFDFB] to-[#F9E4E8] border-2 border-blush-400/80 flex items-center justify-center text-blush-600 shadow-sm transition-transform duration-300 group-hover:scale-110"
            >
              <i :class="[item.icon, 'text-sm sm:text-base']"></i>
            </div>

            <!-- Event Content -->
            <div class="flex-1 pt-0.5">
              <div class="flex flex-wrap items-center gap-2 mb-1">
                <span
                  class="inline-block px-3 py-0.5 rounded-full text-xs font-medium bg-blush-100 text-blush-700 border border-blush-200/80"
                >
                  {{ item.time }}
                </span>
                <span
                  v-if="item.period"
                  class="text-[11px] text-ink-muted font-normal"
                >
                  • {{ item.period }}
                </span>
              </div>

              <h3 class="text-base sm:text-lg font-semibold text-ink leading-snug">
                {{ item.title }}
              </h3>
              <p class="font-serif italic text-xs sm:text-sm text-blush-500 mt-0.5">
                {{ item.subtitle }}
              </p>
              <p class="text-xs sm:text-sm text-ink-soft mt-1.5 leading-relaxed">
                {{ item.description }}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
defineProps({
  timeline: { type: Array, required: true },
  dateDisplayTH: { type: String, required: true },
})
</script>
