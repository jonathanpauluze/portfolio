'use client'

import { useEffect, useRef } from 'react'
import { useTranslations } from 'next-intl'
import { Pause, Play } from 'react-feather'
import {
  createGeometry,
  drawArtwork,
  easePointer,
  Pattern,
  patterns,
  Pointer,
} from '../../lib/artwork'

interface Props {
  pattern: Pattern | null
  seed: number
  motion: boolean
  theme: 'light' | 'dark'
  toggleMotion: () => void
}

const neutral = (): Pointer => ({ x: 0.5, y: 0.5 })

export default function GenerativeArt({
  pattern,
  seed,
  motion,
  theme,
  toggleMotion,
}: Props) {
  const t = useTranslations('art')
  const canvasRef = useRef<HTMLCanvasElement>(null)
  // Keep the current drawing pose when pausing or switching the page theme.
  const animation = useRef({ time: 0, pointer: neutral(), target: neutral() })

  useEffect(() => {
    if (!pattern) return
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return
    let frame = 0,
      last = 0,
      visible = true
    const geometry = createGeometry(seed)
    const state = animation.current
    const shouldDraw = () =>
      visible && !document.hidden && canvas.clientWidth > 0
    const settling = () =>
      Math.abs(state.target.x - state.pointer.x) > 0.001 ||
      Math.abs(state.target.y - state.pointer.y) > 0.001

    function schedule() {
      if (!frame && shouldDraw()) frame = requestAnimationFrame(tick)
    }
    function tick(timestamp: number) {
      frame = 0
      if (!shouldDraw()) {
        last = 0
        return
      }
      // Render at the display cadence during interaction, then save work at rest.
      if (motion && last && !settling() && timestamp - last < 30) {
        schedule()
        return
      }
      const dt = last ? Math.min((timestamp - last) / 1000, 0.075) : 1 / 60
      last = timestamp
      if (motion) {
        state.time += dt
        state.pointer = easePointer(state.pointer, state.target, dt)
      }
      if (canvas && context && pattern)
        drawArtwork(
          canvas,
          context,
          pattern,
          geometry,
          state.pointer,
          state.time,
          theme,
        )
      if (motion) schedule()
    }

    const clamp = (value: number) => Math.max(0, Math.min(1, value))
    const move = (event: PointerEvent) => {
      if (!motion || (event.pointerType === 'touch' && !event.buttons)) return
      const rect = canvas.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      const x = clamp((event.clientX - rect.left) / rect.width)
      const y = clamp((event.clientY - rect.top) / rect.height)
      // The cursor is a target, never an immediate jump in geometry.
      state.target = { x: 0.5 + (x - 0.5) * 0.8, y: 0.5 + (y - 0.5) * 0.8 }
      schedule()
    }
    const reset = () => {
      state.target = neutral()
      if (motion) schedule()
    }
    const release = (event: PointerEvent) => {
      if (event.pointerType === 'touch') reset()
    }
    const key = (event: KeyboardEvent) => {
      if (!motion) return
      const direction: Record<string, [number, number]> = {
        ArrowLeft: [-0.06, 0],
        ArrowRight: [0.06, 0],
        ArrowUp: [0, -0.06],
        ArrowDown: [0, 0.06],
      }
      const delta = direction[event.key]
      if (delta) {
        event.preventDefault()
        state.target = {
          x: clamp(state.target.x + delta[0]),
          y: clamp(state.target.y + delta[1]),
        }
        schedule()
      } else if (event.key === 'Escape') reset()
    }
    function visibility() {
      last = 0
      if (document.hidden) reset()
      else schedule()
    }
    const observer =
      typeof IntersectionObserver === 'undefined'
        ? null
        : new IntersectionObserver(
            (entries) => {
              visible = entries[0].isIntersecting
              last = 0
              if (visible) schedule()
              else reset()
            },
            { threshold: 0.01 },
          )
    const resize =
      typeof ResizeObserver === 'undefined'
        ? null
        : new ResizeObserver(schedule)
    observer?.observe(canvas)
    resize?.observe(canvas)
    canvas.addEventListener('pointerenter', move)
    canvas.addEventListener('pointermove', move)
    canvas.addEventListener('pointerdown', move)
    canvas.addEventListener('pointerup', release)
    canvas.addEventListener('pointerleave', reset)
    canvas.addEventListener('pointercancel', reset)
    canvas.addEventListener('blur', reset)
    canvas.addEventListener('keydown', key)
    window.addEventListener('resize', schedule)
    document.addEventListener('visibilitychange', visibility)
    schedule()
    return () => {
      cancelAnimationFrame(frame)
      observer?.disconnect()
      resize?.disconnect()
      canvas.removeEventListener('pointerenter', move)
      canvas.removeEventListener('pointermove', move)
      canvas.removeEventListener('pointerdown', move)
      canvas.removeEventListener('pointerup', release)
      canvas.removeEventListener('pointerleave', reset)
      canvas.removeEventListener('pointercancel', reset)
      canvas.removeEventListener('blur', reset)
      canvas.removeEventListener('keydown', key)
      window.removeEventListener('resize', schedule)
      document.removeEventListener('visibilitychange', visibility)
      state.target = neutral()
    }
  }, [pattern, seed, motion, theme])

  const title = pattern ? patterns[pattern].title : ''
  return (
    <figure className="art-frame" id="artwork" data-reveal="hero-art">
      <div className="art-stage">
        <canvas
          ref={canvasRef}
          className="art-field"
          tabIndex={pattern ? 0 : -1}
          role="img"
          aria-label={
            title
              ? motion
                ? `${title}. ${t('interactive')}`
                : `${title}. ${t('paused')}`
              : t('decorative')
          }
        >
          {t('fallback')}
        </canvas>
      </div>
      <div className="art-bottom">
        <button
          type="button"
          className="art-motion"
          onClick={toggleMotion}
          aria-label={t(motion ? 'pause' : 'play')}
          title={t(motion ? 'pause' : 'play')}
        >
          {motion ? (
            <Pause size={17} aria-hidden="true" />
          ) : (
            <Play size={17} aria-hidden="true" />
          )}
        </button>
      </div>
    </figure>
  )
}
