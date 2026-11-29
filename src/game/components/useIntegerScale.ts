import { useEffect, useState } from 'react'

const MARGIN = 24

const compute = (w: number, h: number) => {
  const fit = Math.min((window.innerWidth - MARGIN) / w, (window.innerHeight - MARGIN) / h)
  return fit >= 1 ? Math.floor(fit) : Math.max(0.5, fit)
}

/** Largest whole-number scale that fits the window, so pixels stay square. */
export const useIntegerScale = (w: number, h: number) => {
  const [scale, setScale] = useState(() => compute(w, h))
  useEffect(() => {
    const onResize = () => setScale(compute(w, h))
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [w, h])
  return scale
}
