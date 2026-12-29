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
  const synth = useRef<{ oscillator: OscillatorNode; gain: GainNode } | null>(
    null,
  )
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const held = useRef(false)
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
        synth.current = { oscillator, gain }
      } else
        synth.current.oscillator.frequency.setTargetAtTime(
          frequency(index),
          context.currentTime,
          0.025,
        )
      setPlaying(true)
      setError(false)
      if (short) timer.current = setTimeout(stop, 650)
    } catch {
      stop()
      setError(true)
    }
  }
  const release = useCallback(() => {
    if (held.current) {
      held.current = false
      stop()
    }
  }, [stop])
  useEffect(() => {
    const halt = () => {
      held.current = false
      stop()
    }
    const visibility = () => {
      if (document.hidden) halt()
    }
    window.addEventListener('pointerup', release)
    window.addEventListener('blur', halt)
    document.addEventListener('visibilitychange', visibility)
    return () => {
      window.removeEventListener('pointerup', release)
      window.removeEventListener('blur', halt)
      document.removeEventListener('visibilitychange', visibility)
      if (timer.current) clearTimeout(timer.current)
      if (audio.current) {
        void audio.current.close().catch(() => undefined)
        audio.current = null
      }
      synth.current = null
    }
  }, [release, stop])
  return (
    <div className={`instrument-panel ${playing ? 'playing' : ''}`}>
      <div className="instrument-art">
        <div className="neck" />
        <div className="instrument-body">
          <i className="eye a" />
          <i className="eye b" />
          <i className="mouth" />
        </div>
        <div
          className="neck-control"
          style={{ '--thumb-inset': `${thumbInset}px` } as CSSProperties}
        >
          <div className="neck-slot" aria-hidden="true" />
          <input
            className="pitch-input"
            type="range"
            min={0}
            max={notes.length - 1}
            step={1}
            value={note}
            aria-label={t('pitch')}
            aria-valuetext={notes[note]}
            onPointerDown={(event) => {
              if (!event.isPrimary || event.button !== 0) return
              event.preventDefault()
              event.currentTarget.focus({ preventScroll: true })
              event.currentTarget.setPointerCapture(event.pointerId)
              held.current = true
              const value = pitchAtPointer(event)
              setNote(value)
              play(value)
            }}
            onPointerMove={(event) => {
              if (!held.current || !event.isPrimary) return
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
              play(value, !held.current)
            }}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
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
      </div>
      <div className="widget-txt">
        <h3>{t('heading')}</h3>
        <div className="mini-wave" aria-hidden="true">
          {[14, 24, 34, 17, 39, 26, 15, 32, 40, 23, 31, 12, 28, 33, 18, 24].map(
            (h, i) => (
              <i
                key={i}
                style={{ height: h, animationDelay: `${(i % 6) * 0.07}s` }}
              />
            ),
          )}
        </div>
        <div>
          <div className="pitch-readout">{notes[note]}</div>
          <span className="pitch-hz">
            {error ? t('audioError') : `${Math.round(frequency(note))} Hz`}
          </span>
        </div>
        <button
          type="button"
          className="button-note"
          aria-pressed={playing}
          onClick={() => (playing ? stop() : play(note, true))}
        >
          {t(playing ? 'stop' : 'play')}
        </button>
        <p>{t('instructions')}</p>
      </div>
    </div>
  )
}
