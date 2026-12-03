<template>
  <footer id="thank-you" class="reveal-section pt-12 pb-16 sm:pt-16 sm:pb-24 px-4 sm:px-6 text-center">
    <div class="max-w-lg mx-auto">
      <!-- Decorative divider -->
      <div class="flex items-center justify-center gap-3 text-blush-400 mb-7">
        <span class="h-[1px] w-14 bg-gradient-to-r from-transparent to-blush-300"></span>
        <i class="fa-solid fa-heart text-xs text-blush-500"></i>
        <span class="h-[1px] w-14 bg-gradient-to-l from-transparent to-blush-300"></span>
      </div>

      <!-- Thank You Script & Thai message -->
      <h2 class="font-script text-5xl sm:text-6xl text-blush-600 leading-tight">
        Thank You
      </h2>
      <p class="text-base sm:text-lg font-medium text-ink mt-2">
        ขอบคุณสำหรับคำอวยพร
      </p>
      <p class="text-xs sm:text-sm text-ink-soft mt-1.5 leading-relaxed max-w-sm mx-auto">
        ขอขอบพระคุณแขกผู้มีเกียรติทุกท่านที่ร่วมเป็นส่วนหนึ่งในวันสำคัญและมอบคำอวยพรอันแสนอบอุ่นให้กับเราทั้งสอง
      </p>

      <!-- Bride & Groom Phone Contacts -->
      <div class="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <a
          :href="`tel:${cleanPhone(couple.bridePhone)}`"
          class="wedding-card rounded-2xl p-4 flex items-center gap-3.5 text-left hover:border-blush-400 transition-all group"
        >
          <div class="w-11 h-11 rounded-full bg-blush-100 text-blush-600 flex items-center justify-center shrink-0 group-hover:bg-blush-500 group-hover:text-white transition-colors">
            <i class="fa-solid fa-phone"></i>
          </div>
          <div class="min-w-0">
            <p class="text-[11px] text-blush-500 font-medium">ติดต่อเจ้าสาว ({{ couple.brideNickname }})</p>
            <p class="text-sm sm:text-base font-semibold text-ink tracking-wide truncate">
              {{ couple.bridePhone }}
            </p>
          </div>
        </a>

        <a
          :href="`tel:${cleanPhone(couple.groomPhone)}`"
          class="wedding-card rounded-2xl p-4 flex items-center gap-3.5 text-left hover:border-blush-400 transition-all group"
        >
          <div class="w-11 h-11 rounded-full bg-blush-100 text-blush-600 flex items-center justify-center shrink-0 group-hover:bg-blush-500 group-hover:text-white transition-colors">
            <i class="fa-solid fa-phone"></i>
          </div>
          <div class="min-w-0">
            <p class="text-[11px] text-blush-500 font-medium">ติดต่อเจ้าบ่าว ({{ couple.groomNickname }})</p>
            <p class="text-sm sm:text-base font-semibold text-ink tracking-wide truncate">
              {{ couple.groomPhone }}
            </p>
          </div>
        </a>
      </div>

      <!-- Monogram sign-off -->
      <div class="mt-10 text-ink-muted">
        <p class="font-script text-3xl text-ink/80">
          {{ couple.brideEnglish }} &amp; {{ couple.groomEnglish }}
        </p>
        <p class="font-serif text-[11px] tracking-[0.24em] uppercase mt-1">
          With Love &amp; Gratitude
        </p>
      </div>
    </div>
  </footer>
</template>

<script setup>
defineProps({
  couple: { type: Object, required: true },
})

function cleanPhone(phone) {
  return String(phone || '').replace(/[^0-9+]/g, '')
}
</script>
