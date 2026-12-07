import { useEffect } from 'react'

export default function useClickOutside(ref, onClose, when = true) {
  useEffect(() => {
    if (!when) return undefined
    const handle = (event) => {
      if (ref.current && !ref.current.contains(event.target)) {
        onClose()
      }
    }
    document.addEventListener('mousedown', handle)
    return () => document.removeEventListener('mousedown', handle)
  }, [ref, onClose, when])
}
