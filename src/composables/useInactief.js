import { onMounted, onBeforeUnmount } from 'vue'

/**
 * Roept `opInactief` aan als het scherm `seconden()` lang niet is aangeraakt.
 * Gebruikt voor het digibord: na een tijdje terug naar de wachtstand.
 */
export function useInactief(seconden, opInactief) {
  let timer = 0
  const gebeurtenissen = ['pointerdown', 'keydown', 'wheel', 'touchstart']

  function reset() {
    clearTimeout(timer)
    const s = Number(seconden()) || 0
    if (s > 0) timer = setTimeout(opInactief, s * 1000)
  }

  onMounted(() => {
    gebeurtenissen.forEach((g) => window.addEventListener(g, reset, { passive: true }))
    reset()
  })

  onBeforeUnmount(() => {
    gebeurtenissen.forEach((g) => window.removeEventListener(g, reset))
    clearTimeout(timer)
  })

  return { reset }
}
