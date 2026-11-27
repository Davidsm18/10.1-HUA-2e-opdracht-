import { watch, nextTick, onBeforeUnmount } from 'vue'

const FOCUSBAAR = 'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])'

/**
 * Toegankelijk pop-upgedrag: focus naar de pop-up bij openen, Tab blijft binnen de pop-up,
 * Escape sluit, en bij sluiten gaat de focus terug naar waar hij was.
 */
export function useDialoog(isOpen, elRef, sluit) {
  let vorigeFocus = null

  function toets(e) {
    if (!isOpen()) return
    if (e.key === 'Escape') {
      e.preventDefault()
      sluit()
      return
    }
    if (e.key !== 'Tab' || !elRef.value) return
    const items = [...elRef.value.querySelectorAll(FOCUSBAAR)].filter((x) => x.offsetParent !== null)
    if (!items.length) return
    const eerste = items[0]
    const laatste = items[items.length - 1]
    if (e.shiftKey && document.activeElement === eerste) {
      e.preventDefault()
      laatste.focus()
    } else if (!e.shiftKey && document.activeElement === laatste) {
      e.preventDefault()
      eerste.focus()
    }
  }

  watch(isOpen, async (open) => {
    if (open) {
      vorigeFocus = document.activeElement
      document.addEventListener('keydown', toets)
      await nextTick()
      const doel = elRef.value?.querySelector('[data-autofocus]') || elRef.value?.querySelector(FOCUSBAAR)
      doel?.focus({ preventScroll: true })
    } else {
      document.removeEventListener('keydown', toets)
      if (vorigeFocus && typeof vorigeFocus.focus === 'function') vorigeFocus.focus({ preventScroll: true })
      vorigeFocus = null
    }
  })

  onBeforeUnmount(() => document.removeEventListener('keydown', toets))
}
