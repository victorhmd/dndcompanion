import { useLayoutEffect, useRef } from 'react'

// Mede os cards reais: nomes longos e zoom podem mudar a altura de cada linha.
export function useListLimit<T extends HTMLElement>(limit: number) {
  const ref = useRef<T>(null)
  useLayoutEffect(() => {
    const list = ref.current
    if (!list) return
    const visible = Array.from(list.children).slice(0, limit)
    if (list.children.length <= limit) {
      list.style.removeProperty('max-height')
      return
    }
    function measure() {
      const first = visible[0].getBoundingClientRect()
      const last = visible[visible.length - 1].getBoundingClientRect()
      list!.style.maxHeight = Math.ceil(last.bottom - first.top) + 'px'
    }
    measure()
    const observer = new ResizeObserver(measure)
    visible.forEach(card => observer.observe(card))
    return () => observer.disconnect()
  })
  return ref
}
