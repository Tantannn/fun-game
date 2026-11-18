export type LoopHandle = { stop: () => void }

// Fixed-timestep update with variable render; clamps long frames (tab switch).
export const startFixedLoop = (
  dt: number,
  update: (dt: number) => void,
  render: (time: number) => void,
): LoopHandle => {
  let raf = 0
  let last = performance.now()
  let acc = 0
  const frame = (now: number) => {
    acc += Math.min(0.1, (now - last) / 1000)
    last = now
    while (acc >= dt) {
      update(dt)
      acc -= dt
    }
    render(now / 1000)
    raf = requestAnimationFrame(frame)
  }
  raf = requestAnimationFrame(frame)
  return { stop: () => cancelAnimationFrame(raf) }
}
