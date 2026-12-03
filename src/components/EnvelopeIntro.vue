<template>
  <section
    class="fixed inset-0 z-30 flex flex-col items-center justify-center px-5 py-6 overflow-hidden wedding-paper-bg transition-opacity duration-700"
    :class="stage === 'fadingOut' ? 'opacity-0 pointer-events-none' : 'opacity-100'"
  >
    <!-- Lightweight radial blush accents (zero CSS blur filter for high FPS) -->
    <div
      class="pointer-events-none absolute -top-20 -left-20 w-80 h-80 rounded-full"
      style="background: radial-gradient(circle, rgba(246, 220, 224, 0.55) 0%, rgba(246, 220, 224, 0) 70%);"
    ></div>
    <div
      class="pointer-events-none absolute -bottom-20 -right-20 w-96 h-96 rounded-full"
      style="background: radial-gradient(circle, rgba(244, 211, 217, 0.5) 0%, rgba(244, 211, 217, 0) 70%);"
    ></div>

    <!-- Top Couple Heading (moves smoothly up & fades out once envelope opens so top flap has full space) -->
    <div
      class="text-center mb-8 sm:mb-10 transition-all duration-600 relative z-10"
      :class="
        stage === 'closed'
          ? 'translate-y-0 opacity-100'
          : '-translate-y-10 opacity-0 pointer-events-none'
      "
    >
      <p class="font-serif tracking-[0.3em] uppercase text-[10px] sm:text-xs text-blush-600 mb-1">
        Wedding Invitation
      </p>
      <h1 class="font-script text-4xl sm:text-5xl text-ink leading-tight">
        {{ couple.brideEnglish }} &amp; {{ couple.groomEnglish }}
      </h1>
      <p class="text-xs sm:text-sm text-ink-muted mt-1 tracking-wide">
        {{ eventDate }}
      </p>
    </div>

    <!-- Classic Real Paper Envelope (Tap directly on the envelope — NO separate button) -->
    <div
      role="button"
      tabindex="0"
      aria-label="แตะที่ซองจดหมายเพื่อเปิดการ์ดเชิญงานแต่งงาน"
      class="envelope-scene relative select-none cursor-pointer focus:outline-none"
      :class="{
        'animate-float-slow': stage === 'closed',
        'envelope-opened-shift': stage === 'openingTop' || stage === 'opened',
        'envelope-slide-shift': stage === 'slidingUp',
      }"
      @click="handleEnvelopeTap"
      @keydown.enter.prevent="handleEnvelopeTap"
      @keydown.space.prevent="handleEnvelopeTap"
    >
      <!-- Real Classic Horizontal Envelope Proportions (approx 3:2) -->
      <div class="envelope-body relative w-[312px] h-[208px] sm:w-[400px] sm:h-[264px] mx-auto">
        <!-- Lightweight Ground Shadow (radial gradient, zero blur filter) -->
        <div
          class="absolute -inset-x-2 -bottom-6 h-12 rounded-full transition-all duration-700 pointer-events-none"
          :class="stage === 'cardFront' || stage === 'fadingOut' ? 'opacity-0 scale-90' : 'opacity-100'"
          style="background: radial-gradient(ellipse at center, rgba(155, 94, 104, 0.24) 0%, rgba(155, 94, 104, 0) 72%);"
        ></div>

        <!-- LAYER 1 (z-1): Inside Back Wall of the Real Envelope -->
        <div
          class="envelope-shell-part absolute inset-0 z-[1] rounded-[12px] overflow-hidden border border-[#E4C2C8] shadow-envelope"
          :class="{ 'envelope-dissolve': stage === 'cardFront' || stage === 'fadingOut' }"
          style="background: linear-gradient(180deg, #E8C8CE 0%, #F4DFE3 45%, #FBF0F2 100%);"
        >
          <!-- Subtle inner depth shadow at top mouth -->
          <div class="absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-[#B9828B]/20 to-transparent"></div>
        </div>

        <!-- LAYER 2 (z-30 when closed -> z-2 when open): REAL TOP TRIANGULAR FLAP -->
        <div
          class="flap-top absolute top-0 left-0 right-0 h-[58%] pointer-events-none"
          :class="{
            'is-open': topFlapOpen,
            'envelope-dissolve': stage === 'cardFront' || stage === 'fadingOut',
          }"
        >
          <!-- Outer front face (visible when envelope is CLOSED) -->
          <div class="flap-face flap-front">
            <svg
              viewBox="0 0 400 156"
              preserveAspectRatio="none"
              class="w-full h-full drop-shadow-[0_6px_10px_rgba(145,86,95,0.18)]"
            >
              <defs>
                <linearGradient id="realTopFront" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stop-color="#FFFDFD" />
                  <stop offset="68%" stop-color="#FCECEE" />
                  <stop offset="100%" stop-color="#F5DBE0" />
                </linearGradient>
              </defs>
              <path
                d="M12,0 L388,0 Q400,0 400,12 L400,14 L216,144 Q200,155 184,144 L0,14 L0,12 Q0,0 12,0 Z"
                fill="url(#realTopFront)"
                stroke="#E2BCC3"
                stroke-width="1.4"
              />
              <!-- Subtle embossed paper crease border -->
              <path
                d="M16,10 L384,10 L212,131 Q200,140 188,131 Z"
                fill="none"
                stroke="#DFB3BC"
                stroke-width="0.9"
                opacity="0.65"
              />
            </svg>
          </div>

          <!-- Inner lining face (inverted vertically in SVG so after rotateX(180deg) + parent rotateX(180deg) the tip points UPWARD!) -->
          <div class="flap-face flap-back">
            <svg viewBox="0 0 400 156" preserveAspectRatio="none" class="w-full h-full">
              <defs>
                <linearGradient id="realTopBack" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stop-color="#FDF4F5" />
                  <stop offset="55%" stop-color="#F8E2E6" />
                  <stop offset="100%" stop-color="#F1D0D7" />
                </linearGradient>
              </defs>
              <!-- Flat hinge base at bottom (y=156), pointed tip at top (y=1) -->
              <path
                d="M12,156 L388,156 Q400,156 400,144 L400,142 L216,12 Q200,1 184,12 L0,142 L0,144 Q0,156 12,156 Z"
                fill="url(#realTopBack)"
                stroke="#DFB8C0"
                stroke-width="1.4"
              />
              <!-- Inner luxury envelope liner triangle matching upward orientation -->
              <path
                d="M22,144 L378,144 L211,26 Q200,18 189,26 Z"
                fill="#F6DCE1"
                fill-opacity="0.55"
                stroke="#D9A7B1"
                stroke-width="1"
                stroke-dasharray="3 3"
              />
            </svg>
          </div>
        </div>

        <!-- LAYER 3 (z-10 -> z-45): Card Slot Clipping Container (clips below envelope bottom so card lives INSIDE!) -->
        <div
          class="card-slot absolute inset-x-0 bottom-[6px] pointer-events-none flex justify-center items-end"
          :class="stage === 'cardFront' || stage === 'fadingOut' ? 'card-slot-released' : 'card-slot-inside'"
        >
          <!-- Portrait Wedding Invitation Photo Card tucked inside the envelope -->
          <div
            class="invitation-card w-[86%] rounded-[14px] bg-white p-1.5 sm:p-2 border border-[#F0D6DA] shadow-xl"
            :class="{
              'card-hidden-inside': stage === 'closed',
              'card-peeking-out': stage === 'openingTop' || stage === 'opened',
              'card-sliding-out': stage === 'slidingUp',
              'card-center-front': stage === 'cardFront' || stage === 'fadingOut',
            }"
          >
            <div class="relative w-full aspect-[4/5] rounded-[10px] overflow-hidden bg-[#FFFDFB]">
              <img
                :src="cardPhoto"
                alt="Wedding Invitation Card"
                class="w-full h-full object-cover object-top"
              />
              <!-- Delicate top & bottom romantic overlays -->
              <div class="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#4A3638]/55 via-[#4A3638]/18 to-transparent"></div>
              <div class="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#4A3638]/75 via-[#4A3638]/15 to-transparent"></div>
              <div class="absolute inset-2 rounded-[7px] border border-white/45 pointer-events-none"></div>

              <!-- Top peek header (clearly readable as soon as the card peeks out on Tap #1!) -->
              <div class="absolute inset-x-0 top-3 text-center text-white px-3">
                <p class="font-serif tracking-[0.26em] uppercase text-[9px] sm:text-[10px] text-blush-100 drop-shadow-sm">
                  Save The Date
                </p>
                <p class="font-script text-2xl sm:text-[28px] leading-tight drop-shadow">
                  {{ couple.brideEnglish }} &amp; {{ couple.groomEnglish }}
                </p>
              </div>

              <!-- Bottom footer revealed as card slides fully out on Tap #2 -->
              <div class="absolute inset-x-0 bottom-3 text-center text-white px-3">
                <p class="text-[11px] sm:text-xs font-light tracking-wide text-white/95">
                  {{ couple.brideNickname }} ♥ {{ couple.groomNickname }}
                </p>
                <p class="text-[10px] text-blush-100/90 mt-0.5">
                  {{ eventDate }}
                </p>
              </div>
            </div>
          </div>
        </div>

        <!-- LAYER 4 (z-20): Front Body of the Real Paper Envelope (Left fold + Right fold + Bottom fold) -->
        <div
          class="envelope-shell-part absolute inset-0 z-20 rounded-[12px] overflow-hidden pointer-events-none"
          :class="{ 'envelope-dissolve': stage === 'cardFront' || stage === 'fadingOut' }"
        >
          <svg viewBox="0 0 400 264" preserveAspectRatio="none" class="w-full h-full">
            <defs>
              <linearGradient id="leftFoldGrad" x1="0%" y1="50%" x2="100%" y2="50%">
                <stop offset="0%" stop-color="#FFFDFD" />
                <stop offset="100%" stop-color="#F7E3E7" />
              </linearGradient>
              <linearGradient id="rightFoldGrad" x1="100%" y1="50%" x2="0%" y2="50%">
                <stop offset="0%" stop-color="#FFFDFD" />
                <stop offset="100%" stop-color="#F6E0E4" />
              </linearGradient>
              <linearGradient id="bottomFoldGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#FFF9FA" />
                <stop offset="55%" stop-color="#FBECEF" />
                <stop offset="100%" stop-color="#F3D8DD" />
              </linearGradient>
              <filter id="foldShadow" x="-10%" y="-10%" width="120%" height="120%">
                <feDropShadow dx="0" dy="-3" stdDeviation="4" flood-color="#A66570" flood-opacity="0.16" />
              </filter>
            </defs>

            <!-- Left diagonal inner side fold -->
            <polygon
              points="0,0 202,134 0,264"
              fill="url(#leftFoldGrad)"
              stroke="#E6C6CC"
              stroke-width="1"
            />
            <!-- Right diagonal inner side fold -->
            <polygon
              points="400,0 198,134 400,264"
              fill="url(#rightFoldGrad)"
              stroke="#E6C6CC"
              stroke-width="1"
            />
            <!-- Bottom folded pocket flap overlapping left & right seams -->
            <path
              d="M0,264 L182,126 Q200,113 218,126 L400,264 Z"
              fill="url(#bottomFoldGrad)"
              stroke="#E3BEC5"
              stroke-width="1.3"
              filter="url(#foldShadow)"
            />
            <!-- Crisp outer envelope border on Left, Bottom, and Right ONLY (top mouth stays open!) -->
            <path
              d="M0.75,12 L0.75,252 Q0.75,263.25 12,263.25 L388,263.25 Q399.25,263.25 399.25,252 L399.25,12"
              fill="none"
              stroke="#E2BBC2"
              stroke-width="1.5"
              stroke-linecap="round"
            />
          </svg>
        </div>

        <!-- LAYER 5 (z-35): Embossed Rose-Gold Wax Seal centered at the closed top flap tip -->
        <div
          class="wax-seal-anchor absolute left-1/2 top-[56%] pointer-events-none"
          :class="{ 'is-unsealed': topFlapOpen }"
        >
          <div class="wax-seal w-[62px] h-[62px] sm:w-[72px] sm:h-[72px] rounded-full flex items-center justify-center">
            <div class="w-[46px] h-[46px] sm:w-[54px] sm:h-[54px] rounded-full border border-white/50 flex flex-col items-center justify-center">
              <span class="font-serif text-xs sm:text-sm font-semibold tracking-wider text-white drop-shadow-sm leading-none">
                {{ couple.monogram }}
              </span>
              <i class="fa-solid fa-heart text-[8px] text-white/90 mt-1"></i>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Subtle tap prompt whisper (shifts down in sync with opened envelope so it NEVER overlaps!) -->
    <div
      class="mt-8 sm:mt-10 text-center min-h-[56px] relative z-10 transition-all duration-700"
      :class="{
        'translate-y-0 opacity-100': stage === 'closed',
        'translate-y-16 opacity-100': stage === 'openingTop' || stage === 'opened',
        'translate-y-20 opacity-0 pointer-events-none':
          stage === 'slidingUp' || stage === 'cardFront' || stage === 'fadingOut',
      }"
    >
      <div v-if="stage === 'closed'" class="animate-pulse-soft">
        <p class="text-sm sm:text-base font-medium text-blush-600 tracking-wide">
          แตะที่ซองจดหมายเพื่อเปิดซอง
        </p>
        <p class="text-[11px] sm:text-xs text-ink-muted mt-1">
          Tap the envelope to open • จิ้มครั้งที่ 1 เพื่อเปิดฝาซอง
        </p>
      </div>

      <div v-else-if="stage === 'openingTop'" class="opacity-85">
        <p class="text-sm text-blush-600 font-medium">
          กำลังเปิดซองคำเชิญ...
        </p>
      </div>

      <div v-else-if="stage === 'opened'" class="animate-pulse-soft">
        <p class="text-sm sm:text-base font-medium text-blush-600 tracking-wide flex items-center justify-center gap-2">
          <i class="fa-solid fa-hand-pointer text-xs"></i>
          แตะที่ซองอีกครั้งเพื่อดึงการ์ดขึ้นมา
        </p>
        <p class="text-[11px] sm:text-xs text-ink-muted mt-1">
          Tap again to slide out the card • จิ้มครั้งที่ 2
        </p>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, computed } from 'vue'

const props = defineProps({
  couple: { type: Object, required: true },
  eventDate: { type: String, required: true },
  cardPhoto: { type: String, required: true },
})

const emit = defineEmits(['opened', 'burst'])

// Classic realistic envelope choreography:
// closed -> openingTop (flap lifts & card peeks out) -> opened (ready for Tap #2)
// -> slidingUp (card pulls straight UP out of the open envelope mouth)
// -> cardFront (card glides cleanly to front-center as envelope dissolves below)
// -> fadingOut -> opened emitted
const stage = ref('closed')

const topFlapOpen = computed(() =>
  ['openingTop', 'opened', 'slidingUp', 'cardFront', 'fadingOut'].includes(stage.value)
)

function handleEnvelopeTap() {
  // Tap #1: Unseal wax seal & smoothly open the TOP flap, card peeks out from inside the pocket
  if (stage.value === 'closed') {
    stage.value = 'openingTop'
    emit('burst')

    setTimeout(() => {
      stage.value = 'opened'
    }, 820)
    return
  }

  // Tap #2: Pull the wedding photo card smoothly UP out of the open envelope & enter the invitation
  if (stage.value === 'openingTop' || stage.value === 'opened') {
    stage.value = 'slidingUp'
    emit('burst')

    setTimeout(() => {
      stage.value = 'cardFront'
    }, 640)

    setTimeout(() => {
      stage.value = 'fadingOut'
    }, 1260)

    setTimeout(() => {
      emit('opened')
    }, 1820)
  }
}
</script>

<style scoped>
.envelope-scene {
  transition: transform 0.78s cubic-bezier(0.22, 1, 0.36, 1);
}

/* Gently lower envelope slightly when top flap flips up so the opened flap + peeking card stay centered */
.envelope-opened-shift {
  transform: translateY(48px);
}

.envelope-slide-shift {
  transform: translateY(72px);
}

/* Perspective on envelope body ONLY (no preserve-3d here so z-index stacking is 100% crisp!) */
.envelope-body {
  perspective: 1200px;
}

.envelope-shell-part {
  transition: transform 0.65s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.58s ease;
}

.envelope-dissolve {
  opacity: 0 !important;
  transform: translateY(48px) scale(0.96);
}

/* TOP FLAP: genuine 3D hinged fold with two-sided paper & midpoint z-index drop */
.flap-top {
  z-index: 30;
  transform-origin: top center;
  transform-style: preserve-3d;
  transform: rotateX(0deg);
  transition:
    transform 0.76s cubic-bezier(0.28, 0.88, 0.32, 1.02),
    opacity 0.55s ease,
    z-index 0s linear 0.34s;
}

.flap-top.is-open {
  transform: rotateX(180deg);
  z-index: 2;
}

.flap-top.is-open.envelope-dissolve {
  transform: translateY(48px) rotateX(180deg) scale(0.96);
}

.flap-face {
  position: absolute;
  inset: 0;
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
}

.flap-back {
  transform: rotateX(180deg);
}

/* CARD POCKET SLOT: clips cleanly at the bottom edge of the envelope so the tall card hides inside! */
.card-slot {
  top: -380px;
  transition: z-index 0s;
}

.card-slot-inside {
  z-index: 10;
  overflow: hidden;
}

.card-slot-released {
  z-index: 45;
  overflow: visible;
}

/* WEDDING PHOTO CARD inside the pocket */
.invitation-card {
  transition:
    transform 0.78s cubic-bezier(0.22, 1, 0.36, 1),
    opacity 0.45s ease,
    box-shadow 0.65s ease;
}

/* Completely tucked down inside the closed envelope */
.card-hidden-inside {
  transform: translateY(58%) scale(0.92);
  opacity: 0;
}

/* Peeking gracefully out of the opened top mouth on Tap #1 */
.card-peeking-out {
  transform: translateY(28%) scale(0.96);
  opacity: 1;
  transition-delay: 0.32s;
}

/* Tap #2 Phase A: Sliding straight UP out of the envelope pocket */
.card-sliding-out {
  transform: translateY(-28%) scale(1.0);
  opacity: 1;
  box-shadow: 0 24px 50px -12px rgba(130, 74, 82, 0.38);
}

/* Tap #2 Phase B: Gliding cleanly to center focus as the opened envelope fades away */
.card-center-front {
  transform: translateY(-4%) scale(1.08);
  opacity: 1;
  box-shadow: 0 32px 68px -14px rgba(125, 68, 76, 0.44);
}

/* WAX SEAL */
.wax-seal-anchor {
  z-index: 35;
  transform: translate(-50%, -50%) scale(1);
  opacity: 1;
  transition: transform 0.38s cubic-bezier(0.32, 0.8, 0.32, 1), opacity 0.3s ease;
}

.wax-seal-anchor.is-unsealed {
  transform: translate(-50%, -95%) scale(0.45);
  opacity: 0;
}

.wax-seal {
  background: radial-gradient(circle at 32% 28%, #E2A5AC 0%, #C87E87 56%, #A65D66 100%);
  box-shadow:
    0 7px 18px rgba(150, 82, 91, 0.38),
    inset 0 2px 4px rgba(255, 255, 255, 0.45),
    inset 0 -3px 6px rgba(112, 54, 62, 0.35);
}
</style>
