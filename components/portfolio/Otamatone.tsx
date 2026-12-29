'use client'

import { useTranslations } from 'next-intl'

import {
  CSSProperties,
  PointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react'

const notes = [
  'C4',
  'C♯4',
  'D4',
  'D♯4',
  'E4',
  'F4',
  'F♯4',
  'G4',
  'G♯4',
  'A4',
  'A♯4',
  'B4',
]
const frequency = (index: number) => 440 * Math.pow(2, (index - 9) / 12)
const thumbInset = 5

function pitchAtPointer(event: PointerEvent<HTMLInputElement>) {
  const { top, height } = event.currentTarget.getBoundingClientRect()
  const fraction =
    1 - (event.clientY - top - thumbInset) / (height - 2 * thumbInset)
  return Math.round(Math.max(0, Math.min(1, fraction)) * (notes.length - 1))
}

export default function Otamatone() {
  const t = useTranslations('egg')
  const [note, setNote] = useState(5)
  const [playing, setPlaying] = useState(false)
  const [error, setError] = useState(false)
  const audio = useRef<AudioContext | null>(null)
  const synth = useRef<{
    oscillator: OscillatorNode
    gain: GainNode
    filter: BiquadFilterNode
  } | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const held = useRef<number | null>(null)
  const face = useRef<number | string | null>(null)
  const [open, setOpen] = useState(false)
  const [hint, setHint] = useState<'instructions' | 'wah' | null>(
    'instructions',
  )
  const stop = useCallback(() => {
    if (timer.current) clearTimeout(timer.current)
    timer.current = null
    const current = synth.current
    synth.current = null
    if (current && audio.current) {
      const now = audio.current.currentTime
      current.gain.gain.cancelScheduledValues(now)
      current.gain.gain.setTargetAtTime(0, now, 0.02)
      current.oscillator.stop(now + 0.1)
    }
    setPlaying(false)
  }, [])
  function play(index: number, short = false) {
    if (timer.current) clearTimeout(timer.current)
    setHint((h) => (h === 'instructions' ? 'wah' : h))
    try {
      const context = audio.current || new AudioContext()
      audio.current = context
      if (context.state === 'suspended')
        void context.resume().catch(() => setError(true))
      if (!synth.current) {
        const oscillator = context.createOscillator(),
          gain = context.createGain(),
          filter = context.createBiquadFilter()
        oscillator.type = 'sawtooth'
        oscillator.frequency.value = frequency(index)
        filter.type = 'lowpass'
        filter.frequency.value = 800
        filter.Q.value = 2
        gain.gain.value = 0
        oscillator.connect(filter)
        filter.connect(gain)
        gain.connect(context.destination)
        oscillator.start()
        gain.gain.setTargetAtTime(0.045, context.currentTime, 0.02)
        synth.current = { oscillator, gain, filter }
      } else
        synth.current.oscillator.frequency.setTargetAtTime(
          frequency(index),
          context.currentTime,
          0.025,
        )
      setPlaying(true)
      setError(false)
      if (short && face.current === null && held.current === null)
        timer.current = setTimeout(stop, 650)
    } catch {
      stop()
      setError(true)
    }
  }
  function release(event: PointerEvent<HTMLInputElement>) {
    if (held.current !== event.pointerId) return
    held.current = null
    if (face.current === null) stop()
  }
  function squeeze(id: number | string) {
    if (face.current !== null) return
    face.current = id
    setOpen(true)
    setHint(null)
    play(note)
    if (audio.current)
      synth.current?.filter.frequency.setTargetAtTime(
        2200,
        audio.current.currentTime,
        0.045,
      )
  }
  function relax(id: number | string) {
    if (face.current !== id) return
    face.current = null
    setOpen(false)
    if (audio.current)
      synth.current?.filter.frequency.setTargetAtTime(
        800,
        audio.current.currentTime,
        0.035,
      )
    if (held.current === null) stop()
  }
  useEffect(() => {
    const halt = () => {
      held.current = null
      face.current = null
      setOpen(false)
      stop()
    }
    const visibility = () => {
      if (document.hidden) halt()
    }
    window.addEventListener('blur', halt)
    document.addEventListener('visibilitychange', visibility)
    return () => {
      window.removeEventListener('blur', halt)
      document.removeEventListener('visibilitychange', visibility)
      if (timer.current) clearTimeout(timer.current)
      if (audio.current) {
        void audio.current.close().catch(() => undefined)
        audio.current = null
      }
      synth.current = null
    }
  }, [stop])
  return (
    <div className="instrument-art">
      <svg viewBox="0 0 200 640" aria-hidden="true">
        <path
          fill="#f6f5eb"
          d="M82 456V35Q82 0 105 0C133 0 151 76 199 26C197 90 160 99 118 64V456Z"
        />
      </svg>
      <div
        className="neck-control"
        style={{ '--thumb-inset': `${thumbInset}px` } as CSSProperties}
      >
        <div className="neck-slot" aria-hidden="true" />
        <input
          autoFocus
          className="pitch-input"
          aria-describedby={hint ? 'otama-tip' : undefined}
          type="range"
          min={0}
          max={notes.length - 1}
          step={1}
          value={note}
          aria-label={t('pitch')}
          aria-valuetext={notes[note]}
          onPointerDown={(event) => {
            if (held.current !== null || event.button !== 0) return
            event.preventDefault()
            event.currentTarget.focus({ preventScroll: true })
            event.currentTarget.setPointerCapture(event.pointerId)
            held.current = event.pointerId
            const value = pitchAtPointer(event)
            setNote(value)
            play(value)
          }}
          onPointerMove={(event) => {
            if (held.current !== event.pointerId) return
            const value = pitchAtPointer(event)
            if (value === note) return
            setNote(value)
            play(value)
          }}
          onPointerUp={release}
          onPointerCancel={release}
          onLostPointerCapture={release}
          onChange={(event) => {
            const value = Number(event.target.value)
            setNote(value)
            play(value, true)
          }}
          onKeyUp={(e) => {
            if (e.key === ' ') relax('space')
          }}
          onBlur={() => relax('space')}
          onKeyDown={(event) => {
            if (event.key === ' ') {
              event.preventDefault()
              squeeze('space')
            } else if (event.key === 'Enter') {
              event.preventDefault()
              play(note, true)
            }
          }}
        />
        <div className="pitch-travel" aria-hidden="true">
          <span
            className="pitch-indicator"
            style={{ top: `${(1 - note / (notes.length - 1)) * 100}%` }}
          />
        </div>
      </div>
      <button
        type="button"
        aria-label={t('wah')}
        aria-pressed={open}
        className="instrument-body"
        onPointerDown={(e) => {
          if (e.button !== 0) return
          e.preventDefault()
          e.currentTarget.setPointerCapture(e.pointerId)
          squeeze(e.pointerId)
        }}
        onPointerUp={(e) => relax(e.pointerId)}
        onPointerCancel={(e) => relax(e.pointerId)}
        onLostPointerCapture={(e) => relax(e.pointerId)}
        onKeyDown={(e) => {
          if (e.key === ' ' || e.key === 'Enter') {
            e.preventDefault()
            squeeze(e.key)
          }
        }}
        onKeyUp={(e) => relax(e.key)}
        onBlur={() => {
          if (typeof face.current === 'string') relax(face.current)
        }}
      >
        <i className="mouth" />
      </button>
      {hint && (
        <span id="otama-tip" className={`toy-tip ${hint}`}>
          {t(hint)}
        </span>
      )}
      <span className="toy-note">
        {error ? t('audioError') : playing ? notes[note] : ''}
      </span>
    </div>
  )
}
